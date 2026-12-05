#!/usr/bin/env python3
"""Add clips to one of the game's voice packs (vo/<pack>.mp3) and to vo/index.json.

A pack is one MP3 (24 kHz mono, 32 kb/s CBR, ffmpeg libmp3lame) holding many lines one after another; index.json
({"v":2,"clips":{"<lang>|<line>": [[pack, start s, length s], ...]}}) says where each line is (voIndex, voLocate,
voClip in index.html). Lines sit 0.06 s apart, the pack ends 0.12 s after its last line. New clips go after the last
line; the pack is decoded and encoded once more (one more MP3 generation for the old lines: at 32 kb/s speech that
is not heard; check with --check).

usage: python3 -I pack.py --repo /home/claude/wt/voice --pack en-pv-bm_george-dh88-r \\
          --clip "en|God save the Queen!" work/shout.wav [--clip "<lang>|<key>" file.wav ...] [--base <git rev>]
  --base: start from the pack and index as they are in that git revision (so a rerun does not add the lines twice)
"""
import argparse, json, os, subprocess, sys, tempfile, numpy as np, soundfile as sf
SR, GAP, END = 24000, .06, .12


def dec(path_or_bytes):
    inp = ['-i', path_or_bytes] if isinstance(path_or_bytes, str) else ['-i', 'pipe:0']
    r = subprocess.run(['ffmpeg', '-v', 'error', *inp, '-f', 'f32le', '-ac', '1', '-ar', str(SR), 'pipe:1'],
                       input=None if isinstance(path_or_bytes, str) else path_or_bytes, capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()


def enc(pcm, out):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', 'pipe:0',
                    '-c:a', 'libmp3lame', '-b:a', '32k', '-ar', str(SR), '-ac', '1', out], input=pcm.astype(np.float32).tobytes(), check=True)


def main():
    p = argparse.ArgumentParser(); p.add_argument('--repo', required=True); p.add_argument('--pack', required=True)
    p.add_argument('--clip', nargs=2, action='append', metavar=('KEY', 'WAV'), required=True); p.add_argument('--base')
    p.add_argument('--check', action='store_true', help='compare the old lines before and after')
    o = p.parse_args()
    mp3, ij = os.path.join(o.repo, 'vo', o.pack + '.mp3'), os.path.join(o.repo, 'vo', 'index.json')
    git = lambda path: subprocess.run(['git', '-C', o.repo, 'show', o.base + ':' + path], capture_output=True, check=True).stdout
    if o.base:
        old = dec(git('vo/' + o.pack + '.mp3')); idx = json.load(open(ij, encoding='utf-8'))   # (the audio from the base revision; the index as it is now, so several packs can be added to in turn)
    else:
        old = dec(mp3); idx = json.load(open(ij, encoding='utf-8'))
    C = idx['clips']
    keys = {k for k, _ in o.clip}
    for k in list(C):                      # a rerun without --base: this pack's old copies of these lines go
        if k in keys: C[k] = [e for e in C[k] if e[0] != o.pack] or C.pop(k)
    last = max((e[1] + e[2] for v in C.values() for e in v if e[0] == o.pack), default=0)
    pcm = old[:int(round(last*SR))]
    t = last
    for key, wav in o.clip:
        x, sr = sf.read(wav, dtype='float32'); assert sr == SR and x.ndim == 1, (wav, sr, x.shape)
        pcm = np.concatenate([pcm, np.zeros(int(round((t + GAP)*SR)) - len(pcm), np.float32), x])
        st = round(t + GAP, 4); du = round(len(x)/SR, 4)
        C.setdefault(key, []).append([o.pack, st, du]); t = st + du
        print('%s: %s at %.4f for %.4f s' % (o.pack, key, st, du))
    pcm = np.concatenate([pcm, np.zeros(int(END*SR), np.float32)])
    enc(pcm, mp3)
    s = json.dumps(idx, ensure_ascii=False, separators=(',', ':'))
    open(ij, 'w', encoding='utf-8').write(s)
    new = dec(mp3)
    print('pack %.3f s -> %.3f s (decoded %.3f s)' % (len(old)/SR, len(pcm)/SR, len(new)/SR))
    if o.check:
        n = int(last*SR); a, b = old[:n], new[:n]
        lag = int(np.argmax(np.correlate(b[SR:SR + 4800], a[SR + 240:SR + 4800 - 240], 'valid'))) - 240
        snr = 10*np.log10(np.sum(a**2)/np.sum((a - b)**2))
        print('old lines: lag %d samples, re-encode SNR %.1f dB' % (lag, snr))


if __name__ == '__main__':
    main()

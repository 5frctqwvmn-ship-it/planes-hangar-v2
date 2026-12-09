#!/usr/bin/env python3
"""Record the new plane's lines (rec.json: {pack: [key, ...]}) into work/<pack>/NNNN.wav, each pack in its own voice; then pack them.
usage: python3 -I otto.py synth [pack ...] | check [pack ...] | pack [pack ...]"""
import sys, os, json, re, subprocess, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sing
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = '/home/claude/ph'; BASE = '7f0f6d1'; SR = 24000
REC = json.load(open('/home/claude/gs/rec.json', encoding='utf-8'))
VOICES = json.load(open(HERE + '/voices_gs.json', encoding='utf-8'))   # pack -> {"mix": {voice: weight}, "lang": "en-gb", "speed": .9}
# how a sentence is given to the voice when its spelling would be read wrong (the key stays the sentence as the game says it)
SAY = {'en': [(r'Extra 300', 'Extra three hundred'), (r'Bücker Jungmeister', 'Booker Yoong-myster'), (r'Jungmeister', 'Yoong-myster'), (r'Gunnar', 'Goonar'), (r' \(2013\)', '')],
       'es': [(r'Extra 300', 'Extra trescientos'), (r'Bücker Jungmeister', 'Búker Yúngmaister'), (r'Jungmeister', 'Yúngmaister'), (r'Gunnar Viking', 'Gúnar Váiking'), (r'Gunnar', 'Gúnar'), (r'Sun Wing', 'San Uín'), (r'Dusty', 'Dásti'), (r' \(2013\)', ''),
              (r'^1°', 'Primero'), (r'^2°', 'Segundo'), (r'^3°', 'Tercero'), (r'^4°', 'Cuarto'), (r'^5°', 'Quinto'), (r'^6°', 'Sexto'), (r'^7°', 'Séptimo'), (r'^8°', 'Octavo')]}
def spoken(key):
    L = key[:2]; t = key[3:]; t = t.split('|', 1)[1] if t.startswith('@') else t
    for a, b in SAY[L]: t = re.sub(a, b, t)
    return t
_K = None
def K():
    global _K
    if _K is None:
        from kokoro_onnx import Kokoro; _K = Kokoro(HERE + '/model/kokoro-v1.0.onnx', HERE + '/model/voices-v1.0.bin')
    return _K
def style(mix): return sum(w*K().get_voice_style(v) for v, w in mix.items()).astype(np.float32)
def synth(packs):
    for pack in packs:
        V = VOICES[pack]; st = style(V['mix']); d = f'{HERE}/work_gs/{pack}'; os.makedirs(d, exist_ok=True)
        for i, key in enumerate(REC[pack]):
            f = f'{d}/{i:04d}.wav'
            if os.path.exists(f): continue
            x, sr = K().create(spoken(key), voice=st, speed=V.get('speed', .9), lang=V['lang']); pad = np.zeros(int(.1*sr), np.float32)
            y = sing.level(np.concatenate([pad, x, pad])); sf.write(f + '.tmp.wav', y.astype(np.float32), sr, subtype='PCM_16'); os.replace(f + '.tmp.wav', f)
            if i % 40 == 0: print(pack, i, len(REC[pack]), key, '%.2fs' % (len(y)/sr), flush=True)
        print(pack, 'done', len(REC[pack]), flush=True)
def check(packs):
    import sherpa_onnx, unicodedata
    M = '/home/claude/stt/sherpa-onnx-whisper-base'; R = {}
    def rz(L):
        if L not in R: R[L] = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=M + '/base-encoder.int8.onnx', decoder=M + '/base-decoder.int8.onnx', tokens=M + '/base-tokens.txt', language=L, task='transcribe', num_threads=2)
        return R[L]
    nz = lambda s: re.sub(r'[^a-z0-9ñ ]+', ' ', ''.join(c for c in unicodedata.normalize('NFD', s.lower().replace('ñ', '\0')) if unicodedata.category(c) != 'Mn').replace('\0', 'ñ')).split()
    out = {}
    for pack in packs:
        L = pack[:2]; bad = []; d = f'{HERE}/work_gs/{pack}'
        for i, key in enumerate(REC[pack]):
            x, sr = sf.read(f'{d}/{i:04d}.wav', dtype='float32'); x16 = np.interp(np.arange(0, len(x), sr/16000), np.arange(len(x)), x).astype(np.float32)
            s = rz(L).create_stream(); s.accept_waveform(16000, np.concatenate([np.zeros(4800, np.float32), x16, np.zeros(4800, np.float32)])); rz(L).decode_stream(s); hyp = s.result.text.strip()
            a, b = nz(spoken(key)), nz(hyp); import difflib; r = difflib.SequenceMatcher(None, a, b).ratio()
            if r < .8: bad.append((round(r, 2), key, hyp, round(len(x)/sr, 2)))
        out[pack] = bad; print(pack, len(REC[pack]), 'lines,', len(bad), 'to look at', flush=True)
        for b in bad: print('   ', b, flush=True)
    json.dump(out, open(HERE + '/work_gs/check.json', 'w'), ensure_ascii=False, indent=1)
def pack(packs):
    for p in packs:
        args = ['python3', '-I', HERE + '/pack.py', '--repo', REPO, '--pack', p, '--base', BASE, '--check']
        for i, key in enumerate(REC[p]): args += ['--clip', key, f'{HERE}/work_gs/{p}/{i:04d}.wav']
        r = subprocess.run(args, capture_output=True, text=True); print(p, r.stdout[-400:], r.stderr[-600:], flush=True)
if __name__ == '__main__':
    cmd = sys.argv[1]; packs = sys.argv[2:] or list(REC); {'synth': synth, 'check': check, 'pack': pack}[cmd](packs)

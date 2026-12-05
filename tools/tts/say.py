#!/usr/bin/env python3
"""Speak one new line in a plane's voice, the way the game's recorded lines are made: Kokoro, the plane's voice from
PLANE_VOICE in index.html, spoken at normal pitch (the game itself plays it at the plane's rate, PLANE_VOICE's pitch
column), a little quiet before and after, at the recorded lines' active level (-20.2 dB, see measure in sing.py).

usage: python3 -I say.py <plane id> <en|es> "<text>" <out.wav> [--speed .9] [--html index.html] [--voice bm_george]
"""
import argparse, os, re, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sing

LANG = {'en': {'b': 'en-gb', 'a': 'en-us'}, 'es': 'es'}   # a British voice (bm_, bf_) reads with en-gb


def plane_voice(html, pid):
    s = open(html, encoding='utf-8').read()
    m = re.search(r'\b' + re.escape(pid) + r"\s*:\s*\['([\w]+)',\s*([\d.]+),\s*'([\w]+)',\s*([\d.]+)\]", s)
    if not m: m = re.search(r'PLANE_VOICE\.' + re.escape(pid) + r"\s*=\s*\['([\w]+)',\s*([\d.]+),\s*'([\w]+)',\s*([\d.]+)\]", s)
    if not m: raise SystemExit('no PLANE_VOICE entry for ' + pid)
    return {'en': (m.group(1), float(m.group(2))), 'es': (m.group(3), float(m.group(4)))}


def main():
    p = argparse.ArgumentParser(); p.add_argument('plane'); p.add_argument('lang'); p.add_argument('text'); p.add_argument('out')
    p.add_argument('--speed', type=float, default=.9); p.add_argument('--html', default='/home/claude/wt/voice/index.html'); p.add_argument('--voice')
    p.add_argument('--speak-as', help='phonemizer language (default: en-gb for a British voice, else en-us; es for Spanish)')
    o = p.parse_args()
    voice = o.voice or plane_voice(o.html, o.plane)[o.lang][0]
    if voice.startswith('x'): raise SystemExit(voice + ' is a blend (lost gen.py BLENDS): pass --voice with a plain Kokoro voice, or rebuild the blend')
    lg = o.speak_as or ('es' if o.lang == 'es' else 'en-gb' if voice[0] == 'b' else 'en-us')
    from kokoro_onnx import Kokoro
    K = Kokoro(os.path.join(sing.HERE, 'model', 'kokoro-v1.0.onnx'), os.path.join(sing.HERE, 'model', 'voices-v1.0.bin'))
    x, sr = K.create(o.text, voice=voice, speed=o.speed, lang=lg)
    pad = np.zeros(int(.1*sr), np.float32)
    y = sing.level(np.concatenate([pad, x, pad]))
    sf.write(o.out, y.astype(np.float32), sr, subtype='PCM_16')
    print('wrote', o.out, voice, lg, '%.2f s' % (len(y)/sr), 'active %.1f dB' % sing.act_db(y))


if __name__ == '__main__':
    main()

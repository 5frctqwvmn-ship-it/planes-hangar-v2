import sys, json, re, subprocess, numpy as np, librosa
from kokoro_onnx import Kokoro
K = Kokoro('model/kokoro-v1.0.onnx', 'model/voices-v1.0.bin'); REPO = '/home/claude/ph'; SR = 24000
IDX = json.load(open(REPO + '/vo/index.json', encoding='utf-8'))['clips']
HER = {'en': {'af_aoede': .301, 'bf_lily': .177, 'af_alloy': .184, 'af_kore': .209, 'af_sky': .129}, 'es': {'ef_dora': .365, 'af_nova': .378, 'af_aoede': .105, 'bf_lily': .102, 'ff_siwis': .016, 'if_sara': .023, 'af_bella': .012}}
def dec(pack):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{REPO}/vo/{pack}.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), 'pipe:1'], capture_output=True, check=True); return np.frombuffer(r.stdout, np.float32)
def feat(x):
    i = np.where(np.abs(x) > .02*np.abs(x).max())[0]; x = x[i[0]:i[-1] + 1]; x = x/(np.sqrt((x**2).mean()) + 1e-9)*.1
    return librosa.feature.mfcc(y=x, sr=SR, n_mfcc=20, hop_length=240, n_fft=1024)[1:], len(x)/SR
def dist(a, b): D, wp = librosa.sequence.dtw(X=a, Y=b, metric='euclidean'); return D[-1, -1]/len(wp)
def parse(c, L):
    if c == 'HER': return HER[L]
    return {p.split('*')[1]: float(p.split('*')[0]) for p in c.split('+')} if '*' in c else {c: 1.0}
pack = sys.argv[1]; L = pack[:2]; lg = 'es' if L == 'es' else 'en-us'; nref = int(sys.argv[2]); cands = sys.argv[3:]
keys = [k for k, v in IDX.items() if k.startswith(L + '|') and any(e[0] == pack for e in v) and 16 < len(k) < 44 and '@' not in k and not re.search(r'[/ːăĕĭŏŭ0-9]', k)]
keys = keys[2::max(1, len(keys)//nref)][:nref]; a = dec(pack); refs = []
for k in keys:
    e = [e for e in IDX[k] if e[0] == pack][0]; refs.append((k[3:], feat(a[int(e[1]*SR):int((e[1] + e[2])*SR)])))
print(pack, [r[0] for r in refs], flush=True)
out = []
for c in cands:
    mix = parse(c, L); st = sum(w*K.get_voice_style(v) for v, w in mix.items()).astype(np.float32); ds, ls = [], []
    for t, (fm, dur) in refs:
        x, _ = K.create(t, voice=st, speed=1.0, lang=lg); m, d2 = feat(x); ds.append(dist(fm, m)); ls.append(d2/dur)
    out.append((np.mean(ds), c, np.median(ls))); print('   %-40s %.2f  len %.2f' % (c, np.mean(ds), np.median(ls)), flush=True)

#!/usr/bin/env python3
"""Make a Kokoro voice SING a melody (Planes Hangar: Bulldog's "God Save the Queen").

TTS cannot sing, so each word is spoken by Kokoro, analysed with the WORLD vocoder
(pyworld: f0, spectral envelope, aperiodicity), cut into consonant onset / vowel core /
consonant coda, and rebuilt on the melody's timeline: the vowel core is stretched to fill
the note, the consonants keep their natural length (squeezed only when a note is short),
and the pitch is replaced by the note (with a small scoop into each note, glides between
notes, and vibrato on the long ones). The vowel onset of each syllable lands on the beat.

The melody and the tempo are read from index.html (GS_MEL[4], GS_TUNE), so the voice
always matches the game's band. Output: a mono 24 kHz WAV whose first note's vowel starts
exactly LEAD seconds into the file (the game starts the clip LEAD s before the band's
first note), normalised to the same active level as the existing voice lines.

usage: python3 -I sing.py [--octave -12] [--out work/sung.wav] [--html path/to/index.html]
"""
import argparse, json, re, os, sys
import numpy as np, soundfile as sf
try:
    import pyworld as pw
except ImportError:
    pw = None

HERE = os.path.dirname(os.path.abspath(__file__))
SR, FP = 24000, 5.0            # Kokoro's rate; WORLD frame period (ms)
LEAD = 0.30                    # s of the file before the first note's vowel (the game: SING_LEAD)
TAIL = 0.20                    # s of quiet after the last note
ACT_DB = -20.2                 # active level of the existing recorded lines (measure.py)
VOICE, LANG, SPEED = 'bm_george', 'en-gb', 0.9   # Bulldog's voice; words a little slow so the vowels are long
FORMANT = 0.97                 # the game plays his lines at 0.97 (PLANE_VOICE.dh88): the same timbre, his formants 3% down

# the words (phonemes, so "live" is lɪv, not laɪv) and how each splits into the melody's syllables;
# hold: where in the vowel core the long note sits (0 start, 1 end; diphthongs hold their first vowel)
WORDS = [('God', 'ɡˈɒd', [.5]), ('save', 'sˈeɪv', [.3]), ('our', 'ˈaʊə', [.22]),
         ('gracious', 'ɡɹˈeɪʃəs', [.3, .5]), ('Queen', 'kwˈiːn', [.6]),
         ('long', 'lˈɒŋ', [.45]), ('live', 'lˈɪv', [.5]), ('our', 'ˈaʊə', [.22]),
         ('noble', 'nˈəʊbəl', [.3, .35]), ('Queen', 'kwˈiːn', [.6])]


def tune(html):
    s = open(html, encoding='utf-8').read()
    t = re.search(r'const GS_TUNE = (\{[^}]*\})', s).group(1)
    T = json.loads(re.sub(r'(\w+):', r'"\1":', t).replace('.', '0.').replace('00.', '0.').replace('"0.', '".'))
    m = re.search(r'const GS_MEL = \{4: (\[\[.*?\]\]),', s).group(1)
    mel = json.loads(re.sub(r'(?<![\d])\.(\d)', r'0.\1', m))
    return T, mel


def note_times(T, mel):
    """onsets and ends (s, from the first note), as gsAnthem's at(): the last bar (from beat 9) slower by rit"""
    Q, rb, rit = T['q'], 9, T['rit']
    at = lambda b: b*Q if b < rb else rb*Q + (b - rb)*Q*rit
    out, b = [], 0.0
    for m, n in mel:
        out.append((m, at(b), at(b + n)))
        b += n
    return out


def analyse(x):
    x = x.astype(np.float64)
    f0, t = pw.harvest(x, SR, frame_period=FP, f0_floor=60, f0_ceil=420)
    sp = pw.cheaptrick(x, f0, t, SR)
    ap = pw.d4c(x, f0, t, SR)
    return f0, sp, ap


def band_db(sp, lo=250, hi=2200):
    k = sp.shape[1]; fr = np.arange(k)*SR/2/(k - 1)
    return 10*np.log10(sp[:, (fr >= lo) & (fr <= hi)].sum(1) + 1e-12)


def runs(mask):
    r, s = [], None
    for i, v in enumerate(list(mask) + [False]):
        if v and s is None: s = i
        if not v and s is not None: r.append((s, i)); s = None
    return r


def segment(f0, sp, nsyl):
    """[(on0, core0, core1, end)] frame indices per syllable: onset consonants [on0, core0), vowel core [core0, core1), coda [core1, end)"""
    E = band_db(sp); tot = 10*np.log10(sp.sum(1) + 1e-12)
    act = np.where(tot > tot.max() - 42)[0]; a0, a1 = act[0], act[-1] + 1
    v = f0 > 0
    # split a two-syllable word at the deepest dip of the vowel band between its two strongest vowel runs
    bounds = [(a0, a1)]
    if nsyl == 2:
        rr = [r for r in runs((E > E.max() - 14) & v) if r[1] - r[0] >= 3]
        rr = sorted(sorted(rr, key=lambda r: -(E[r[0]:r[1]].mean() + 3*np.log(r[1] - r[0])))[:2])
        if len(rr) < 2:
            mid = (a0 + a1)//2; rr = [(a0, mid - 2), (mid + 2, a1)]
        d0, d1 = rr[0][1], rr[1][0]
        sp_at = d0 + int(np.argmin(E[d0:d1 + 1])) if d1 >= d0 else d0
        bounds = [(a0, sp_at), (sp_at, a1)]
    out = []
    for b0, b1 in bounds:
        e = E[b0:b1]; vv = v[b0:b1]
        core = [r for r in runs((e > e.max() - 8) & vv)]
        c0, c1 = max(core, key=lambda r: r[1] - r[0] + e[r[0]:r[1]].mean()*.01)
        out.append((b0, b0 + c0, b0 + c1, b1))
    return out


def lerp_frames(A, pos):
    i = np.clip(np.floor(pos).astype(int), 0, len(A) - 2); w = (pos - i)[:, None]
    return A[i]*(1 - w) + A[i + 1]*w


def core_map(n_out, c0, c1, hold):
    """input frame positions for n_out output frames across the core [c0, c1): in, a long hold near `hold`, out"""
    L = c1 - c0 - 1
    if n_out <= 1 or L <= 0: return np.full(max(1, n_out), float(c0))
    u = np.linspace(0, 1, n_out)
    if n_out <= (c1 - c0)*1.15:
        return c0 + u*L
    a, b = .12, .86                      # the first 12% of the note glides into the vowel, the last 14% out of it
    h0, h1 = max(0, hold - .1), min(1, hold + .1)
    p = np.where(u < a, u/a*h0, np.where(u < b, h0 + (u - a)/(b - a)*(h1 - h0), h1 + (u - b)/(1 - b)*(1 - h1)))
    return c0 + p*L


def main():
    ap_ = argparse.ArgumentParser()
    ap_.add_argument('--html', default='/home/claude/wt/voice/index.html')
    ap_.add_argument('--octave', type=int, default=-12, help='semitones from the band melody (-12: a man an octave below)')
    ap_.add_argument('--out', default=os.path.join(HERE, 'work', 'sung.wav'))
    ap_.add_argument('--seed', type=int, default=7)
    o = ap_.parse_args()
    from kokoro_onnx import Kokoro
    K = Kokoro(os.path.join(HERE, 'model', 'kokoro-v1.0.onnx'), os.path.join(HERE, 'model', 'voices-v1.0.bin'))
    T, mel = tune(o.html); notes = note_times(T, mel)
    rng = np.random.default_rng(o.seed)

    syl = []                                # one per note: (analysis, (on0, c0, c1, end), hold)
    for word, ph, holds in WORDS:
        x, _ = K.create(ph, voice=VOICE, speed=SPEED, lang=LANG, is_phonemes=True)
        x = np.concatenate([np.zeros(int(.05*SR)), x, np.zeros(int(.05*SR))])
        f0, sp, ap = analyse(x)
        segs = segment(f0, sp, len(holds))
        for s, h in zip(segs, holds):
            syl.append(((f0, sp, ap), s, h, word))
    assert len(syl) == len(notes), (len(syl), len(notes))

    fps = 1000/FP
    cons = lambda s: (s[1] - s[0], s[3] - s[2])     # onset, coda frames
    n_tot = int(round((LEAD + notes[-1][2] + TAIL)*fps)) + 1
    k = syl[0][0][1].shape[1]
    F0 = np.zeros(n_tot); SP = np.full((n_tot, k), 1e-12); AP = np.ones((n_tot, k)); MIDI = np.full(n_tot, np.nan); AMP = np.ones(n_tot)
    seg_out = []
    for i, ((f0, sp, ap), s, h, word) in enumerate(syl):
        m, t0, t1 = notes[i]
        on, co = cons(s)
        nxt_on = cons(syl[i + 1][1])[0] if i + 1 < len(syl) else 0
        c_start = int(round((LEAD + t0)*fps))
        end = int(round((LEAD + t1)*fps)) - nxt_on        # where the next syllable's onset begins
        avail = end - c_start
        min_core = int(.07*fps)
        sq = 1.0
        if avail - co < min_core:                         # a short note: squeeze its coda (and its own onset sits before the beat anyway)
            sq = max(.4, (avail - min_core)/max(1, co))
        co_o = max(1, int(round(co*sq))) if co else 0
        core_o = max(1, avail - co_o)
        on_o = on
        o0 = c_start - on_o
        pos = np.concatenate([np.linspace(s[0], s[1], on_o, endpoint=False) if on_o else np.zeros(0),
                              core_map(core_o, s[1], s[2], h),
                              np.linspace(s[2], s[3] - 1, co_o) if co_o else np.zeros(0)])
        idx = np.arange(o0, o0 + len(pos))
        ok = (idx >= 0) & (idx < n_tot); idx, pos = idx[ok], pos[ok]
        lsp = np.log(sp + 1e-16)
        SP[idx] = np.exp(lerp_frames(lsp, pos)); AP[idx] = lerp_frames(ap, pos)
        vin = f0[np.clip(np.round(pos).astype(int), 0, len(f0) - 1)] > 0
        F0[idx] = np.where(vin, 1.0, 0.0)
        MIDI[idx] = m + o.octave
        seg_out.append({'syl': i, 'word': word, 'note': m + o.octave, 'beat_t': round(LEAD + t0, 3), 'onset_t': round(o0/fps, 3),
                        'core_t': round(c_start/fps, 3), 'core_s': round(core_o/fps, 3), 'coda_s': round(co_o/fps, 3), 'stretch': round(core_o/max(1, s[2] - s[1]), 2)})
        # the long notes: vibrato and a little swell; every note: a scoop up into it
        dur = core_o/fps; tt = (np.arange(core_o))/fps
        st = np.zeros(core_o)
        st -= .7*np.exp(-tt/.035)                          # scoop: from 0.7 semitone under
        if dur > .3:
            last = i == len(syl) - 1
            depth = (.55 if last else .32)*np.clip((tt - .18)/.3, 0, 1)
            rate = 5.4 + .3*rng.standard_normal()
            st += depth*np.sin(2*np.pi*rate*tt + rng.uniform(0, 6.28))
            sw = 1 + (.25 if last else .12)*np.clip((tt - .1)/max(.2, dur - .2), 0, 1)
            AMP[c_start:c_start + core_o] *= sw*(1 + .06*np.sin(2*np.pi*rate*tt))
        MIDI[c_start:c_start + core_o] += st[:len(MIDI[c_start:c_start + core_o])]
    # glides: fill gaps in the pitch line and smooth it a little (legato), plus a slow wander so it is not a machine
    good = ~np.isnan(MIDI); xs = np.arange(n_tot)
    MIDI = np.interp(xs, xs[good], MIDI[good])
    from scipy.ndimage import gaussian_filter1d
    MIDI = gaussian_filter1d(MIDI, 2.5) + gaussian_filter1d(rng.standard_normal(n_tot), 18)*.9
    hz = 440*2**((MIDI - 69)/12)
    F0 = F0*hz
    # his formants 3% down (the game's 0.97), and a soft end
    if FORMANT != 1:
        fr = np.arange(k); src = np.clip(fr/FORMANT, 0, k - 1)
        SP = np.exp(np.array([np.interp(src, fr, np.log(r)) for r in SP]))
    SP *= (AMP**2)[:, None]
    y = pw.synthesize(F0, np.ascontiguousarray(SP), np.ascontiguousarray(AP), SR, FP)
    end = int((LEAD + notes[-1][2])*SR); fade = int(.06*SR)
    y[end - fade:end] *= np.linspace(1, 0, fade); y[end:] = 0
    y[:int((LEAD - .25)*SR)] = 0
    y = level(y)
    os.makedirs(os.path.dirname(o.out), exist_ok=True)
    sf.write(o.out, y.astype(np.float32), SR, subtype='PCM_16')
    json.dump({'lead': LEAD, 'notes': [[m, round(a, 4), round(b, 4)] for m, a, b in notes], 'syl': seg_out, 'dur': round(len(y)/SR, 4)},
              open(os.path.splitext(o.out)[0] + '.json', 'w'), indent=1)
    print('wrote', o.out, '%.2f s' % (len(y)/SR))
    for s in seg_out: print(s)


def act_db(x):
    f = x[:len(x)//480*480].reshape(-1, 480); e = np.sqrt((f**2).mean(1)); th = e.max()*10**(-30/20)
    return 20*np.log10(np.sqrt((f[e > th]**2).mean()) + 1e-12)


def level(y, target=ACT_DB, peak=.9):
    y = y*10**((target - act_db(y))/20)
    p = np.abs(y).max()
    if p > peak: y = np.tanh(y/peak*1.0)*peak if p > peak*1.3 else y*peak/p
    return y


if __name__ == '__main__':
    main()

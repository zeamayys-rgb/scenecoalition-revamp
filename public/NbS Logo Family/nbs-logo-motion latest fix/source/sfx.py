"""Synthesised, royalty-free sound design for the NbS logo reveals (no samples, no credits).
Each reveal is 4.5 s at 48 kHz stereo; events are locked to the Lottie frame timings (60 fps)."""
import numpy as np, os, sys
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile

SR = 48000; DUR = 4.5; FPS = 60
rng = np.random.default_rng(7)
def T(frame): return frame / FPS
def note(n): return 440.0 * 2 ** ((n - 69) / 12)   # MIDI -> Hz

def env_ad(n, a, d):
    t = np.arange(n) / SR
    e = np.minimum(t / max(a, 1e-4), 1.0) * np.exp(-np.maximum(t - a, 0) / d)
    return e

def marimba(f, dur=0.9, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) * env_ad(n, 0.002, 0.28) + 0.35 * np.sin(2 * np.pi * f * 3.93 * t) * env_ad(n, 0.001, 0.06) \
        + 0.12 * np.sin(2 * np.pi * f * 9.2 * t) * env_ad(n, 0.0005, 0.02)
    return vel * s

def tok(f=180, dur=0.35, vel=1.0):
    """soft wooden landing: pitch-dropping sine + short filtered click."""
    n = int(dur * SR); t = np.arange(n) / SR
    fi = f * (1 + 0.6 * np.exp(-t / 0.015))
    ph = 2 * np.pi * np.cumsum(fi) / SR
    body = np.sin(ph) * env_ad(n, 0.001, 0.09)
    click = sosfilt(butter(2, [1500, 5000], 'band', fs=SR, output='sos'), rng.standard_normal(n)) * env_ad(n, 0.0005, 0.006)
    return vel * (body + 0.25 * click)

def chime(f, dur=2.2, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    parts = [(1, 1.0, 1.1), (2.0, 0.35, 0.6), (2.76, 0.22, 0.45), (5.4, 0.08, 0.2)]
    s = sum(a * np.sin(2 * np.pi * f * r * t + r) * env_ad(n, 0.003, d) for r, a, d in parts)
    return vel * s

def whoosh(dur, f0, f1, vel=1.0):
    """click-free sweep: crossfade between fixed band-passed noise layers (no filter state resets)."""
    n = int(dur * SR); x = rng.standard_normal(n + SR // 10)
    nb = 10
    cents = np.geomspace(min(f0, f1) * 0.8, max(f0, f1) * 1.2, nb)
    bands = [sosfilt(butter(2, [c / 1.45, min(c * 1.45, SR / 2 - 200)], 'band', fs=SR, output='sos'), x)[SR // 10:] for c in cents]
    u = np.linspace(0, 1, n)
    fc = f0 * (f1 / f0) ** u
    out = np.zeros(n)
    for c, bnd in zip(cents, bands):
        w = np.exp(-0.5 * (np.log(fc / c) / 0.35) ** 2)
        out += bnd * w
    e = np.sin(np.pi * u) ** 1.6
    return vel * out * e / np.max(np.abs(out) + 1e-9) * 1.1

def pad(freqs, dur, attack=0.5, release=1.6, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for f in freqs:
        for det in (-0.12, 0.12):
            ff = f * 2 ** (det / 12)
            for h, a in ((1, 1), (2, 0.28), (3, 0.1)):
                s += a * np.sin(2 * np.pi * ff * h * t + rng.uniform(0, 6))
    e = np.minimum(t / attack, 1) * np.exp(-np.maximum(t - attack, 0) / release)
    s = sosfilt(butter(2, 2800, 'low', fs=SR, output='sos'), s)
    return vel * s * e / len(freqs)

def shimmer(dur, vel=1.0):
    """airy sparkle under the wordmark: band-limited noise + very quiet high bells."""
    n = int(dur * SR)
    x = sosfilt(butter(2, [6000, 12000], 'band', fs=SR, output='sos'), rng.standard_normal(n))
    t = np.linspace(0, 1, n)
    return vel * x * (np.sin(np.pi * t) ** 2)

class Mix:
    def __init__(self):
        self.L = np.zeros(int(DUR * SR) + SR); self.R = np.zeros_like(self.L)
    def add(self, sig, t, gain=1.0, pan=0.0):
        i = int(t * SR); j = min(i + len(sig), len(self.L)); sig = sig[:j - i]
        l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
        self.L[i:j] += sig * gain * l; self.R[i:j] += sig * gain * r
    def render(self, path):
        n = int(DUR * SR)
        ir_n = int(1.4 * SR); tt = np.arange(ir_n) / SR
        irL = rng.standard_normal(ir_n) * np.exp(-tt / 0.32); irR = rng.standard_normal(ir_n) * np.exp(-tt / 0.32)
        irL = sosfilt(butter(1, 5000, 'low', fs=SR, output='sos'), irL); irR = sosfilt(butter(1, 5000, 'low', fs=SR, output='sos'), irR)
        wetL = fftconvolve(self.L, irL)[:len(self.L)]; wetR = fftconvolve(self.R, irR)[:len(self.R)]
        wetL *= 0.22 / np.max(np.abs(wetL) + 1e-9) * np.max(np.abs(self.L)); wetR *= 0.22 / np.max(np.abs(wetR) + 1e-9) * np.max(np.abs(self.R))
        L = (self.L + wetL)[:n]; R = (self.R + wetR)[:n]
        fade = int(0.35 * SR); w = np.linspace(1, 0, fade) ** 2
        L[-fade:] *= w; R[-fade:] *= w
        st = np.stack([L, R], 1)
        st = sosfilt(butter(2, 35, 'high', fs=SR, output='sos'), st, axis=0)
        st = st / np.max(np.abs(st)) * 10 ** (-1.5 / 20)
        wavfile.write(path, SR, (st * 32767).astype(np.int16))

def common(m, n_glyphs, root):
    # slide whoosh as the mark moves aside (frames 74-104)
    m.add(whoosh(0.62, 300, 2400), T(70), 0.55, pan=-0.2)
    # wordmark: sparkle + soft plucks on the first letter of each word
    m.add(shimmer(1.1), T(92), 0.045, pan=0.3)
    m.add(marimba(note(root + 24), 0.8), T(96), 0.32, pan=0.15)
    m.add(marimba(note(root + 28), 0.8), T(96 + 12), 0.26, pan=0.3)
    # resolve: warm chord bloom under the full lockup
    chord = [note(root + k) for k in (0, 7, 12, 16, 19, 26)]      # add9 voicing
    m.add(pad(chord, 3.2, attack=0.35, release=1.5), T(104), 0.55)
    m.add(tok(90, 0.5), T(104), 0.5)                               # low settle

def tool(m):
    # three layers land one after another (frames ~32, 40, 48), rising C-E-G
    for i, (fr, n) in enumerate([(32, 60), (40, 64), (48, 67)]):
        m.add(tok(150 + 40 * i, 0.35), T(fr), 0.55, pan=-0.3 + 0.3 * i)
        m.add(marimba(note(n + 12), 0.9), T(fr), 0.38, pan=-0.3 + 0.3 * i)
    m.add(whoosh(0.4, 900, 3500), T(10), 0.18)
    common(m, 7, 48)

def criteria(m):
    m.add(whoosh(0.45, 600, 2600), T(10), 0.25)
    m.add(tok(140, 0.4), T(36), 0.6, pan=0.0)       # top face lands
    m.add(tok(115, 0.4), T(42), 0.55, pan=-0.35)     # sides lock
    m.add(tok(120, 0.4), T(43), 0.45, pan=0.35)
    # check draws (40-62): quick rising swipe, then a bright two-note chime
    m.add(whoosh(0.32, 1500, 7000), T(40), 0.22, pan=0.2)
    m.add(chime(note(76), 2.0), T(52), 0.42, pan=0.1)
    m.add(chime(note(83), 2.0), T(57), 0.34, pan=0.2)
    common(m, 11, 52)

def portfolio(m):
    # four columns grow (peaks at ~34, 40, 46, 52): ascending marimba with a soft rising swell each
    for i, (fr, n) in enumerate([(34, 62), (40, 65), (46, 69), (52, 74)]):
        m.add(whoosh(0.3, 300 + 150 * i, 1600 + 400 * i), T(fr - 14), 0.12, pan=-0.4 + 0.27 * i)
        m.add(marimba(note(n + 12), 0.9), T(fr), 0.4, pan=-0.4 + 0.27 * i)
        m.add(tok(160 + 25 * i, 0.3), T(fr), 0.3, pan=-0.4 + 0.27 * i)
    common(m, 12, 50)

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for k, fn in (('tool', tool), ('criteria', criteria), ('portfolio', portfolio)):
        m = Mix(); fn(m); m.render(f'{out}/nbs-{k}_reveal_sfx.wav'); print(k)

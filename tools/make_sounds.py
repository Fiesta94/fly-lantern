"""Generates the game's sound effects as small WAV files (no external assets needed).
Run:  python3 tools/make_sounds.py
Tweak the notes/decays below to change how the game sounds, or drop in your own .wav files
with the same names in assets/sounds/ and they will be used instead.
"""
import wave, numpy as np, os
SR = 22050
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "sounds")
os.makedirs(OUT, exist_ok=True)

def t(d): return np.linspace(0, d, int(SR * d), endpoint=False)
def env(n, a=0.005, r=0.2):
    e = np.ones(n); na = max(1, int(SR * a)); e[:na] = np.linspace(0, 1, na)
    nr = min(n, int(SR * r)); e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e
def tone(f, d, vol=0.5, harm=(1, .35, .12), decay=6.0):
    x = t(d); y = sum(h * np.sin(2 * np.pi * f * (i + 1) * x) for i, h in enumerate(harm))
    return vol * y / sum(harm) * np.exp(-decay * x) * env(len(x), r=min(.15, d / 2))
def place(buf, snd, at):
    i = int(SR * at); buf[i:i + len(snd)] += snd[:len(buf) - i]
def save(name, y):
    y = np.clip(y / max(1e-9, np.max(np.abs(y))) * 0.85, -1, 1)
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((y * 32767).astype(np.int16).tobytes())

# UI tap: tiny soft click
x = t(.07); save("tap", np.sin(2 * np.pi * 520 * x) * np.exp(-60 * x) * .8 + np.sin(2 * np.pi * 1040 * x) * np.exp(-90 * x) * .3)
# Release: airy whoosh (filtered noise with rising pitch feel)
rng = np.random.default_rng(3); n = int(SR * .28); noise = rng.standard_normal(n)
k = np.ones(40) / 40; air = np.convolve(noise, k, "same"); sweep = np.sin(2 * np.pi * (300 + 900 * np.linspace(0, 1, n) ** 2) * t(.28)) * .3
save("release", (air * 1.6 + sweep) * np.sin(np.linspace(0, np.pi, n)) ** 1.5)
# Latch: warm ping
save("latch", tone(660, .45, decay=7) + tone(990, .45, vol=.25, decay=9))
# Perfect: bright two-note chime
b = np.zeros(int(SR * .7)); place(b, tone(880, .5, decay=5), 0); place(b, tone(1320, .55, decay=5), .09); save("perfect", b)
# Bonus: rising arpeggio
b = np.zeros(int(SR * .8))
for i, f in enumerate([523, 659, 784, 1047]): place(b, tone(f, .4, decay=6), i * .08)
save("bonus", b)
# Game over: soft falling notes
b = np.zeros(int(SR * 1.0))
for i, f in enumerate([440, 370, 294]): place(b, tone(f, .5, harm=(1, .2), decay=4), i * .17)
save("over", b)
# New record: short fanfare
b = np.zeros(int(SR * 1.4))
for i, f in enumerate([523, 659, 784, 1047, 1319]): place(b, tone(f, .55, decay=3.5), i * .1)
place(b, tone(1047, .8, decay=2.5) + tone(1319, .8, vol=.6, decay=2.5), .55)
save("record", b)
print("sounds written to", os.path.abspath(OUT))

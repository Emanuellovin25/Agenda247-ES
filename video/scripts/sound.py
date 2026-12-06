"""Muzica de fundal și efectele sonore, sintetizate local (fără licențe, fără API).

Citește src/audio.json (lungimea cadrelor, ca src/timing.ts) și scrie:
  public/music/bed-synth.mp3  (doar cu --music) un fundal sintetizat, de rezervă; videoul folosește piesa ElevenLabs
  public/sfx/*.wav         efectele scurte folosite în src/sound.ts

Rulare (din folderul video):  /opt/homebrew/bin/python3.11 scripts/sound.py
Nevoie: numpy.
"""
from __future__ import annotations
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SR = 44100
FPS = 30
rng = np.random.default_rng(7)


# ---------- the shots' starts, as src/timing.ts computes them ----------
def shot_starts() -> tuple[list[int], int]:
    audio = json.loads((ROOT / "src/audio.json").read_text())
    starts, f = [], 0
    for i, a in enumerate(audio):
        starts.append(f)
        f += max(90 if i == len(audio) - 1 else 66, a["frames"] + 4 + 14, a.get("hold", 0))
    return starts, f


def write(path: Path, x: np.ndarray) -> None:
    """x: mono (n,) or stereo (n, 2), float in -1..1."""
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    peak = np.max(np.abs(x)) or 1
    if peak > 0.98:
        x = x * (0.98 / peak)
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


def t_(sec: float) -> np.ndarray:
    return np.arange(int(sec * SR)) / SR


def hz(midi: float) -> float:
    return 440.0 * 2 ** ((midi - 69) / 12)


def onepole(x: np.ndarray, cutoff: float) -> np.ndarray:
    """A gentle low-pass, done in the frequency domain (no per-sample loop)."""
    n = len(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    h = 1 / np.sqrt(1 + (f / cutoff) ** 2)
    return np.fft.irfft(np.fft.rfft(x) * h, n)


def bandpass(x: np.ndarray, lo: float, hi: float) -> np.ndarray:
    n = len(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    h = np.exp(-0.5 * (np.log(np.maximum(f, 1) / np.sqrt(lo * hi)) / np.log(hi / lo) * 2.2) ** 2)
    return np.fft.irfft(np.fft.rfft(x) * h, n)


def reverb(x: np.ndarray, sec: float = 2.2, mix: float = 0.25, seed: int = 1) -> np.ndarray:
    """Stereo convolution reverb from decaying noise; x mono or stereo."""
    r = np.random.default_rng(seed)
    n = int(sec * SR)
    env = np.exp(-np.arange(n) / SR * 6.5 / sec)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    out = np.empty((len(x) + n - 1, 2))
    for c in range(2):
        ir = r.standard_normal(n) * env
        ir = onepole(ir, 5200)
        ir /= np.sqrt(np.sum(ir ** 2))
        L = len(x) + n - 1
        size = 1 << (L - 1).bit_length()
        wet = np.fft.irfft(np.fft.rfft(x[:, c], size) * np.fft.rfft(ir, size), size)[:L]
        out[:, c] = np.pad(x[:, c], (0, n - 1)) * (1 - mix) + wet * mix
    return out


# ---------- instruments ----------
def additive(freq: float, t: np.ndarray, bright: float, harmonics: int = 10, detune: float = 0.0) -> np.ndarray:
    y = np.zeros_like(t)
    for k in range(1, harmonics + 1):
        if freq * k > 12000:
            break
        y += np.sin(2 * np.pi * freq * k * (1 + detune) * t + k * 0.7) / k ** bright
    return y


def pad_note(freq: float, dur: float, bright: float) -> np.ndarray:
    t = t_(dur)
    y = sum(additive(freq, t, bright, 8, d) for d in (-0.004, 0.0, 0.0042))
    att, rel = min(1.2, dur / 3), min(1.6, dur / 3)
    env = np.minimum(1, np.minimum(t / att, (dur - t) / rel))
    return y * np.clip(env, 0, 1) / 3


def pluck(freq: float, dur: float = 0.9) -> np.ndarray:
    t = t_(dur)
    y = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 14) + 0.12 * np.sin(2 * np.pi * freq * 3 * t) * np.exp(-t * 22)
    env = np.exp(-t * 5.5) * np.minimum(1, t / 0.004)
    return y * env


def kick() -> np.ndarray:
    t = t_(0.42)
    f = 46 + 90 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7.5) + 0.25 * rng.standard_normal(len(t)) * np.exp(-t * 300)


def hat(dur: float = 0.05) -> np.ndarray:
    t = t_(dur)
    n = np.diff(np.concatenate([[0], rng.standard_normal(len(t))]))
    return bandpass(n, 6000, 14000) * np.exp(-t * 70)


def place(buf: np.ndarray, x: np.ndarray, at: float, gain: float = 1.0, pan: float = 0.0) -> None:
    i = int(at * SR)
    if i >= len(buf):
        return
    x = x[: len(buf) - i]
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i : i + len(x), 0] += x * gain * l * 1.41
    buf[i : i + len(x), 1] += x * gain * r * 1.41


# ---------- the music bed ----------
def music(starts: list[int], total: int) -> np.ndarray:
    dur = total / FPS + 1.5
    n = int(dur * SR)
    pad = np.zeros((n, 2))
    perc = np.zeros((n, 2))
    pl = np.zeros((n, 2))
    bass = np.zeros((n, 2))

    groove = starts[4] / FPS  # Ximena appears: the beat comes in
    logo = starts[17] / FPS  # the brand: the music opens up
    end = total / FPS

    bpm = 96
    beat = 60 / bpm
    bar = 4 * beat
    # warm and hopeful: Fmaj7 · Am7 · Cmaj7 · G6, two bars each
    prog = [[53, 57, 60, 64], [57, 60, 64, 67], [48, 55, 59, 64], [55, 59, 62, 64]]
    roots = [41, 45, 48, 43]

    # intro: a low, uneasy A-minor drone that thins out on "No es una persona"
    intro_end = groove
    for m in (45, 52, 57, 60):
        x = pad_note(hz(m), intro_end + 0.8, bright=2.2)
        place(pad, x, 0, 0.16 if m > 50 else 0.2, pan=-0.3 if m % 2 else 0.3)
    # a soft heartbeat pulse under the missed calls
    t = 0.0
    while t < starts[3] / FPS - 0.3:
        for off, g in ((0, 0.5), (0.24, 0.32)):
            k = kick()
            place(perc, onepole(k, 900), t + off, g)
        t += 1.05

    # from the groove on: the progression
    t0 = groove
    ci = 0
    while t0 < end + bar:
        chord = prog[ci % 4]
        seg = 2 * bar
        bright = 1.55 if t0 < logo else 1.35
        for j, m in enumerate(chord):
            place(pad, pad_note(hz(m), seg + 1.2, bright), t0 - 0.3, 0.13, pan=[-0.5, -0.15, 0.15, 0.5][j])
        # sub bass: root on every beat, ducked by the kick
        for b in range(8):
            tb = t0 + b * beat
            x = np.sin(2 * np.pi * hz(roots[ci % 4]) * t_(beat * 0.95)) * np.minimum(1, t_(beat * 0.95) / 0.06) * np.exp(-t_(beat * 0.95) * 1.5)
            place(bass, x, tb + 0.05, 0.26)
        # plucked arpeggio in eighths, an octave up, with a dotted-eighth echo
        arp = [chord[0] + 12, chord[2] + 12, chord[1] + 12, chord[3] + 12, chord[2] + 12, chord[1] + 24, chord[3] + 12, chord[2] + 12]
        for e in range(16):
            te = t0 + e * beat / 2
            m = arp[e % 8]
            g = 0.16 if e % 2 == 0 else 0.11
            place(pl, pluck(hz(m)), te, g, pan=0.35 if e % 2 else -0.35)
            place(pl, onepole(pluck(hz(m)), 2500), te + beat * 0.75, g * 0.4, pan=-0.5 if e % 2 else 0.5)
        # drums
        for b in range(8):
            tb = t0 + b * beat
            place(perc, kick(), tb, 0.55)
            place(perc, hat(), tb + beat / 2, 0.12, pan=0.25)
            if b % 2 == 1:
                place(perc, hat(0.12), tb, 0.07, pan=-0.2)
        t0 += seg
        ci += 1

    # sidechain: pad and bass breathe with the kick once the groove is in
    tt = np.arange(n) / SR
    phase = ((tt - groove) % beat) / beat
    duck = np.where(tt >= groove, 0.55 + 0.45 * np.minimum(1, phase / 0.45), 1.0)
    pad *= duck[:, None]
    bass *= duck[:, None]

    mix = reverb(pad, 3.0, 0.45, 2)[:n] + reverb(pl, 1.8, 0.3, 3)[:n] + perc + bass

    # a silent breath before Ximena: the bed dips on shot 4 and swells back
    dip_a, dip_b = starts[3] / FPS, groove
    g = np.ones(n)
    m = (tt >= dip_a) & (tt < dip_b)
    g[m] = 1 - 0.65 * np.sin(np.pi * (tt[m] - dip_a) / (dip_b - dip_a)) ** 0.6
    # fade in and out
    g *= np.minimum(1, tt / 0.6)
    g *= np.clip((end + 0.4 - tt) / 2.4, 0, 1)
    mix *= g[:, None]
    return mix[: int((end + 0.2) * SR)]


# ---------- effects ----------
def whoosh(dur: float = 0.42, lo: float = 300, hi: float = 4200) -> np.ndarray:
    t = t_(dur)
    noise = rng.standard_normal(len(t))
    # sweep: blend a low band into a high band over the gesture
    a, b = bandpass(noise, lo, lo * 3), bandpass(noise, hi / 3, hi)
    k = t / dur
    y = a * (1 - k) + b * k
    env = np.sin(np.pi * np.minimum(1, k ** 0.7)) ** 2
    return y * env


def pop(f0: float = 900, f1: float = 480) -> np.ndarray:
    t = t_(0.14)
    f = f1 + (f0 - f1) * np.exp(-t * 45)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 32)
    return y + 0.15 * bandpass(rng.standard_normal(len(t)), 2000, 8000) * np.exp(-t * 400)


def bell(f: float, dur: float = 1.6) -> np.ndarray:
    t = t_(dur)
    y = np.zeros_like(t)
    for ratio, amp, dec in ((1, 1, 2.6), (2.0, 0.45, 4.0), (2.76, 0.32, 5.5), (5.4, 0.12, 9)):
        y += amp * np.sin(2 * np.pi * f * ratio * t) * np.exp(-t * dec)
    return y * np.minimum(1, t / 0.002)


def ding() -> np.ndarray:
    a = bell(hz(88))
    b = np.pad(bell(hz(93)), (int(0.11 * SR), 0))[: len(a) + int(0.11 * SR)]
    a = np.pad(a, (0, len(b) - len(a)))
    return reverb(a * 0.6 + b * 0.7, 1.4, 0.3, 5)


def chime() -> np.ndarray:
    notes = [72, 76, 79, 84]
    out = np.zeros(int(2.6 * SR))
    for i, m in enumerate(notes):
        x = bell(hz(m), 2.0) * (0.8 - i * 0.08)
        place2 = int(i * 0.075 * SR)
        out[place2 : place2 + len(x)] += x[: len(out) - place2]
    return reverb(out, 2.4, 0.4, 6)


def impact() -> np.ndarray:
    """A soft, deep hit with a shimmer tail: for the reveal on shot 4."""
    t = t_(1.8)
    f = 38 + 70 * np.exp(-t * 18)
    low = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
    shim = bandpass(rng.standard_normal(len(t)), 3000, 11000) * np.exp(-t * 2.5) * 0.08
    return reverb(low + shim, 2.2, 0.3, 7)


def riser(dur: float = 0.9) -> np.ndarray:
    t = t_(dur)
    k = t / dur
    noise = rng.standard_normal(len(t))
    y = bandpass(noise, 1500, 9000) * k ** 2.2
    tone = np.sin(2 * np.pi * np.cumsum(300 + 900 * k ** 2) / SR) * k ** 3 * 0.25
    return (y + tone) * np.minimum(1, (dur - t) / 0.02)


def ring() -> np.ndarray:
    """A modern marimba ringtone, two phrases, with a vibrate buzz underneath."""
    phrase = [(83, 0), (88, 0.14), (83, 0.28), (88, 0.42), (91, 0.56)]
    out = np.zeros(int(2.5 * SR))
    for rep in (0, 1.2):
        for m, at in phrase:
            x = pluck(hz(m), 0.5) * 0.5 + bell(hz(m), 0.5) * 0.15
            i = int((rep + at) * SR)
            out[i : i + len(x)] += x[: len(out) - i]
    t = np.arange(len(out)) / SR
    buzz = np.sign(np.sin(2 * np.pi * 150 * t)) * 0.08
    gate = ((t % 1.2) < 0.75).astype(float)
    buzz = onepole(buzz * gate, 400)
    return reverb(out + buzz, 0.9, 0.18, 8)


def vibrate(dur: float = 1.6) -> np.ndarray:
    t = t_(dur)
    buzz = np.sign(np.sin(2 * np.pi * 160 * t)) * ((t % 0.8) < 0.5)
    return onepole(buzz, 380) * 0.6


def click() -> np.ndarray:
    t = t_(0.09)
    y = bandpass(rng.standard_normal(len(t)), 2500, 9000) * np.exp(-t * 260)
    y += np.sin(2 * np.pi * 180 * t) * np.exp(-t * 60) * 0.5
    return y


def tick() -> np.ndarray:
    t = t_(0.05)
    return np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 120) * 0.6 + bandpass(rng.standard_normal(len(t)), 4000, 10000) * np.exp(-t * 300) * 0.3


def alert() -> np.ndarray:
    a = bell(hz(76), 0.5)
    b = np.pad(bell(hz(76), 0.5), (int(0.16 * SR), 0))
    a = np.pad(a, (0, len(b) - len(a)))
    return onepole(a + b, 3000)


def main() -> None:
    starts, total = shot_starts()
    if "--music" in sys.argv:  # the synthesized bed; the video uses the ElevenLabs track (scripts/music_fit.py)
        bed = ROOT / "public/music/bed-synth.wav"
        write(bed, music(starts, total))
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(bed), "-b:a", "192k", str(bed.with_suffix(".mp3"))], check=True)
        bed.unlink()
    sfx = {
        "whoosh": whoosh(),
        "whoosh-low": whoosh(0.55, 160, 1800),
        "pop": pop(),
        "pop-high": pop(1300, 760),
        "ding": ding(),
        "chime": chime(),
        "impact": impact(),
        "riser": riser(),
        "ring": ring(),
        "vibrate": vibrate(),
        "click": click(),
        "tick": tick(),
        "alert": alert(),
    }
    for name, x in sfx.items():
        write(ROOT / f"public/sfx/{name}.wav", x)
    print(f"{len(sfx)} effects")


main()

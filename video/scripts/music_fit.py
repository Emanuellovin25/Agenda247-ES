"""Potrivește piesa ElevenLabs (voce/music/eleven.mp3) pe lungimea videoului.

Piesa generată se stinge pe la 50 s; videoul are 56,4 s. Repetăm măsuri întregi din groove,
tăiate pe bătaie, ca finalul ei să cadă pe ultimul cadru. Scrie public/music/bed.mp3.

Rulare (din folderul video):  /opt/homebrew/bin/python3.11 scripts/music_fit.py
"""
from __future__ import annotations
import json, subprocess
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SR = 44100
BPM = 96  # cerut în compoziție, confirmat din autocorelația atacurilor
BEAT = 60 / BPM
PHASE = 0.529  # prima bătaie, în secunde (măsurată)
SEAM_NEAR = 45.0  # tăietura: în groove, înainte de outro


def total_seconds() -> float:
    import re
    audio = json.loads((ROOT / "src/audio.json").read_text())
    lines = json.loads((ROOT / "src/lines.json").read_text())
    tot = 0
    for i, a in enumerate(audio):  # same rule as src/timing.ts
        if i == len(audio) - 1:
            tot += max(90, a["frames"])
        elif re.search(r'[.!?]["”»]?$', lines[i]["text"].strip()):
            tot += max(45, a["frames"])
        else:
            tot += a["frames"]
    return tot / 30


def main() -> None:
    src = ROOT / "voce/music/eleven.mp3"
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(src), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype="<f4").reshape(-1, 2).astype(np.float64)
    want = total_seconds()
    # where the music has really faded (below -45 dB in a 0.25 s window)
    win = int(0.25 * SR)
    rms = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(win) / win, "same"))
    loud = np.nonzero(rms > 10 ** (-45 / 20))[0]
    ends = loud[-1] / SR
    bar = 4 * BEAT
    bars = max(0, round((want - ends) / bar))
    L = bars * bar
    seam = PHASE + round((SEAM_NEAR - PHASE) / BEAT) * BEAT
    a, b = int(seam * SR), int((seam - L) * SR)
    fade = int(0.03 * SR)
    head, tail = x[:a].copy(), x[b:].copy()
    if L > 0:
        k = np.linspace(0, 1, fade)[:, None]
        head[-fade:] = head[-fade:] * np.cos(k * np.pi / 2) + tail[:fade] * np.sin(k * np.pi / 2)
        y = np.concatenate([head, tail[fade:]])
    else:
        y = x
    n = int(want * SR)
    y = np.pad(y, ((0, max(0, n - len(y))), (0, 0)))[:n]
    # a short safety fade on the very last half second
    t = np.arange(n) / SR
    y *= np.clip((want - t) / 0.5, 0, 1)[:, None]
    out = ROOT / "public/music/bed.mp3"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                    "-b:a", "192k", str(out)], input=y.astype("<f4").tobytes(), check=True)
    print(f"music ended at {ends:.2f}s; repeated {bars} bars ({L:.2f}s) at {seam:.3f}s; now ends at {ends + L:.2f}s of {want:.2f}s")


main()

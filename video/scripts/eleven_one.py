"""Vocea întregului video dintr-o singură generare ElevenLabs, cu o singură voce.

Trimite toate frazele din src/lines.json într-un singur text (cu pauze <break> între ele),
apoi taie fișierul pe fraze după momentul fiecărei litere. Scrie:
  voce/raw/full.mp3 + full.json   generarea întreagă și timpii literelor (păstrate pentru --reprocess)
  public/audio/NN.mp3             fraza NN
  src/audio.json                  durata frazelor și timpii cuvintelor

Rulare (din folderul video):  python3 scripts/eleven_one.py
Refă tăierea fără credite:     python3 scripts/eleven_one.py --reprocess
Vocea: VOICE_ID din .env; implicit Marta (spaniolă, accent peninsular).
"""
from __future__ import annotations
import base64, json, os, sys, urllib.request, urllib.error
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
ROOT = Path(__file__).resolve().parent.parent
FPS = 30
MODEL = "eleven_multilingual_v2"
DEFAULT_VOICE = "F0l0zg5A8H7I6s7HBQb9"  # Marta - Warm & Clear Customer Support (feminină, Spania)
SETTINGS = {"stability": 0.5, "similarity_boost": 0.8, "style": 0.2, "use_speaker_boost": True}
BREAK = ' <break time="0.9s" /> '
HEAD, TAIL = 0.07, 0.12


def env() -> dict:
    out = {}
    p = ROOT / ".env"
    if p.exists():
        for line in p.read_text().splitlines():
            if "=" in line and not line.lstrip().startswith("#"):
                k, v = line.split("=", 1)
                out[k.strip()] = v.strip()
    return out


def sh(*args: str) -> str:
    import subprocess
    return subprocess.run(list(args), check=True, capture_output=True, text=True).stderr


def duration(p: Path) -> float:
    import subprocess
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                       capture_output=True, text=True)
    return float(r.stdout.strip())


def speech_bounds(p: Path) -> tuple[float, float]:
    import re, subprocess
    total = duration(p)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(p), "-af", "silencedetect=n=-40dB:d=0.05", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r)]
    lead = ends[0] if starts and starts[0] < 0.01 and ends else 0.0
    trail = starts[-1] if starts and (len(ends) < len(starts) or ends[-1] > total - 0.02) else total
    return lead, trail


def cut(src: Path, dst: Path, start: float, end: float) -> None:
    sh("ffmpeg", "-loglevel", "error", "-y", "-i", str(src), "-ss", f"{start:.3f}", "-to", f"{end:.3f}",
       "-ar", "44100", "-b:a", "160k", str(dst))


def words_in(chars, starts, ends, a: int, b: int) -> list[dict]:
    out, cur = [], None
    for k in range(a, b):
        ch = chars[k]
        if ch.isspace():
            if cur:
                out.append(cur)
                cur = None
            continue
        if cur is None:
            cur = {"text": ch, "start": starts[k], "end": ends[k]}
        else:
            cur["text"] += ch
            cur["end"] = ends[k]
    if cur:
        out.append(cur)
    return out


def main() -> None:
    cfg = env()
    lines = json.loads((ROOT / "src/lines.json").read_text())
    said = [ln.get("tts", ln["text"]) for ln in lines]
    raw = ROOT / "voce" / "raw"
    raw.mkdir(parents=True, exist_ok=True)
    full_mp3, full_json = raw / "full.mp3", raw / "full.json"

    if "--reprocess" not in sys.argv:
        key = cfg.get("ELEVENLABS_API_KEY") or os.environ.get("ELEVENLABS_API_KEY")
        if not key:
            sys.exit("Lipsește ELEVENLABS_API_KEY în video/.env")
        voice = cfg.get("VOICE_ID") or DEFAULT_VOICE
        body = {"text": BREAK.join(said), "model_id": MODEL, "voice_settings": SETTINGS}
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
            data=json.dumps(body).encode(), headers={"xi-api-key": key, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                d = json.load(r)
        except urllib.error.HTTPError as e:
            sys.exit(f"ElevenLabs {e.code}: {e.read().decode()[:400]}")
        full_mp3.write_bytes(base64.b64decode(d["audio_base64"]))
        full_json.write_text(json.dumps(d["alignment"], ensure_ascii=False))

    al = json.loads(full_json.read_text())
    chars, cs, ce = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    joined = "".join(chars)
    total = duration(full_mp3)

    # where each line's text sits in the generation, in order
    spans, pos = [], 0
    for t in said:
        a = joined.find(t, pos)
        if a < 0:
            sys.exit(f"Nu găsesc fraza în alinierea ElevenLabs: {t!r}")
        spans.append((a, a + len(t)))
        pos = a + len(t)
    times = [(cs[a], ce[b - 1]) for a, b in spans]

    out_dir = ROOT / "public/audio"
    out_dir.mkdir(parents=True, exist_ok=True)
    meta = []
    for i, ln in enumerate(lines):
        s, e = times[i]
        lo = 0.0 if i == 0 else (times[i - 1][1] + s) / 2  # halfway into the pause before
        hi = total if i == len(lines) - 1 else (e + times[i + 1][0]) / 2
        tmp = raw / f"seg{i + 1:02d}.mp3"
        cut(full_mp3, tmp, lo, hi)
        lead, trail = speech_bounds(tmp)
        start = lo + max(0.0, lead - HEAD)
        end = min(hi, lo + trail + TAIL)
        f = out_dir / f"{i + 1:02d}.mp3"
        cut(full_mp3, f, start, end)
        secs = duration(f)
        ws = words_in(chars, cs, ce, *spans[i])
        meta.append({
            "file": f"audio/{f.name}",
            "seconds": round(secs, 3),
            "frames": round(secs * FPS),
            **({"hold": ln["hold"]} if "hold" in ln else {}),
            "words": [{"text": w["text"], "start": round(max(0.0, w["start"] - start), 3),
                       "end": round(min(secs, max(0.0, w["end"] - start)), 3)} for w in ws],
        })
        tmp.unlink()
        print(f"{i + 1:02d} {secs:5.2f}s  {ln['text']}")
    (ROOT / "src/audio.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False))


main()

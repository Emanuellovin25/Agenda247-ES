"""Generează vocea (edge-tts, es-MX) câte un fișier pe rând și scrie src/audio.json cu duratele.

Rulare:  .venv/bin/python scripts/tts.py
"""
import asyncio, json, subprocess
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
VOICES = {
    "narrador": ("es-MX-JorgeNeural", "+6%", "+0Hz"),
    "ximena": ("es-MX-DaliaNeural", "+4%", "+0Hz"),
}
FPS = 30

TRIM = (
    "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,"
    "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse"
)

def trim(p: Path) -> None:
    tmp = p.with_suffix(".tmp.mp3")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(p), "-af", TRIM, "-ar", "44100", "-b:a", "160k", str(tmp)], check=True)
    tmp.replace(p)

def duration(p: Path) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)], capture_output=True, text=True)
    return float(r.stdout.strip())

async def main():
    lines = json.loads((ROOT / "src/lines.json").read_text())
    out_dir = ROOT / "public/audio"
    out_dir.mkdir(parents=True, exist_ok=True)
    meta = []
    for i, ln in enumerate(lines, 1):
        voice, rate, pitch = VOICES[ln["speaker"]]
        f = out_dir / f"{i:02d}.mp3"
        await edge_tts.Communicate(ln.get("tts", ln["text"]), voice, rate=rate, pitch=pitch).save(str(f))
        trim(f)
        d = duration(f)
        meta.append({"file": f"audio/{f.name}", "seconds": round(d, 3), "frames": round(d * FPS)})
        print(f"{i:02d} {d:5.2f}s  {ln['text']}")
    (ROOT / "src/audio.json").write_text(json.dumps(meta, indent=2))

asyncio.run(main())

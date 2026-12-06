"""Generează vocea cu ElevenLabs, câte un fișier pe rând, cu momentul fiecărui cuvânt.

Citește cheia și vocile din video/.env, textul din src/lines.json și scrie:
  public/audio/NN.mp3   fraza, tăiată la prima și ultima literă rostită
  src/audio.json        durata fiecărei fraze și timpii cuvintelor (secunde de la începutul fișierului)

Rulare (din folderul video):  python3 scripts/eleven.py
Doar unele rânduri:            python3 scripts/eleven.py 3 8
Refă tăierea fără API:          python3 scripts/eleven.py --reprocess
"""
from __future__ import annotations
import base64, json, os, re, subprocess, sys, urllib.request, urllib.error
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FPS = 30
MODEL = "eleven_multilingual_v2"

# Vocile alese din Voice Library (es, accent mexican); .env le poate schimba.
DEFAULT_VOICES = {
    "ximena": "m7yTemJqdIqrcNleANfX",    # Ana María - Calm, Natural and Clear (feminină, mexicană)
    "narrador": "iDEmt5MnqUotdwCIVplo",  # Enrique Mondragón - Elegant and Dynamic (masculină, mexicană)
}
SETTINGS = {
    "narrador": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.2, "use_speaker_boost": True},
    "ximena": {"stability": 0.5, "similarity_boost": 0.8, "style": 0.15, "use_speaker_boost": True},
}
HEAD, TAIL = 0.03, 0.12  # secunde păstrate înainte și după vorbire


def env() -> dict:
    out = {}
    p = ROOT / ".env"
    if p.exists():
        for line in p.read_text().splitlines():
            if "=" in line and not line.lstrip().startswith("#"):
                k, v = line.split("=", 1)
                out[k.strip()] = v.strip()
    return out


def tts(key: str, voice: str, text: str, speaker: str, prev: str | None, nxt: str | None, settings: dict | None = None, model: str | None = None) -> dict:
    body = {"text": text, "model_id": model or MODEL, "voice_settings": {**SETTINGS[speaker], **(settings or {})}}
    # frazele vecine ale aceluiași vorbitor: intonația curge ca într-o singură lectură (v3 nu le primește)
    if model and "v3" in model:
        prev = nxt = None
    if prev:
        body["previous_text"] = prev
    if nxt:
        body["next_text"] = nxt
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(),
        headers={"xi-api-key": key, "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs {e.code}: {e.read().decode()[:400]}")


def words_of(al: dict) -> list[dict]:
    """Cuvintele (fără spații) cu începutul primei litere și sfârșitul ultimei."""
    out, cur = [], None
    for ch, s, e in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if ch.isspace():
            if cur:
                out.append(cur)
                cur = None
            continue
        if cur is None:
            cur = {"text": ch, "start": s, "end": e}
        else:
            cur["text"] += ch
            cur["end"] = e
    if cur:
        out.append(cur)
    return [w for w in out if not (w["text"].startswith("[") and w["text"].endswith("]"))]


def cut(src: Path, dst: Path, start: float, end: float, gain_db: float = 0.0) -> None:
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-i", str(src), "-ss", f"{start:.3f}", "-to", f"{end:.3f}",
         "-af", f"volume={gain_db}dB", "-ar", "44100", "-b:a", "160k", str(dst)],
        check=True,
    )


def speech_bounds(p: Path) -> tuple[float, float]:
    """Începutul și sfârșitul vorbirii: fără liniștea (sub -40 dB) de la capete, pe care o lasă ElevenLabs."""
    total = duration(p)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(p), "-af", "silencedetect=n=-40dB:d=0.05", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r)]
    lead = ends[0] if starts and starts[0] < 0.01 and ends else 0.0
    trail = starts[-1] if starts and (len(ends) < len(starts) or ends[-1] > total - 0.02) else total
    return lead, trail


def duration(p: Path) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                       capture_output=True, text=True)
    return float(r.stdout.strip())


def main() -> None:
    cfg = env()
    key = cfg.get("ELEVENLABS_API_KEY") or os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        sys.exit("Lipsește ELEVENLABS_API_KEY în video/.env")
    voices = {
        "ximena": cfg.get("XIMENA_VOICE_ID") or DEFAULT_VOICES["ximena"],
        "narrador": cfg.get("NARRADOR_VOICE_ID") or DEFAULT_VOICES["narrador"],
    }
    lines = json.loads((ROOT / "src/lines.json").read_text())
    reprocess = "--reprocess" in sys.argv  # refă tăierea din voce/raw, fără să genereze din nou
    only = {int(a) for a in sys.argv[1:] if a.isdigit()}
    meta_path = ROOT / "src/audio.json"
    meta = json.loads(meta_path.read_text()) if meta_path.exists() else []
    meta += [{}] * (len(lines) - len(meta))
    out_dir = ROOT / "public/audio"
    out_dir.mkdir(parents=True, exist_ok=True)
    raw = ROOT / "voce" / "raw"
    raw.mkdir(parents=True, exist_ok=True)

    for i, ln in enumerate(lines):
        n = i + 1
        if only and n not in only:
            continue
        speaker = ln["speaker"]
        said = lambda j: lines[j].get("tts", lines[j]["text"])
        prev = said(i - 1) if i > 0 and lines[i - 1]["speaker"] == speaker else None
        nxt = said(i + 1) if i + 1 < len(lines) and lines[i + 1]["speaker"] == speaker else None
        src, al = raw / f"{n:02d}.mp3", raw / f"{n:02d}.json"
        if not reprocess:
            d = tts(key, voices[speaker], said(i), speaker, prev, nxt, ln.get("settings"), ln.get("model"))  # a line may carry its own voice settings and model
            src.write_bytes(base64.b64decode(d["audio_base64"]))
            al.write_text(json.dumps(d["alignment"], ensure_ascii=False))
        ws = words_of(json.loads(al.read_text()))
        lead, trail = speech_bounds(src)
        start = max(0.0, lead - HEAD)
        end = min(duration(src), trail + TAIL)
        f = out_dir / f"{n:02d}.mp3"
        cut(src, f, start, end, ln.get("gain_db", 0.0))  # a louder take (eleven_v3) is brought down to the others
        secs = duration(f)
        meta[i] = {
            "file": f"audio/{f.name}",
            "seconds": round(secs, 3),
            "frames": round(secs * FPS),
            **({"hold": ln["hold"]} if "hold" in ln else {}),  # the shot lasts at least this many frames
            "words": [{"text": w["text"], "start": round(max(0.0, w["start"] - start), 3),
                       "end": round(min(secs, max(0.0, w["end"] - start)), 3)} for w in ws],
        }
        print(f"{n:02d} {speaker:8s} {secs:5.2f}s  {ln['text']}")

    meta_path.write_text(json.dumps(meta, indent=2, ensure_ascii=False))


main()

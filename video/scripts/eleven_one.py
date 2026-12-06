"""Vocea întregului video: o singură voce, o singură generare, citită legat ca un paragraf.

Toate frazele din src/lines.json merg într-un singur text, fără pauze forțate, ca vocea să lege
frazele firesc și să coboare intonația la punct. Fișierul se taie apoi pe fraze, la mijlocul
liniștii dintre ultima literă a unei fraze și prima literă a următoarei, fără să se piardă nimic:
bucățile puse cap la cap refac exact citirea. Scrie:
  voce/raw/full.mp3 + full.json   generarea întreagă și timpii literelor (pentru --reprocess)
  public/audio/NN.wav             fraza NN, cu liniștea firească de după ea
  src/audio.json                  lungimea fiecărei bucăți (frames), cât vorbește (speech), timpii cuvintelor

Rulare (din folderul video):  python3 scripts/eleven_one.py
Refă tăierea fără credite:     python3 scripts/eleven_one.py --reprocess
Vocea: VOICE_ID din .env; implicit Sofia - Natural Conversations (spaniolă, accent peninsular).
"""
from __future__ import annotations
import base64, json, os, subprocess, sys, urllib.request, urllib.error
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FPS = 30
MODEL = "eleven_multilingual_v2"
DEFAULT_VOICE = "eZxqQzb5CuYo3Kl6EXfZ"  # Sofia - Natural Conversations (feminină, Spania)
SETTINGS = {"stability": 0.5, "similarity_boost": 0.75, "style": 0.15, "use_speaker_boost": True}
LEAD, END_TAIL = 0.05, 0.3  # liniște păstrată înaintea primei fraze și după ultima


def env() -> dict:
    out = {}
    p = ROOT / ".env"
    if p.exists():
        for line in p.read_text().splitlines():
            if "=" in line and not line.lstrip().startswith("#"):
                k, v = line.split("=", 1)
                out[k.strip()] = v.strip()
    return out


def duration(p: Path) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                       capture_output=True, text=True)
    return float(r.stdout.strip())


def main() -> None:
    cfg = env()
    lines = json.loads((ROOT / "src/lines.json").read_text())
    said = [ln.get("tts", ln["text"]) for ln in lines]
    raw = ROOT / "voce" / "raw"
    raw.mkdir(parents=True, exist_ok=True)
    full_mp3, full_json, full_wav = raw / "full.mp3", raw / "full.json", raw / "full.wav"

    if "--reprocess" not in sys.argv:
        key = cfg.get("ELEVENLABS_API_KEY") or os.environ.get("ELEVENLABS_API_KEY")
        if not key:
            sys.exit("Lipsește ELEVENLABS_API_KEY în video/.env")
        voice = cfg.get("VOICE_ID") or DEFAULT_VOICE
        body = {"text": " ".join(said), "model_id": MODEL, "voice_settings": SETTINGS}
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

    # decode once to WAV: sample-exact cuts, no mp3 padding between the pieces
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(full_mp3), "-ar", "44100", "-ac", "1", str(full_wav)], check=True)
    total = duration(full_wav)
    al = json.loads(full_json.read_text())
    chars, cs, ce = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    joined = "".join(chars)

    spans, pos = [], 0
    for t in said:
        a = joined.find(t, pos)
        if a < 0:
            sys.exit(f"Nu găsesc fraza în alinierea ElevenLabs: {t!r}")
        spans.append((a, a + len(t)))
        pos = a + len(t)
    # first and last letter of each line (punctuation times are loose)
    letters = [[k for k in range(a, b) if chars[k].isalnum()] for a, b in spans]
    first = [cs[l[0]] for l in letters]
    last = [ce[l[-1]] for l in letters]

    # cut points: halfway through the silence between lines, on whole frames so shots and sound stay in step
    bounds = [max(0.0, first[0] - LEAD)]
    for i in range(len(lines) - 1):
        bounds.append((last[i] + first[i + 1]) / 2)
    bounds.append(min(total, last[-1] + END_TAIL))
    fb = [round(b * FPS) for b in bounds]
    fb = [fb[0]] + [max(fb[k], fb[k - 1] + 1) for k in range(1, len(fb))]

    out_dir = ROOT / "public/audio"
    out_dir.mkdir(parents=True, exist_ok=True)
    for old in out_dir.glob("*.mp3"):
        old.unlink()
    meta = []
    for i, ln in enumerate(lines):
        s0, s1 = fb[i] / FPS, fb[i + 1] / FPS
        f = out_dir / f"{i + 1:02d}.wav"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(full_wav), "-ss", f"{s0:.4f}", "-to", f"{s1:.4f}",
                        "-c:a", "pcm_s16le", str(f)], check=True)
        frames = fb[i + 1] - fb[i]
        words, cur = [], None
        for k in range(*spans[i]):
            ch = chars[k]
            if ch.isspace():
                if cur:
                    words.append(cur)
                    cur = None
                continue
            if cur is None:
                cur = {"text": ch, "start": cs[k], "end": ce[k]}
            else:
                cur["text"] += ch
                cur["end"] = ce[k]
        if cur:
            words.append(cur)
        secs = frames / FPS
        meta.append({
            "file": f"audio/{f.name}",
            "seconds": round(secs, 3),
            "frames": frames,
            "speech": max(1, round((last[i] - s0) * FPS)),
            "words": [{"text": w["text"], "start": round(max(0.0, w["start"] - s0), 3),
                       "end": round(min(secs, max(0.0, w["end"] - s0)), 3)} for w in words],
        })
        print(f"{i + 1:02d} {secs:5.2f}s (vorbește {meta[-1]['speech'] / FPS:4.2f}s)  {ln['text']}")
    (ROOT / "src/audio.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False))
    print(f"total voce {fb[-1] / FPS:.2f}s")


main()

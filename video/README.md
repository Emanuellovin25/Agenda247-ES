# Agenda24/7 · video explicativ

Video vertical de 60 s (1080×1920, 30 fps) făcut în Remotion: 20 de cadre de câte 3 s, cu subtitrări arse în imagine. Textul, ordinea și prompturile sunt în `storyboard.md` și `prompts.md`.

## Comenzi

```bash
npm install
npm run studio     # previzualizare și editare în browser
npm run render     # scrie out/agenda247-explainer.mp4
node stills.mjs 60 # câte un cadru din fiecare shot în out/stills/
```

Randarea folosește Google Chrome din `/Applications` (vezi `remotion.config.ts`).

## Unde se schimbă

- `src/script.ts`: textul subtitrărilor, câte un rând pe cadru
- `src/scenes/A.tsx`, `B.tsx`, `C.tsx`: cadrele 1–6, 7–13 și 14–20
- `src/theme.ts`: culorile site-ului și durata unui cadru

## Vocea (versiunea Spania)

O singură voce și o singură generare: **Marta – Warm & Clear Customer Support** (ElevenLabs, feminină, accent peninsular, `F0l0zg5A8H7I6s7HBQb9`, model `eleven_multilingual_v2`). Spune și replica lui Ximena, și restul textului.

`scripts/eleven_one.py` trimite toate cele 20 de fraze din `src/lines.json` într-un singur text, cu pauze `<break time="0.9s" />` între ele, apoi taie fișierul pe fraze după momentul fiecărei litere. Generarea întreagă rămâne în `voce/raw/full.mp3` și `full.json` (în afara git), deci tăierea se poate reface fără credite.

```bash
python3 scripts/eleven_one.py              # o generare (≈ 1.150 de caractere din credite)
python3 scripts/eleven_one.py --reprocess  # refă tăierea din voce/raw, fără credite
/opt/homebrew/bin/python3.11 scripts/music_fit.py
npm run render
```

Altă voce: `VOICE_ID=...` în `video/.env`. Vechiul `scripts/eleven.py` (două voci mexicane, câte o generare pe frază) a rămas doar ca referință.

`node_modules` e un link către `../Agenda247/video/node_modules`; pe alt calculator rulează `npm install`.

## Muzica și efectele

- **Muzica:** o piesă ElevenLabs Music (`music_v1`, 96 BPM) generată dintr-un plan pe secțiuni potrivit cadrelor: intro tensionat până apare Ximena (13,2 s), groove până la logo (47,4 s), apoi final. Originalul stă în `voce/music/eleven.mp3`. Piesa se stingea pe la 51 s, așa că `scripts/music_fit.py` repetă 2 măsuri din groove, tăiate pe bătaie, ca finalul să cadă pe ultimul cadru. Rezultatul e `public/music/bed.mp3`. Muzica scade automat sub voce (`musicVolume` din `src/sound.ts`).
- **Efectele:** sintetizate local de `scripts/sound.py` în `public/sfx/` (apel, foșnet pe tăieturi, pop pe bife, notificare, sunet clar la Ximena și la logo, click). Ce efect cade pe ce cadru se schimbă în lista `CUES` din `src/sound.ts`.

```bash
/opt/homebrew/bin/python3.11 scripts/music_fit.py   # după ce se schimbă lungimea cadrelor
/opt/homebrew/bin/python3.11 scripts/sound.py       # efectele (adaugă --music pentru un fundal sintetizat de rezervă)
```

Ambele scripturi au nevoie de numpy. Cheia ElevenLabs are nevoie și de permisiunea Music pentru o piesă nouă.

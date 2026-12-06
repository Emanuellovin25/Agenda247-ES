import audio from "./audio.json";

export const VO_DELAY = 4; // vocea începe la 4 cadre după tăietură
const TAIL = 14; // pauză după frază
const MIN = 66; // 2,2 s
const LAST_HOLD = 90; // ultimul cadru rămâne 3 s pe ecran

export type Word = { text: string; start: number; end: number };
export type ShotTiming = { from: number; len: number; speech: number; file: string; words?: Word[] };

export const TIMINGS: ShotTiming[] = (() => {
  let from = 0;
  return audio.map((a, i) => {
    const isLast = i === audio.length - 1;
    const hold = (a as { hold?: number }).hold ?? 0; // a shot can be held longer (lines.json "hold"), e.g. to keep the music's cues in place
    const len = Math.max(isLast ? LAST_HOLD : MIN, a.frames + VO_DELAY + TAIL, hold);
    const t: ShotTiming = { from, len, speech: a.frames, file: a.file, words: (a as { words?: Word[] }).words };
    from += len;
    return t;
  });
})();

export const TOTAL = TIMINGS.reduce((s, t) => s + t.len, 0);

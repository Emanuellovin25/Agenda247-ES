import audio from "./audio.json";
import lines from "./lines.json";

export const VO_DELAY = 0; // vocea e continuă: fiecare cadru începe exact unde începe fraza lui
const MIN_END = 45; // o frază scurtă care se termină cu punct ține cadrul 1,5 s (pauză firească după punct)
const LAST_HOLD = 90; // ultimul cadru rămâne 3 s pe ecran

export type Word = { text: string; start: number; end: number };
export type ShotTiming = { from: number; len: number; speech: number; file: string; words?: Word[] };

type A = { frames: number; speech?: number; file: string; words?: Word[] };

export const TIMINGS: ShotTiming[] = (() => {
  let from = 0;
  return (audio as A[]).map((a, i) => {
    const isLast = i === audio.length - 1;
    const ends = /[.!?]["”»]?$/.test(lines[i].text.trim()); // sentence over: a short hold reads as a full stop, not a gap
    const len = isLast ? Math.max(LAST_HOLD, a.frames) : ends ? Math.max(MIN_END, a.frames) : a.frames;
    const t: ShotTiming = { from, len, speech: a.speech ?? a.frames, file: a.file, words: a.words };
    from += len;
    return t;
  });
})();

export const TOTAL = TIMINGS.reduce((s, t) => s + t.len, 0);

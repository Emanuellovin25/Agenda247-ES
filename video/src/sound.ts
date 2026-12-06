import { TIMINGS, VO_DELAY } from "./timing";

/* Efectele sonore: [shot (1-20), cadrul din shot, fișierul din public/sfx, volum].
   Cadrele urmează animațiile din scenes/*.tsx; refă-le dacă schimbi o animație. */
type Cue = [shot: number, at: number, name: string, vol: number];

const CUES: Cue[] = [
  [1, 0, "ring", 0.5],
  [2, 0, "tick", 0.35], [2, 11, "tick", 0.3], [2, 22, "tick", 0.3], [2, 33, "tick", 0.3],
  [2, 52, "whoosh-low", 0.35],
  [3, 0, "pop", 0.3],
  [4, 0, "impact", 0.75],
  [5, -14, "riser", 0.4], [5, 0, "chime", 0.55],
  [6, 2, "tick", 0.25], [6, 12, "tick", 0.22], [6, 22, "tick", 0.2], [6, 32, "tick", 0.2], [6, 44, "pop-high", 0.45],
  [8, 22, "pop", 0.45], [8, 32, "pop", 0.45], [8, 42, "pop-high", 0.5],
  [9, 40, "alert", 0.35],
  [10, 4, "pop", 0.35],
  [11, 62, "pop", 0.35],
  [12, 22, "tick", 0.35],
  [13, 6, "whoosh", 0.4], [13, 30, "pop-high", 0.5], [13, 46, "pop", 0.35],
  [14, 8, "vibrate", 0.4], [14, 13, "ding", 0.55],
  [15, 0, "whoosh-low", 0.45],
  [15, 12, "tick", 0.22], [15, 19, "tick", 0.22], [15, 26, "tick", 0.22], [15, 33, "tick", 0.22], [15, 40, "tick", 0.22], [15, 47, "tick", 0.22],
  [16, 4, "pop", 0.4], [16, 19, "pop", 0.4], [16, 34, "pop-high", 0.45],
  [17, 14, "impact", 0.45],
  [18, 20, "chime", 0.6],
  [19, 8, "pop", 0.4],
  [20, 29, "click", 0.7], [20, 48, "pop-high", 0.4],
];

// a quiet whoosh on every cut but the first, a hair before it
const CUTS: Cue[] = TIMINGS.slice(1).map((_, i) => [i + 2, -4, i % 2 ? "whoosh" : "whoosh-low", 0.16]);

export const SFX = [...CUES, ...CUTS]
  .filter(([shot, at, , vol]) => vol > 0 && at < TIMINGS[shot - 1].len - 2)
  .map(([shot, at, name, vol]) => ({ from: Math.max(0, TIMINGS[shot - 1].from + at), name, vol }));

/* Muzica: mai încet cât vorbește cineva, cu rampă de 8 cadre. */
const OPEN = 0.5;
const UNDER = 0.17;
const RAMP = 8;
const SPEECH = TIMINGS.map((t) => [t.from + VO_DELAY, t.from + VO_DELAY + t.speech] as const);

export const musicVolume = (f: number): number => {
  let k = 0; // 1 = voice on
  for (const [a, b] of SPEECH) {
    if (f >= a - RAMP && f <= b + RAMP) {
      const into = Math.min(1, (f - (a - RAMP)) / RAMP);
      const out = Math.min(1, (b + RAMP - f) / RAMP);
      k = Math.max(k, Math.min(into, out));
    }
  }
  return OPEN + (UNDER - OPEN) * k;
};

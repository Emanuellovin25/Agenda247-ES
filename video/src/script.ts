import lines from "./lines.json";

// Un rând = un cadru. `speaker` alege vocea și stilul subtitrării; `tts` (opțional) e textul citit, dacă diferă de cel scris.
export type Line = { text: string; speaker: "narrador" | "ximena"; tts?: string };

export const LINES = lines as Line[];

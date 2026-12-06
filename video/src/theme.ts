import { loadFont } from "@remotion/google-fonts/Geist";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin", "latin-ext"],
});

export const FONT = fontFamily;

// Paleta site-ului (teal-on-paper)
export const C = {
  bg: "#f7f9f8",
  surface: "#ebf0ee",
  line: "#dbe3e2",
  ink: "#06525c",
  deep: "#10373c",
  night: "#061c20",
  muted: "#4b6a6e",
  glow: "#3cc8b4",
  glowSoft: "#9be6d9",
  red: "#e5484d",
  green: "#1f9d6a",
  white: "#ffffff",
};

// Fundalurile comune: noaptea teal și ziua cu o tentă de mentă (nu alb gol)
export const BG = {
  night: `radial-gradient(120% 70% at 50% 38%, #0f434a 0%, ${C.night} 62%, #030f11 100%)`,
  light: `radial-gradient(115% 72% at 50% 30%, #ffffff 0%, #eef6f4 42%, #cfe6e1 100%)`,
};

export const FPS = 30;
export const SHOT = 90; // 3 s
export const W = 1080;
export const H = 1920;

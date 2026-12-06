import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ShotLen, clamp, ease } from "./common";

/*
  How each shot comes in. The shot before leaves the same way in its last frames (blurred, still moving),
  so a cut reads as one camera move rather than a jump.
    zoom   push through the frame       left/right/up/down   a whip pan, the new shot travelling that way
    still  no move: the shot continues the one before (the tooth, the call-to-action)
*/
type Kind = "zoom" | "left" | "right" | "up" | "down" | "still";
const KINDS: Kind[] = [
  "zoom", "up", "zoom", "zoom", "left", // 1-5: ring, missed calls, Ximena answers, "no es una persona", the phone in daylight
  "up", "zoom", "still", "left", "up", // 6-10: the name, the tooth, its checks, the funnel, the price tag
  "right", "zoom", "zoom", "down", "zoom", // 11-15: the chat, the calendar grid, the event lands, the tray, the notification
  "left", "zoom", "zoom", "up", "still", // 16-20: day to night, zero missed, the logo, the CTA, the tap
];
// a flash of light where the story turns: the reveal, night to day, the logo
const FLASH: Record<number, string> = { 3: "rgba(60,200,180,.75)", 4: "rgba(255,255,255,.9)", 17: "rgba(255,255,255,.85)" };

const IN = 11;
const OUT = 7;
const dir = (k: Kind): [number, number] =>
  k === "left" ? [1, 0] : k === "right" ? [-1, 0] : k === "up" ? [0, 1] : k === "down" ? [0, -1] : [0, 0];

export const ShotMotion: React.FC<{ i: number; len: number; children: React.ReactNode }> = ({ i, len, children }) => {
  const f = useCurrentFrame();
  const kin = KINDS[i] ?? "zoom";
  const kout = KINDS[i + 1] ?? "still";
  const a = kin === "still" ? 0 : interpolate(f, [0, IN], [1, 0], { ...clamp, easing: ease });
  const b = kout === "still" ? 0 : interpolate(f, [len - OUT, len], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const [ix, iy] = dir(kin);
  const [ox, oy] = dir(kout);
  const D = 260;
  const tx = ix * D * a - ox * D * b;
  const ty = iy * D * a - oy * D * b;
  const zoomIn = kin === "zoom" ? 0.24 * a : 0.05 * a;
  const zoomOut = kout === "zoom" ? 0.2 * b : 0.03 * b;
  const drift = 0.035 * Math.min(1, f / Math.max(1, len)); // a slow push across every shot
  // while the frame slides it is scaled just enough that no edge of the background ever shows
  const cover = 1 + 2 * Math.max(Math.abs(tx) / 1080, Math.abs(ty) / 1920);
  const blur = 16 * a + 16 * b;
  const fadeIn = i === 0 ? interpolate(f, [0, 10], [0, 1], clamp) : 1;
  const flash = FLASH[i] ? interpolate(f, [0, 8], [1, 0], { ...clamp, easing: ease }) : 0;
  return (
    <AbsoluteFill style={{ background: "#061c20" }}>
      <AbsoluteFill
        style={{
          opacity: fadeIn,
          transform: `translate(${tx}px, ${ty}px) scale(${(1 + zoomIn + zoomOut + drift) * cover})`,
          filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
        }}
      >
        <ShotLen.Provider value={len}>{children}</ShotLen.Provider>
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ background: FLASH[i], opacity: flash, pointerEvents: "none" }} />}
    </AbsoluteFill>
  );
};

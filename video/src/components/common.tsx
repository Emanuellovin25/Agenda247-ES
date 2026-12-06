import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { BG, C, FONT } from "../theme";
import type { Line } from "../script";
import type { Word } from "../timing";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.22, 1, 0.36, 1);

/** 0→1 spring that starts at `delay` frames. */
export const usePop = (delay = 0, damping = 14, stiffness = 160) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness, mass: 0.7 } });
};

/** Linear 0→1 progress between two frames, eased. */
export const prog = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, to], [0, 1], { ...clamp, easing: ease });

export const Scene: React.FC<{ bg?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  bg = C.bg,
  children,
  style,
}) => {
  const dark = bg === BG.night || /^linear-gradient\(180deg, #0f4a52/.test(bg);
  return (
    <AbsoluteFill style={{ background: bg, fontFamily: FONT, overflow: "hidden", ...style }}>
      <Aurora dark={dark} />
      {children}
      <Grain dark={dark} />
    </AbsoluteFill>
  );
};

/** Soft blurred colour fields drifting behind everything: the ground has depth and never stands still. */
const Aurora: React.FC<{ dark: boolean }> = ({ dark }) => {
  const frame = useCurrentFrame();
  const blobs = dark
    ? [
        { x: 260, y: 520, r: 720, c: "rgba(60,200,180,.20)", sx: 0.011, sy: 0.008 },
        { x: 860, y: 1380, r: 820, c: "rgba(16,120,130,.30)", sx: 0.008, sy: 0.012 },
        { x: 540, y: 980, r: 520, c: "rgba(155,230,217,.10)", sx: 0.014, sy: 0.01 },
      ]
    : [
        { x: 180, y: 380, r: 760, c: "rgba(60,200,180,.22)", sx: 0.01, sy: 0.007 },
        { x: 920, y: 1460, r: 880, c: "rgba(6,82,92,.14)", sx: 0.007, sy: 0.011 },
        { x: 820, y: 640, r: 520, c: "rgba(155,230,217,.32)", sx: 0.013, sy: 0.009 },
      ];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {blobs.map((b, i) => {
        const x = b.x + Math.sin(frame * b.sx + i * 2) * 90;
        const y = b.y + Math.cos(frame * b.sy + i) * 70;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - b.r / 2,
              top: y - b.r / 2,
              width: b.r,
              height: b.r,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${b.c} 0%, transparent 68%)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** A fine film grain over the frame, so flat grounds read as a photographed space. */
const grainSvg = encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .9 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>',
);
const Grain: React.FC<{ dark: boolean }> = ({ dark }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        backgroundImage: `url("data:image/svg+xml,${grainSvg}")`,
        backgroundPosition: `${(frame * 37) % 220}px ${(frame * 53) % 220}px`,
        opacity: dark ? 0.07 : 0.05,
        mixBlendMode: "overlay",
      }}
    />
  );
};

/** The current shot's length in frames (set by ShotMotion), so moves span the whole shot instead of stopping at 3 s. */
export const ShotLen = React.createContext(90);
export const useShotLen = () => React.useContext(ShotLen);

/** Holds a flat layer (cards, UI) in 3D space: tipped back and turning slowly across the shot. */
export const Tilt: React.FC<{ children: React.ReactNode; x?: [number, number]; y?: [number, number]; len?: number; origin?: string }> = ({
  children,
  x = [9, 4],
  y = [-10, 7],
  len,
  origin = "50% 45%",
}) => {
  const frame = useCurrentFrame();
  const shot = useShotLen();
  len = len ?? shot;
  const k = interpolate(frame, [0, len], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const rx = x[0] + (x[1] - x[0]) * k;
  const ry = y[0] + (y[1] - y[0]) * k;
  return (
    <AbsoluteFill style={{ perspective: 1900, perspectiveOrigin: "50% 40%" }}>
      <AbsoluteFill style={{ transformOrigin: origin, transform: `rotateX(${rx}deg) rotateY(${ry}deg)` }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Small entrance on every cut so cuts feel snappy, not jumpy. */
export const CutIn: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, 10], [1.06, 1], { ...clamp, easing: ease });
  const o = interpolate(frame, [0, 4], [0.4, 1], clamp);
  return <AbsoluteFill style={{ transform: `scale(${s})`, opacity: o }}>{children}</AbsoluteFill>;
};

const SpeakerIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 5 6 9H3v6h3l5 4V5z" fill={color} />
    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
    <path d="M18.5 5.5a9 9 0 0 1 0 13" />
  </svg>
);

const KEY_WORDS = /^(Ximena|IA|urgencias|Google|Calendar|cita|móvil|domingo|24\/7|gratis|precios)[.,:!?…]*$/i;

/** Burned-in caption: each word lights up when the voice says it (ElevenLabs word timings in audio.json);
    without timings, revealed evenly over the line. */
export const Caption: React.FC<{ line: Line; start?: number; speech?: number; words?: Word[]; len?: number }> = ({ line, start = 2, speech = 60, words: said, len = 9999 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = line.text.split(" ");
  const reveal = interpolate(frame, [start, start + speech * 0.95], [0.6, words.length], clamp);
  const t = (frame - start) / fps;
  // a written word maps to the spoken one at the same place ("24/7" is read as two words)
  const at = (i: number) => (said && said.length ? said[Math.min(said.length - 1, Math.floor((i * said.length) / words.length))].start : null);
  const opacity = (i: number) => {
    const s = at(i);
    return s === null ? interpolate(reveal, [i, i + 0.6], [0.28, 1], clamp) : interpolate(t, [s - 0.04, s + 0.12], [0.28, 1], clamp);
  };
  // the word being said rises a touch and settles; key words keep the teal once said
  const pop = (i: number) => {
    const s = at(i);
    if (s === null) return 0;
    return interpolate(t, [s - 0.04, s + 0.08, s + 0.28], [0, 1, 0], clamp);
  };
  const key = (w: string) => KEY_WORDS.test(w);
  const isX = line.speaker === "ximena";
  const enter = interpolate(frame, [0, 8], [24, 0], { ...clamp, easing: ease });
  // the box fades in on the cut and out just before the next one, so captions never pop
  const boxIn = interpolate(frame, [0, 6], [0, 1], { ...clamp, easing: ease });
  const boxOut = interpolate(frame, [len - 6, len - 1], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 360, pointerEvents: "none" }}>
      <div style={{ transform: `translateY(${enter + (1 - boxOut) * 12}px)`, opacity: Math.min(boxIn, boxOut), display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        {isX && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 26px 12px 20px",
              borderRadius: 999,
              background: C.glow,
              color: C.night,
              fontFamily: FONT,
              fontSize: 34,
              fontWeight: 600,
              letterSpacing: 0.3,
            }}
          >
            <SpeakerIcon color={C.night} /> Así suena Ximena
          </div>
        )}
        <div
          style={{
            maxWidth: 900,
            padding: "22px 36px 26px",
            borderRadius: 30,
            background: isX ? "rgba(6, 82, 92, 0.92)" : "rgba(6, 28, 32, 0.8)",
            border: "1.5px solid rgba(155,230,217,.18)",
            color: C.white,
            fontFamily: FONT,
            fontSize: 54,
            lineHeight: 1.2,
            fontWeight: 600,
            textAlign: "center",
            letterSpacing: -0.5,
            boxShadow: "0 24px 60px -24px rgba(0,0,0,.45)",
          }}
        >
          {isX && <span style={{ opacity: 0.9 }}>“</span>}
          {words.map((w, i) => {
            const o = opacity(i);
            const p = pop(i);
            const lit = key(w) && o > 0.9;
            return (
              <React.Fragment key={i}>
                <span
                  style={{
                    display: "inline-block",
                    opacity: o,
                    color: lit ? C.glowSoft : undefined,
                    transform: `translateY(${-6 * p}px) scale(${1 + 0.08 * p})`,
                    textShadow: p > 0.05 ? `0 0 ${24 * p}px rgba(60,200,180,${0.55 * p})` : undefined,
                  }}
                >
                  {w}
                </span>
                {i < words.length - 1 ? " " : ""}
              </React.Fragment>
            );
          })}
          {isX && <span style={{ opacity: 0.9 }}>”</span>}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Chip: React.FC<{ children: React.ReactNode; dark?: boolean; style?: React.CSSProperties }> = ({
  children,
  dark,
  style,
}) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 14,
      padding: "16px 30px",
      borderRadius: 999,
      fontSize: 36,
      fontWeight: 500,
      background: dark ? "rgba(255,255,255,.08)" : C.white,
      color: dark ? C.glowSoft : C.ink,
      border: dark ? "1px solid rgba(155,230,217,.25)" : `1px solid ${C.line}`,
      boxShadow: dark ? "none" : "0 10px 30px -18px rgba(6,40,46,.35)",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Expanding rings, e.g. a ringing phone. */
export const Rings: React.FC<{ x: number; y: number; color: string; size?: number; count?: number; speed?: number }> = ({
  x,
  y,
  color,
  size = 900,
  count = 3,
  speed = 36,
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const t = ((frame + (i * speed) / count) % speed) / speed;
        const d = 160 + t * size;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - d / 2,
              top: y - d / 2,
              width: d,
              height: d,
              borderRadius: "50%",
              border: `4px solid ${color}`,
              opacity: (1 - t) * 0.55,
            }}
          />
        );
      })}
    </>
  );
};

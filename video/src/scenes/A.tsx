import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { BG, C } from "../theme";
import { Chip, Rings, Scene, Tilt, clamp, ease, prog, usePop, useShotLen } from "../components/common";
import { Phone, Stage3D } from "../components/three";

const nightBg = BG.night;
const lightBg = BG.light;

const Dot: React.FC<{ color: string; size?: number }> = ({ color, size = 18 }) => (
  <span style={{ width: size, height: size, borderRadius: "50%", background: color, display: "inline-block" }} />
);

/* 1 · El teléfono suena mientras atiendes */
export const S01: React.FC = () => {
  const frame = useCurrentFrame();
  const len = useShotLen();
  const z = interpolate(frame, [0, len], [5.4, 4.7], clamp);
  const label = usePop(8);
  return (
    <Scene bg={nightBg}>
      <Rings x={540} y={1000} color={C.glow} size={900} />
      <Stage3D cam={[0, 0.2, z]} night>
        <Phone position={[0, 0.04, 0]} rotation={[-0.3, 0.3, 0.1]} scale={0.84} on={0.75 + 0.25 * Math.abs(Math.sin(frame * 0.25))} buzz incoming />
      </Stage3D>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 170 }}>
        <Chip dark>
          <Dot color={C.red} /> En plena endodoncia · 11:20
        </Chip>
        <div
          style={{
            marginTop: 40,
            opacity: label,
            transform: `translateY(${(1 - label) * 30}px)`,
            textAlign: "center",
            color: C.white,
          }}
        >
          <div style={{ fontSize: 42, color: C.glowSoft, fontWeight: 500 }}>Llamada entrante</div>
          <div style={{ fontSize: 76, fontWeight: 600, letterSpacing: -1, marginTop: 6 }}>Paciente nuevo</div>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

/* 2 · Llamadas perdidas → se va con otro */
const missed = [
  { n: "612 ··· 381", t: "11:20" },
  { n: "655 ··· 710", t: "14:35" },
  { n: "699 ··· 452", t: "17:10" },
  { n: "634 ··· 026", t: "20:50" },
];

export const S02: React.FC = () => {
  const frame = useCurrentFrame();
  const away = prog(frame, 52, 70);
  return (
    <Scene bg={nightBg}>
      <Tilt x={[14, 6]} y={[-14, 8]}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 150 }}>
        <div
          style={{
            width: 800,
            borderRadius: 64,
            padding: "50px 44px",
            background: "linear-gradient(180deg, #10373c 0%, #0a2a2e 100%)",
            border: "2px solid rgba(155,230,217,.14)",
            boxShadow: "0 60px 120px -40px rgba(0,0,0,.7)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: C.white, marginBottom: 30 }}>
            <div style={{ fontSize: 52, fontWeight: 600 }}>Recientes</div>
            <div
              style={{
                background: C.red,
                borderRadius: 999,
                padding: "8px 22px",
                fontSize: 32,
                fontWeight: 600,
                transform: `scale(${1 + 0.12 * Math.max(0, Math.sin(frame * 0.5)) * (frame < 50 ? 1 : 0)})`,
              }}
            >
              {Math.min(4, Math.floor(frame / 11) + 1)} perdidas
            </div>
          </div>
          {missed.map((m, i) => {
            const s = interpolate(frame, [i * 11, i * 11 + 10], [0, 1], { ...clamp, easing: ease });
            const last = i === missed.length - 1;
            return (
              <div
                key={i}
                style={{
                  position: "relative",
                  height: 140,
                  marginTop: 14,
                  opacity: s,
                  transform: `translateY(${(1 - s) * -40}px)`,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    gap: 28,
                    padding: "0 30px",
                    borderRadius: 32,
                    background: "rgba(229,72,77,.12)",
                    border: "2px solid rgba(229,72,77,.35)",
                    opacity: last ? 1 - away : 1,
                  }}
                >
                  <PhoneMissed />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 44, fontWeight: 600, color: "#ff8a8d" }}>{m.n}</div>
                    <div style={{ fontSize: 30, color: "rgba(255,255,255,.6)", marginTop: 4 }}>Llamada perdida</div>
                  </div>
                  <div style={{ fontSize: 36, color: "rgba(255,255,255,.6)" }}>{m.t}</div>
                </div>
                {last && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      alignItems: "center",
                      gap: 24,
                      padding: "0 30px",
                      borderRadius: 32,
                      background: "rgba(255,255,255,.06)",
                      border: "2px dashed rgba(255,255,255,.3)",
                      opacity: away,
                      transform: `translateX(${away * 60}px)`,
                      color: C.white,
                    }}
                  >
                    <div style={{ fontSize: 40, fontWeight: 600, flex: 1 }}>Llamando a otra clínica…</div>
                    <Arrow />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      </Tilt>
    </Scene>
  );
};

const PhoneMissed = () => (
  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#ff6b6f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
    <path d="m16 2 6 6M22 2l-6 6" />
  </svg>
);

const Arrow = () => (
  <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/* 3 · Contesta Ximena (voz real) */
export const S03: React.FC = () => {
  const frame = useCurrentFrame();
  // one continuous camera move: wide on the phone, then an eased push to the close-up (no cut inside the shot)
  const k = interpolate(frame, [62, 96], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const lerp = (p: number, q: number) => p + (q - p) * k;
  const zWide = interpolate(frame, [0, 62], [4.9, 4.5], clamp);
  const zClose = interpolate(frame, [96, 160], [3.3, 3.0], clamp);
  const z = zWide + (zClose - zWide) * k;
  const on = prog(frame, 0, 8);
  const secs = Math.floor(frame / 30);
  return (
    <Scene bg={nightBg}>
      <Stage3D cam={[lerp(0, 0.15), lerp(0.15, 0.2), z]} lookAt={[0, lerp(0, 0.2), 0]} night>
        <Phone position={[0, 0.12, 0]} rotation={[lerp(-0.12, -0.05), lerp(-0.28, 0.22), lerp(0.04, -0.03)]} scale={0.88} on={on} wave={on} screen="#0e4a50" />
      </Stage3D>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 190 }}>
        <Chip dark>
          <Dot color={C.green} /> Ximena · En llamada · 00:0{secs}
        </Chip>
      </AbsoluteFill>
    </Scene>
  );
};

/* 4 · No es una persona */
export const S04: React.FC = () => {
  const frame = useCurrentFrame();
  const amp = interpolate(frame, [0, 34], [90, 0], { ...clamp, easing: ease });
  const pts = Array.from({ length: 121 }).map((_, i) => {
    const x = i * 9;
    const env = Math.sin((i / 120) * Math.PI);
    const y = 1020 + Math.sin(i * 0.35 + frame * 0.6) * amp * env * (0.6 + 0.4 * Math.sin(i * 0.11 + frame * 0.2));
    return `${x},${y.toFixed(1)}`;
  });
  const t = usePop(26, 16, 120);
  return (
    <Scene bg={nightBg}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="g" x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation="8" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <polyline points={pts.join(" ")} fill="none" stroke={C.glow} strokeWidth={8} strokeLinecap="round" filter="url(#g)" />
      </svg>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 470 }}>
        <div
          style={{
            opacity: t,
            transform: `translateY(${(1 - t) * 40}px) scale(${0.94 + 0.06 * t})`,
            color: C.white,
            fontSize: 132,
            fontWeight: 700,
            letterSpacing: -4,
            lineHeight: 1,
            textAlign: "center",
          }}
        >
          No es una
          <br />
          <span style={{ color: C.glow }}>persona.</span>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

/* 5 · Es Ximena, recepcionista con IA */
export const S05: React.FC = () => {
  const frame = useCurrentFrame();
  const len = useShotLen();
  const ry = interpolate(frame, [0, len], [-0.7, 0.45], clamp);
  const bob = Math.sin(frame * 0.08) * 0.04;
  const card = usePop(14);
  return (
    <Scene bg={lightBg}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 760, height: 760, borderRadius: "50%", marginTop: -360, background: `radial-gradient(circle, ${C.glowSoft}55 0%, transparent 65%)` }} />
      </AbsoluteFill>
      <Stage3D cam={[0, 0, 4.6]}>
        <Phone position={[0, 0.44 + bob, 0]} rotation={[0.06, ry, 0]} scale={0.86} on={1} wave={0.8} />
      </Stage3D>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1110 }}>
        <div style={{ opacity: card, transform: `translateY(${(1 - card) * 30}px)`, textAlign: "center" }}>
          <div style={{ fontSize: 96, fontWeight: 700, color: C.ink, letterSpacing: -3 }}>Ximena</div>
          <div style={{ fontSize: 40, color: C.muted, marginTop: 4 }}>Recepcionista con IA</div>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

/* 6 · El nombre lo eliges tú */
const names = ["Ximena", "Lucía", "Carmen", "Marta", "Elena", "Paula", "Ximena", "Lucía", "Carmen", "Marta", "Nuria", "Alba", ""];

export const S06: React.FC = () => {
  const frame = useCurrentFrame();
  const ROW = 150;
  const last = names.length - 1;
  const p = interpolate(frame, [0, 44], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const settle = interpolate(frame, [44, 50, 55], [0, -10, 0], clamp);
  const pos = p * last * ROW + settle;
  const blur = interpolate(frame, [0, 8, 30, 44], [0, 6, 4, 0], clamp);
  const done = frame > 46;
  const cursor = done && Math.floor(frame / 8) % 2 === 0;
  const hint = usePop(46);
  return (
    <Scene bg={lightBg}>
      <Tilt x={[12, 4]} y={[12, -8]}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 440 }}>
        <div style={{ fontSize: 46, color: C.muted, fontWeight: 500, marginBottom: 40 }}>Tu recepcionista se llama…</div>
        <div
          style={{
            position: "relative",
            width: 820,
            height: ROW * 3,
            borderRadius: 48,
            background: C.white,
            border: `2px solid ${C.line}`,
            boxShadow: "0 40px 90px -40px rgba(6,40,46,.35)",
            overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", left: 30, right: 30, top: ROW, height: ROW, borderRadius: 30, background: C.surface }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: ROW - pos, filter: `blur(${blur}px)` }}>
            {names.map((n, i) => (
              <div
                key={i}
                style={{
                  height: ROW,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 92,
                  fontWeight: 700,
                  letterSpacing: -2,
                  color: C.ink,
                }}
              >
                {i === last ? (
                  <span style={{ color: C.ink }}>
                    <span style={{ opacity: 0.25 }}>Tú decides</span>
                    <span style={{ opacity: cursor ? 1 : 0, marginLeft: 6, fontWeight: 400 }}>|</span>
                  </span>
                ) : (
                  n
                )}
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #fff 0%, rgba(255,255,255,0) 30%, rgba(255,255,255,0) 70%, #fff 100%)" }} />
        </div>
        <div style={{ marginTop: 44, opacity: hint, transform: `translateY(${(1 - hint) * 20}px)` }}>
          <Chip>Escribe el nombre que quieras</Chip>
        </div>
      </AbsoluteFill>
      </Tilt>
    </Scene>
  );
};

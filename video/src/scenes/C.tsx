import React from "react";
import * as THREE from "three";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BG, C } from "../theme";
import { Chip, Rings, Scene, Tilt, clamp, ease, prog, usePop, useShotLen } from "../components/common";
import { Phone, Stage3D, useRoundedBox } from "../components/three";

const nightBg = BG.night;
const lightBg = BG.light;

/* ---------- 14 · Phone on the instrument tray ---------- */
const Tray: React.FC = () => {
  const tray = useRoundedBox(2.6, 1.7, 0.16, 0.05, 0.02);
  const metal = <meshPhysicalMaterial color="#dfe6e7" metalness={0.35} roughness={0.3} clearcoat={0.8} />;
  return (
    <group>
      <mesh geometry={tray} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]}>
        {metal}
      </mesh>
      {/* instruments */}
      {[-0.95, -0.72].map((x, i) => (
        <group key={i} position={[x, 0.03, 0.05]} rotation={[0, 0.12 * (i ? -1 : 1), 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 1.25, 20]} />
            {metal}
          </mesh>
          <mesh position={[0, 0.0, -0.66]}>
            <sphereGeometry args={[i ? 0.035 : 0.07, 24, 24]} />
            <meshPhysicalMaterial color={i ? "#c9d2d4" : "#e9f3f5"} metalness={i ? 0.85 : 1} roughness={i ? 0.3 : 0.05} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const S14: React.FC = () => {
  const frame = useCurrentFrame();
  const len = useShotLen();
  const on = prog(frame, 8, 14);
  const camY = interpolate(frame, [0, len], [2.2, 2.8], clamp);
  const camZ = interpolate(frame, [0, len], [3.4, 2.6], clamp);
  return (
    <Scene bg={`radial-gradient(100% 70% at 50% 45%, #f4f7f7 0%, #d8e1e0 100%)`}>
      <Stage3D cam={[0.3, camY, camZ]} lookAt={[0.3, 0, 0.1]} fov={38}>
        <Tray />
        <Phone position={[0.35, 0.07, 0.05]} rotation={[-Math.PI / 2, 0, 0.18]} scale={0.8} on={on} buzz={frame > 8 && frame < 60} notif={prog(frame, 12, 22)} screen="#13606a" />
      </Stage3D>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 170 }}>
        <div style={{ opacity: on }}>
          <Chip>Mientras atiendes, te avisa</Chip>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

/* 15 · Notificación con todos los datos */
const rows: [string, string][] = [
  ["Paciente", "M. Ruiz"],
  ["Móvil", "612 345 678"],
  ["Motivo", "Limpieza"],
  ["Cita", "Martes 10:00"],
  ["Preguntó", "Precio de limpieza"],
  ["Nos encontró", "Google Maps"],
];

export const S15: React.FC = () => {
  const frame = useCurrentFrame();
  const drop = usePop(2, 13, 170);
  return (
    <Scene bg={`linear-gradient(180deg, #0f4a52 0%, ${C.night} 100%)`}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 120, color: C.white }}>
        <div style={{ fontSize: 210, fontWeight: 600, letterSpacing: -8, lineHeight: 1, opacity: 0.95 }}>10:42</div>
      </AbsoluteFill>
      <Tilt x={[14, 6]} y={[10, -6]}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 470 }}>
        <div
          style={{
            width: 940,
            borderRadius: 52,
            background: "rgba(247,249,248,.96)",
            boxShadow: "0 40px 90px -30px rgba(0,0,0,.6)",
            padding: "34px 40px 30px",
            transform: `translateY(${(1 - drop) * -360}px)`,
            opacity: Math.min(1, drop * 2),
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 32, color: C.muted }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: C.ink, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 32 }}>
              A
            </div>
            <span style={{ fontWeight: 600, color: C.deep }}>Agenda24/7</span>
            <span style={{ marginLeft: "auto" }}>ahora</span>
          </div>
          <div style={{ fontSize: 50, fontWeight: 700, color: C.deep, marginTop: 22, letterSpacing: -1 }}>Nueva cita reservada</div>
          <div style={{ marginTop: 18 }}>
            {rows.map(([k, v], i) => {
              const s = prog(frame, 12 + i * 7, 20 + i * 7);
              return (
                <div
                  key={k}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    padding: "14px 0",
                    borderTop: i ? `2px solid ${C.surface}` : "none",
                    opacity: s,
                    transform: `translateX(${(1 - s) * 30}px)`,
                    fontSize: 40,
                  }}
                >
                  <span style={{ color: C.muted }}>{k}</span>
                  <span style={{ color: C.deep, fontWeight: 600 }}>{v}</span>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
      </Tilt>
    </Scene>
  );
};

/* 16 · De día, de noche o en domingo */
const answered = [
  { t: "Martes 11:20", tag: "Día" },
  { t: "Martes 14:35", tag: "Mediodía" },
  { t: "Martes 22:47", tag: "Noche" },
  { t: "Domingo 20:50", tag: "Domingo" },
];

const lerpColor = (a: string, b: string, t: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

export const S16: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, 70], [0, 1], clamp);
  const skyTop = t < 0.5 ? lerpColor("#7cc4f0", "#f39a6b", t * 2) : lerpColor("#f39a6b", "#0b1d3a", (t - 0.5) * 2);
  const skyBot = t < 0.5 ? lerpColor("#d8f0fb", "#ffd7a1", t * 2) : lerpColor("#ffd7a1", "#16325c", (t - 0.5) * 2);
  const sunY = interpolate(t, [0, 0.62], [120, 470], clamp);
  const moon = interpolate(t, [0.6, 0.85], [0, 1], clamp);
  return (
    <Scene bg={lightBg}>
      <Tilt x={[10, 4]} y={[-10, 8]}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 140 }}>
        <div style={{ position: "relative", width: 900, height: 520, borderRadius: 48, overflow: "hidden", background: `linear-gradient(180deg, ${skyTop}, ${skyBot})`, boxShadow: "0 40px 90px -40px rgba(6,40,46,.45)" }}>
          <div style={{ position: "absolute", left: 600, top: sunY, width: 130, height: 130, borderRadius: "50%", background: "#ffe08a", boxShadow: "0 0 80px 20px rgba(255,214,120,.6)", opacity: 1 - moon }} />
          <div style={{ position: "absolute", left: 200, top: 110, width: 100, height: 100, borderRadius: "50%", background: "#f1f4ff", boxShadow: "0 0 60px 10px rgba(220,230,255,.5)", opacity: moon }} />
          {Array.from({ length: 18 }).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: (i * 137) % 880, top: 30 + ((i * 71) % 260), width: 6, height: 6, borderRadius: 3, background: "#fff", opacity: moon * (0.5 + 0.5 * Math.sin(frame * 0.3 + i)) }} />
          ))}
          {/* window frame */}
          <div style={{ position: "absolute", inset: 0, border: "18px solid #f4f7f6", borderRadius: 48 }} />
          <div style={{ position: "absolute", left: 441, top: 0, bottom: 0, width: 18, background: "#f4f7f6" }} />
        </div>
        <div style={{ width: 900, marginTop: 40, display: "grid", gap: 16 }}>
          {answered.map((a, i) => {
            const s = prog(frame, 4 + i * 15, 14 + i * 15);
            return (
              <div
                key={a.t}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  background: C.white,
                  border: `2px solid ${C.line}`,
                  borderRadius: 30,
                  padding: "20px 30px",
                  fontSize: 38,
                  opacity: s,
                  transform: `translateY(${(1 - s) * 20}px)`,
                }}
              >
                <span style={{ width: 52, height: 52, borderRadius: "50%", background: C.green, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 700 }}>✓</span>
                <span style={{ color: C.deep, fontWeight: 600 }}>{a.t}</span>
                <span style={{ marginLeft: "auto", color: C.muted }}>Contestada</span>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      </Tilt>
    </Scene>
  );
};

/* 17 · Ninguna llamada sin contestar */
export const S17: React.FC = () => {
  const frame = useCurrentFrame();
  const len = useShotLen();
  const z = interpolate(frame, [0, len], [5.2, 4.5], clamp);
  const zero = usePop(14);
  return (
    <Scene bg={nightBg}>
      <Rings x={540} y={990} color={C.glow} size={720} speed={45} />
      <Stage3D cam={[0, 0.1, z]} night>
        <Phone position={[0, -0.14, 0]} rotation={[-0.25, 0.3, 0.05]} scale={0.88} on={1} wave={0.9} screen="#0e4a50" />
      </Stage3D>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 150, color: C.white }}>
        <div style={{ opacity: zero, transform: `scale(${0.9 + 0.1 * zero})`, textAlign: "center" }}>
          <div style={{ fontSize: 220, fontWeight: 700, lineHeight: 1, color: C.glow, letterSpacing: -8 }}>0</div>
          <div style={{ fontSize: 46, fontWeight: 500, marginTop: 6, color: C.glowSoft }}>llamadas sin contestar</div>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

/* 18 · Logo */
export const S18: React.FC = () => {
  const frame = useCurrentFrame();
  const k = prog(frame, 0, 26);
  const mark = usePop(22, 12, 180);
  const word = usePop(32);
  const tag = usePop(42);
  const amp = (1 - k) * 70;
  const half = (1 - k) * 420 + 10;
  const pts = Array.from({ length: 81 }).map((_, i) => {
    const u = i / 80;
    const x = 540 - half + u * half * 2;
    const y = 700 + Math.sin(u * 18 + frame * 0.6) * amp * Math.sin(u * Math.PI);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <Scene bg={lightBg}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 1 - mark }}>
        <polyline points={pts.join(" ")} fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
      </svg>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 590 }}>
        <div
          style={{
            width: 220,
            height: 220,
            borderRadius: 56,
            background: C.ink,
            color: C.bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 140,
            fontWeight: 600,
            transform: `scale(${mark})`,
            boxShadow: "0 40px 80px -30px rgba(6,82,92,.6)",
          }}
        >
          A
        </div>
        <div style={{ marginTop: 50, fontSize: 132, fontWeight: 600, color: C.ink, letterSpacing: -4, opacity: word, transform: `translateY(${(1 - word) * 30}px)` }}>
          Agenda24/7
        </div>
        <div style={{ marginTop: 10, fontSize: 44, color: C.muted, opacity: tag }}>Recepcionista con IA para clínicas dentales</div>
      </AbsoluteFill>
    </Scene>
  );
};

/* 19–20 · CTA */
const CTA: React.FC<{ tap?: boolean }> = ({ tap }) => {
  const frame = useCurrentFrame();
  const head = usePop(tap ? -30 : 0);
  const btn = usePop(tap ? -30 : 8, 11, 170);
  const press = tap ? interpolate(frame, [26, 32, 40], [1, 0.92, 1], clamp) : 1;
  const breathe = 1 + 0.025 * Math.sin(frame * 0.2);
  const ripple = tap ? prog(frame, 30, 60) : 0;
  const handIn = tap ? interpolate(frame, [0, 26], [520, 0], { ...clamp, easing: ease }) : 600;
  const handPress = tap ? interpolate(frame, [26, 31, 40], [0, 14, 0], clamp) + interpolate(frame, [56, 74], [0, 700], { ...clamp, easing: ease }) : 0;
  const waPop = usePop(48);
  const wa = tap ? waPop : 0;
  const BTN_Y = 760;
  return (
    <Scene bg={lightBg}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 240 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 48, fontWeight: 600, color: C.ink, opacity: head }}>
          <span style={{ width: 70, height: 70, borderRadius: 20, background: C.ink, color: C.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 42 }}>A</span>
          Agenda24/7
        </div>
        <div style={{ marginTop: 70, fontSize: 104, fontWeight: 700, color: C.deep, letterSpacing: -3.5, lineHeight: 1.02, textAlign: "center", opacity: head, transform: `translateY(${(1 - head) * 30}px)` }}>
          Pruébalo
          <br />
          tú mismo
        </div>
      </AbsoluteFill>
      {ripple > 0 && (
        <div
          style={{
            position: "absolute",
            left: 540 - (200 + ripple * 900) / 2,
            top: BTN_Y + 70 - (200 + ripple * 900) / 2,
            width: 200 + ripple * 900,
            height: 200 + ripple * 900,
            borderRadius: "50%",
            background: C.glow,
            opacity: (1 - ripple) * 0.35,
          }}
        />
      )}
      <AbsoluteFill style={{ alignItems: "center", paddingTop: BTN_Y }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
            padding: "40px 70px",
            borderRadius: 34,
            background: C.ink,
            color: C.bg,
            fontSize: 64,
            fontWeight: 600,
            letterSpacing: -1,
            transform: `scale(${btn * press * breathe})`,
            boxShadow: "0 40px 70px -30px rgba(6,82,92,.7)",
          }}
        >
          Habla con Ximena
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke={C.bg} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </div>
        <div style={{ marginTop: 34, fontSize: 40, color: C.muted, opacity: btn }}>Gratis · desde tu navegador</div>
        {tap && (
          <div style={{ marginTop: 40, maxWidth: 820, textAlign: "center", fontSize: 34, color: C.muted, lineHeight: 1.35, opacity: wa }}>
            ¿Te ha gustado? La configuramos con los datos de tu clínica por WhatsApp.
          </div>
        )}
      </AbsoluteFill>
      {tap && (
        <svg
          width="200"
          height="240"
          viewBox="0 0 24 28"
          style={{ position: "absolute", left: 722, top: BTN_Y + 40 + handIn + handPress, filter: "drop-shadow(0 20px 20px rgba(6,40,46,.3))" }}
        >
          <path
            d="M9 3.5a1.8 1.8 0 0 1 3.6 0V11l5.2.9a2.4 2.4 0 0 1 2 2.6l-.6 5.6a5 5 0 0 1-5 4.4h-3.3a5 5 0 0 1-4-2l-3.5-4.7a1.7 1.7 0 0 1 2.6-2.2L9 18V3.5z"
            fill="#ffffff"
            stroke={C.deep}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </Scene>
  );
};

export const S19: React.FC = () => <CTA />;
export const S20: React.FC = () => <CTA tap />;

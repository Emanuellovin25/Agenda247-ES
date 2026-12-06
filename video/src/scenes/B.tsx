import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { BG, C } from "../theme";
import { Chip, Scene, Tilt, clamp, ease, prog, usePop, useShotLen } from "../components/common";
import { Stage3D, useRoundedBox } from "../components/three";

const lightBg = BG.light;

/* ---------- Tooth ---------- */
const Tooth: React.FC<{ rot: number }> = ({ rot }) => {
  const crown = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    // profile of the crown (x = radius, y = height)
    const prof: [number, number][] = [
      [0.0, 0.62], [0.28, 0.6], [0.46, 0.5], [0.54, 0.3], [0.55, 0.05], [0.5, -0.14], [0.42, -0.24], [0.0, -0.26],
    ];
    prof.forEach(([x, y]) => pts.push(new THREE.Vector2(x, y)));
    const curve = new THREE.SplineCurve(pts);
    return new THREE.LatheGeometry(curve.getPoints(40), 64);
  }, []);
  // glossy enamel: a faint glow from within, the studio in its clear coat, a pearl sheen at the edges
  const mat = (
    <meshPhysicalMaterial color="#e6e0d2" roughness={0.18} clearcoat={1} clearcoatRoughness={0.04}
      iridescence={0.25} iridescenceIOR={1.3} sheen={0.5} sheenColor="#7fd6c6" envMapIntensity={0.9} />
  );
  return (
    <group rotation={[0.25, rot, 0.08]}>
      <mesh geometry={crown} scale={[1, 1, 0.92]}>{mat}</mesh>
      {/* cusps */}
      {[[-0.18, 0.47, 0.15], [0.18, 0.47, 0.15], [-0.18, 0.47, -0.15], [0.18, 0.47, -0.15]].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <sphereGeometry args={[0.17, 32, 32]} />
          {mat}
        </mesh>
      ))}
      {/* roots */}
      {[-0.22, 0.22].map((x, i) => (
        <mesh key={i} position={[x * 1.1, -0.6, 0]} rotation={[Math.PI, 0, x > 0 ? 0.14 : -0.14]}>
          <coneGeometry args={[0.19, 0.75, 32]} />
          {mat}
        </mesh>
      ))}
    </group>
  );
};

const Icon: React.FC<{ kind: "q" | "price" | "clock" | "check"; color: string; size?: number }> = ({ kind, color, size = 84 }) => {
  const p = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (kind === "q")
    return (
      <svg {...p}>
        <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" />
        <path d="M12 17h.01" />
      </svg>
    );
  if (kind === "price")
    return (
      <svg {...p}>
        <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" />
        <path d="M7.5 7.5h.01" />
      </svg>
    );
  if (kind === "clock")
    return (
      <svg {...p}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    );
  return (
    <svg {...p} strokeWidth={3}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
};

const badges: { kind: "q" | "price" | "clock"; label: string }[] = [
  { kind: "q", label: "Dudas" },
  { kind: "price", label: "Precios" },
  { kind: "clock", label: "Horarios" },
];

const ToothOrbit: React.FC<{ settle: boolean }> = ({ settle }) => {
  const frame = useCurrentFrame();
  const cx = 540;
  const cy = 760;
  // orbit angle; in the second shot the badges glide to fixed slots and turn into checks
  const base = settle ? 1.1 + prog(frame, 0, 18) * 0.0 : frame * 0.055;
  const els = badges.map((b, i) => {
        let a = base + (i * Math.PI * 2) / 3;
        let x = cx + Math.cos(a) * 380;
        let y = cy + Math.sin(a) * 120 - 20;
        let depth = (Math.sin(a) + 1) / 2; // 0 back, 1 front
        if (settle) {
          const tx = [200, 540, 880][i];
          const ty = 1110;
          const k = prog(frame, 0, 16);
          const a0 = 2.97 + (i * Math.PI * 2) / 3;
          const x0 = cx + Math.cos(a0) * 380;
          const y0 = cy + Math.sin(a0) * 120 - 20;
          x = x0 + (tx - x0) * k;
          y = y0 + (ty - y0) * k;
          depth = 1;
          a = 0;
        }
        const flip = settle ? prog(frame, 18 + i * 10, 26 + i * 10) : 0;
        const checked = flip > 0.5;
        const s = 0.72 + depth * 0.38;
        const d = 190;
        return { back: depth <= 0.5, el: (
          <div
            key={b.kind}
            style={{
              position: "absolute",
              left: x - d / 2,
              top: y - d / 2,
              width: d,
              textAlign: "center",
              transform: `scale(${s})`,
              zIndex: depth > 0.5 ? 3 : 0,
              opacity: 0.55 + depth * 0.45,
            }}
          >
            <div
              style={{
                width: d,
                height: d,
                borderRadius: "50%",
                background: checked ? C.green : C.white,
                border: `2px solid ${checked ? C.green : C.line}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 26px 50px -24px rgba(6,40,46,.45)",
                transform: `rotateY(${Math.sin(flip * Math.PI) * 80}deg)`,
              }}
            >
              <Icon kind={checked ? "check" : b.kind} color={checked ? C.white : C.ink} size={checked ? 96 : 88} />
            </div>
            <div style={{ fontSize: 40, fontWeight: 600, color: C.ink, marginTop: 14 }}>{b.label}</div>
          </div>
        ) };
      });
  // the badges behind the tooth are drawn before it, so it hides them as they pass
  return (
    <>
      {els.filter((e) => e.back).map((e) => e.el)}
      <AbsoluteFill style={{ background: "radial-gradient(22% 4% at 50% 66%, rgba(6,40,46,.22), rgba(6,40,46,0) 100%)", filter: "blur(6px)" }} />
      <Stage3D cam={[0, 0, 4.4]}>
        <group position={[0, 0.33, 0]} scale={0.6}>
          <Tooth rot={frame * 0.025 + (settle ? 2.25 : 0)} />
        </group>
      </Stage3D>
      {els.filter((e) => !e.back).map((e) => e.el)}
    </>
  );
};

/* 7 · Resuelve dudas, precios y horarios */
export const S07: React.FC = () => (
  <Scene bg={lightBg}>
    <ToothOrbit settle={false} />
  </Scene>
);

/* 8 · Solo con tu información */
export const S08: React.FC = () => {
  const card = usePop(30);
  return (
    <Scene bg={lightBg}>
      <ToothOrbit settle />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 170 }}>
        <div style={{ opacity: card, transform: `translateY(${(1 - card) * -30}px)` }}>
          <Chip>
            Con la información de tu clínica
          </Chip>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

/* ---------- 9 · Funnel ---------- */
type Ball = { color: string; lane: number; start: number; x0: number; red?: boolean };
const balls: Ball[] = [
  { color: "#ffffff", lane: 0, start: 0, x0: -0.6 },
  { color: C.glow, lane: 1, start: 6, x0: 0.5 },
  { color: "#ffffff", lane: 0, start: 12, x0: 0.15 },
  { color: C.glow, lane: 1, start: 18, x0: -0.4 },
  { color: C.red, lane: 2, start: 26, x0: 0.6, red: true },
  { color: "#ffffff", lane: 0, start: 34, x0: -0.2 },
  { color: C.glow, lane: 1, start: 42, x0: 0.3 },
];
const laneX = [-1.0, 0, 1.0];

const ballPos = (b: Ball, f: number): [number, number, number] | null => {
  const t = f - b.start;
  if (t < 0) return null;
  const fall = 16;
  const run = b.red ? 10 : 22;
  if (t < fall) {
    const k = t / fall;
    const kk = k * k;
    // spiral down into the neck
    const ang = k * Math.PI * 2;
    const r = (1 - kk) * Math.abs(b.x0) * 1.1;
    return [Math.cos(ang) * r * Math.sign(b.x0 || 1), 1.55 - kk * 1.75, Math.sin(ang) * r * 0.5];
  }
  const k = Math.min(1, (t - fall) / run);
  const e = 1 - Math.pow(1 - k, 2);
  return [laneX[b.lane] * e, -0.2 - e * 1.05, 0];
};

const Funnel: React.FC = () => {
  const frame = useCurrentFrame();
  const track = useRoundedBox(0.22, 0.9, 0.1, 0.04, 0.01);
  return (
    <group position={[0, 0.45, 0]} scale={0.55}>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[1.05, 0.14, 1.1, 64, 1, true]} />
        <meshPhysicalMaterial color="#cfe9e4" transparent opacity={0.34} roughness={0.03} side={THREE.DoubleSide} clearcoat={1} clearcoatRoughness={0.02} envMapIntensity={2.4} iridescence={0.35} />
      </mesh>
      <mesh position={[0, 1.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.05, 0.02, 16, 96]} />
        <meshPhysicalMaterial color="#ffffff" roughness={0.2} clearcoat={1} />
      </mesh>
      {laneX.map((x, i) => (
        <mesh key={i} geometry={track} position={[x, -1.45, -0.08]} rotation={[-0.15, 0, 0]}>
          <meshStandardMaterial color={i === 2 ? "#ffd9da" : "#e3eeeb"} emissive={i === 2 ? C.red : "#000000"} emissiveIntensity={i === 2 ? 0.25 : 0} />
        </mesh>
      ))}
      {balls.map((b, i) => {
        const p = ballPos(b, frame);
        if (!p) return null;
        return (
          <mesh key={i} position={p}>
            <sphereGeometry args={[0.13, 32, 32]} />
            <meshPhysicalMaterial color={b.color} roughness={0.15} clearcoat={1} emissive={b.red ? C.red : "#000"} emissiveIntensity={b.red ? 0.35 : 0} />
          </mesh>
        );
      })}
    </group>
  );
};

export const S09: React.FC = () => {
  const frame = useCurrentFrame();
  const urgent = prog(frame, 40, 50);
  return (
    <Scene bg={lightBg}>
      <Stage3D cam={[0, 0.25, 6.2]} lookAt={[0, 0.05, 0]}>
        <Funnel />
      </Stage3D>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 150 }}>
        <Chip>¿Cuál es el motivo de su llamada?</Chip>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 1240, left: 0, right: 0, display: "flex", justifyContent: "space-between", padding: "0 145px" }}>
        {["Limpieza", "Valoración", "Urgencia"].map((l, i) => (
          <div
            key={l}
            style={{
              width: 250,
              textAlign: "center",
              fontSize: 36,
              fontWeight: 600,
              color: i === 2 ? C.red : C.ink,
              transform: i === 2 ? `scale(${1 + urgent * 0.15})` : undefined,
            }}
          >
            {l}
            {i === 2 && (
              <div style={{ fontSize: 28, fontWeight: 600, marginTop: 6, opacity: urgent, color: C.white, background: C.red, borderRadius: 999, padding: "4px 14px", display: "inline-block" }}>
                Prioridad
              </div>
            )}
          </div>
        ))}
      </div>
    </Scene>
  );
};

/* 10 · ¿Solo preguntaba precios? */
export const S10: React.FC = () => {
  const frame = useCurrentFrame();
  const swing = Math.sin(frame * 0.16) * 16 * (0.75 + 0.25 * Math.sin(frame * 0.05));
  const bubble = usePop(4);
  return (
    <Scene bg={lightBg}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 200 }}>
        <div
          style={{
            opacity: bubble,
            transform: `translateY(${(1 - bubble) * 30}px)`,
            background: C.deep,
            color: "#f4f8f7",
            fontSize: 50,
            fontWeight: 500,
            padding: "30px 44px",
            borderRadius: 44,
            borderBottomRightRadius: 12,
            maxWidth: 820,
            lineHeight: 1.25,
          }}
        >
          ¿Cuánto vale una limpieza?
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 540, top: 520, transformOrigin: "0 0", transform: `rotate(${swing}deg)` }}>
        <div style={{ position: "absolute", left: -2, top: 0, width: 4, height: 150, background: C.muted, opacity: 0.6 }} />
        <svg width="420" height="560" viewBox="0 0 420 560" style={{ position: "absolute", left: -210, top: 140, filter: "drop-shadow(0 40px 40px rgba(6,40,46,.28))" }}>
          <defs>
            <linearGradient id="tag" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#0b6b76" />
              <stop offset="1" stopColor={C.ink} />
            </linearGradient>
          </defs>
          <path d="M150 10 H270 L390 130 V530 Q390 550 370 550 H50 Q30 550 30 530 V130 Z" fill="url(#tag)" />
          <circle cx="210" cy="90" r="26" fill={C.bg} />
          <text x="210" y="360" textAnchor="middle" fontSize="128" fontWeight="700" fill="#ffffff" fontFamily="inherit" letterSpacing="-4">
            60 €
          </text>
          <text x="210" y="440" textAnchor="middle" fontSize="40" fontWeight="500" fill={C.glowSoft} fontFamily="inherit">
            Limpieza
          </text>
        </svg>
      </div>
    </Scene>
  );
};

/* 11 · Le propone un horario */
const Bubble: React.FC<{ who: "pt" | "x"; delay: number; children: React.ReactNode }> = ({ who, delay, children }) => {
  const s = usePop(delay);
  const pt = who === "pt";
  return (
    <div
      style={{
        alignSelf: pt ? "flex-end" : "flex-start",
        maxWidth: "84%",
        opacity: s,
        transform: `translateY(${(1 - s) * 30}px) scale(${0.96 + 0.04 * s})`,
        transformOrigin: pt ? "100% 100%" : "0 100%",
        background: pt ? C.deep : "#eef3f2",
        color: pt ? "#f4f8f7" : "#10373c",
        fontSize: 44,
        lineHeight: 1.3,
        padding: "26px 34px",
        borderRadius: 40,
        borderBottomRightRadius: pt ? 12 : 40,
        borderBottomLeftRadius: pt ? 40 : 12,
      }}
    >
      {children}
    </div>
  );
};

export const S11: React.FC = () => {
  const frame = useCurrentFrame();
  const chip = usePop(62);
  return (
    <Scene bg={lightBg}>
      <Tilt x={[10, 4]} y={[-12, 6]}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 150 }}>
        <div
          style={{
            width: 900,
            background: C.white,
            borderRadius: 56,
            border: `2px solid ${C.line}`,
            boxShadow: "0 50px 100px -50px rgba(6,40,46,.45)",
            overflow: "hidden",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "30px 40px", borderBottom: `2px solid ${C.surface}`, fontSize: 38, color: C.muted }}>
            <span style={{ width: 18, height: 18, borderRadius: "50%", background: C.green }} />
            <b style={{ color: C.deep, fontWeight: 600 }}>Ximena</b> · En llamada
            <span style={{ marginLeft: "auto", fontVariantNumeric: "tabular-nums" }}>01:{(12 + Math.floor(frame / 30)).toString()}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 22, padding: "36px 36px 44px" }}>
            <Bubble who="pt" delay={0}>Vale, gracias. Era solo para saberlo.</Bubble>
            <Bubble who="x" delay={12}>
              De nada. Tengo hueco el <b>martes a las 10:00</b>. ¿Se lo reservo?
            </Bubble>
            <Bubble who="pt" delay={44}>¡Sí, por favor!</Bubble>
          </div>
        </div>
        <div style={{ marginTop: 36, opacity: chip, transform: `scale(${0.9 + 0.1 * chip})` }}>
          <Chip style={{ background: C.green, color: C.white, border: "none" }}>✓ Cita reservada</Chip>
        </div>
      </AbsoluteFill>
      </Tilt>
    </Scene>
  );
};

/* ---------- 12 · Calendar grid ---------- */
const COLS = 5;
const ROWS = 6;
const booked = new Set(["0-1", "1-3", "2-0", "3-2", "4-4", "0-4", "2-5", "4-1", "3-5", "1-0"]);
const target = "1-2";

const CalendarGrid: React.FC = () => {
  const frame = useCurrentFrame();
  const tile = useRoundedBox(0.42, 0.3, 0.06, 0.06, 0.012);
  const glow = 0.5 + 0.5 * Math.sin(frame * 0.3);
  const lit = prog(frame, 22, 36);
  return (
    <group rotation={[-0.95, 0, 0]} position={[0, -0.2, 0]}>
      {Array.from({ length: COLS * ROWS }).map((_, k) => {
        const c = k % COLS;
        const r = Math.floor(k / COLS);
        const id = `${c}-${r}`;
        const isT = id === target;
        const isB = booked.has(id);
        const appear = prog(frame, (c + r) * 1.2, (c + r) * 1.2 + 10);
        const color = isT ? new THREE.Color("#ffffff").lerp(new THREE.Color(C.glow), lit) : isB ? new THREE.Color("#cfe3df") : new THREE.Color("#ffffff");
        return (
          <mesh key={id} geometry={tile} position={[(c - (COLS - 1) / 2) * 0.5, ((ROWS - 1) / 2 - r) * 0.38, (isT ? lit * 0.08 : 0) - (1 - appear) * 0.6]} scale={appear}>
            <meshPhysicalMaterial color={color} roughness={0.25} clearcoat={1} emissive={isT ? C.glow : "#000"} emissiveIntensity={isT ? lit * (0.25 + 0.35 * glow) : 0} />
          </mesh>
        );
      })}
    </group>
  );
};

export const S12: React.FC = () => {
  const frame = useCurrentFrame();
  const len = useShotLen();
  const x = interpolate(frame, [0, len], [-0.9, 0.5], clamp);
  return (
    <Scene bg={lightBg}>
      <Stage3D cam={[x * 0.8, 1.7, 4.6]} lookAt={[0, -0.15, 0]} fov={40}>
        <CalendarGrid />
      </Stage3D>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 170 }}>
        <Chip>
          <Img src={staticFile("google-calendar.svg")} style={{ width: 52, height: 56 }} /> Tu Google Calendar
        </Chip>
      </AbsoluteFill>
    </Scene>
  );
};

/* 13 · Aparta la cita */
const days = ["Lun", "Mar", "Mié", "Jue", "Vie"];
const hours = ["9:00", "10:00", "11:00", "12:00", "13:00"];
const existing: Record<string, string> = { "0-1": "Resina", "2-0": "Ortodoncia", "3-2": "Limpieza", "4-3": "Valoración", "1-4": "Implante", "0-3": "Limpieza" };

export const S13: React.FC = () => {
  const frame = useCurrentFrame();
  const fly = prog(frame, 6, 30);
  const land = usePop(30, 10, 200);
  const toast = usePop(46);
  const colW = 160;
  const rowH = 140;
  const left = 150;
  const top = 200;
  const tx = left + colW * 1 + 6;
  const ty = top + rowH * 1 + 6;
  const sx = 640;
  const sy = 1300;
  const cx = sx + (tx - sx) * fly;
  const cy = sy + (ty - sy) * fly - Math.sin(fly * Math.PI) * 160;
  return (
    <Scene bg={lightBg}>
      <Tilt x={[16, 9]} y={[8, -6]}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 170 }}>
        <div style={{ position: "relative", width: 980, height: 900, background: C.white, borderRadius: 48, border: `2px solid ${C.line}`, boxShadow: "0 50px 100px -50px rgba(6,40,46,.4)" }}>
          <div style={{ position: "absolute", left: 40, top: 40, display: "flex", alignItems: "center", gap: 16, fontSize: 40, fontWeight: 600, color: C.deep }}>
            <Img src={staticFile("google-calendar.svg")} style={{ width: 46, height: 50 }} /> Semana
          </div>
          {days.map((d, i) => (
            <div key={d} style={{ position: "absolute", left: left - 30 + colW * i, top: top - 70, width: colW, textAlign: "center", fontSize: 32, fontWeight: 600, color: i === 1 ? C.ink : C.muted }}>
              {d}
            </div>
          ))}
          {hours.map((h, r) => (
            <div key={h} style={{ position: "absolute", left: 20, top: top - 30 + rowH * r + rowH / 2 - 12, width: 100, textAlign: "right", fontSize: 26, color: C.muted }}>
              {h}
            </div>
          ))}
          {hours.map((_, r) =>
            days.map((__, c) => {
              const key = `${c}-${r}`;
              const ev = existing[key];
              const isT = c === 1 && r === 1;
              return (
                <div
                  key={key}
                  style={{
                    position: "absolute",
                    left: left - 30 + colW * c + 6,
                    top: top - 30 + rowH * r + 6,
                    width: colW - 12,
                    height: rowH - 12,
                    borderRadius: 20,
                    background: ev ? "#dcebe8" : isT ? `rgba(60,200,180,${0.12 + 0.12 * Math.sin(frame * 0.4)})` : C.bg,
                    border: isT ? `3px dashed ${C.glow}` : "none",
                    fontSize: 24,
                    fontWeight: 600,
                    color: C.ink,
                    padding: 14,
                  }}
                >
                  {ev}
                </div>
              );
            }),
          )}
        </div>
      </AbsoluteFill>
      {/* flying event card */}
      <div
        style={{
          position: "absolute",
          left: cx - 30 + 70,
          top: cy - 30 + 170,
          width: colW - 12 + (1 - fly) * 160,
          height: rowH - 12 + (1 - fly) * 40,
          borderRadius: 20,
          background: C.ink,
          color: C.white,
          padding: "14px 16px",
          fontSize: 24 + (1 - fly) * 10,
          lineHeight: 1.2,
          fontWeight: 600,
          boxShadow: `0 ${20 + (1 - fly) * 30}px 50px -20px rgba(6,40,46,.6)`,
          transform: `scale(${fly < 1 ? 1 : 0.94 + 0.06 * land}) rotate(${(1 - fly) * -6}deg)`,
        }}
      >
        Limpieza
        <div style={{ fontWeight: 400, opacity: 0.85 }}>M. Ruiz</div>
      </div>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1105 }}>
        <div style={{ opacity: toast, transform: `translateY(${(1 - toast) * 20}px)` }}>
          <Chip style={{ background: C.green, color: C.white, border: "none" }}>✓ Cita creada · Martes 10:00</Chip>
        </div>
      </AbsoluteFill>
      </Tilt>
    </Scene>
  );
};

import React, { useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../theme";

/** Full-frame 3D canvas with studio lights. Transparent, so CSS backgrounds show through. */
export const Stage3D: React.FC<{
  children: React.ReactNode;
  cam?: [number, number, number];
  fov?: number;
  lookAt?: [number, number, number];
  night?: boolean;
  drift?: number;
}> = ({ children, cam = [0, 0, 5], fov = 35, lookAt = [0, 0, 0], night, drift = 1 }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ position: cam, fov }}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
    >
      <CameraRig cam={cam} lookAt={lookAt} drift={drift} />
      <Studio night={night} />
      {/* key, a cool fill, and a teal rim from behind that draws the edges */}
      <ambientLight intensity={night ? 0.12 : 0.35} />
      <directionalLight position={[3, 5, 6]} intensity={night ? 0.9 : 1.7} color="#fff6ec" />
      <directionalLight position={[-4, 2, 3]} intensity={night ? 0.25 : 0.5} color="#e6f4ff" />
      <directionalLight position={[0, 2.5, -5]} intensity={night ? 3.2 : 2.2} color={C.glow} />
      <pointLight position={[-2.5, -1, 2]} intensity={night ? 7 : 3.5} color={C.glow} distance={10} />
      {children}
    </ThreeCanvas>
  );
};

/** A studio's reflections for every glossy material (a lit room, prefiltered once per canvas). */
const Studio: React.FC<{ night?: boolean }> = ({ night }) => {
  const gl = useThree((st) => st.gl);
  const scene = useThree((st) => st.scene);
  useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  }, [gl, scene]);
  scene.environmentIntensity = night ? 0.45 : 0.9;
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = night ? 1.05 : 1.0;
  return null;
};

/** Sets the camera every frame (no easing toward a target, which jitters in renders),
    plus a slow hand-held drift so no 3D shot ever stands still. */
const CameraRig: React.FC<{ cam: [number, number, number]; lookAt: [number, number, number]; drift: number }> = ({ cam, lookAt, drift }) => {
  const camera = useThree((st) => st.camera);
  const frame = useCurrentFrame();
  const dx = Math.sin(frame * 0.021) * 0.16 * drift;
  const dy = Math.cos(frame * 0.017) * 0.07 * drift;
  const push = 1 - Math.min(frame, 150) * 0.0007 * drift;
  camera.position.set(cam[0] + dx, cam[1] + dy, cam[2] * push);
  camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  return null;
};

const roundedRect = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
};

export const useRoundedBox = (w: number, h: number, r: number, depth: number, bevel = 0.02) =>
  useMemo(() => {
    const g = new THREE.ExtrudeGeometry(roundedRect(w - bevel * 2, h - bevel * 2, Math.max(0.001, r - bevel)), {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 6,
      curveSegments: 24,
    });
    g.translate(0, 0, -depth / 2);
    return g;
  }, [w, h, r, depth, bevel]);

export const useRoundedPlane = (w: number, h: number, r: number) =>
  useMemo(() => new THREE.ShapeGeometry(roundedRect(w, h, r), 24), [w, h, r]);

/**
 * White smartphone. `wave` 0..1 animates voice bars on the screen,
 * `on` 0..1 lights the screen, `buzz` makes it vibrate.
 */
export const Phone: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  on?: number;
  wave?: number;
  buzz?: boolean;
  screen?: string;
  incoming?: boolean;
  notif?: number;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, on = 1, wave = 0, buzz = false, screen, incoming = false, notif = 0 }) => {
  const frame = useCurrentFrame();
  const body = useRoundedBox(0.78, 1.6, 0.14, 0.07, 0.025);
  const glass = useRoundedPlane(0.7, 1.52, 0.11);
  const card = useRoundedPlane(0.62, 0.3, 0.05);
  // a buzz in bursts: a smooth swell in and out (no hard on/off) at a rate the 30 fps can show
  const burst = buzz ? Math.max(0, Math.sin((frame % 24) / 24 * Math.PI * 2)) ** 1.5 : 0;
  const jitter = Math.sin(frame * 1.9) * 0.012 * burst;
  const bars = 21;
  const screenColor = new THREE.Color(C.night).lerp(new THREE.Color(screen ?? "#0b3a40"), on);
  return (
    <group position={[position[0] + jitter, position[1], position[2]]} rotation={[rotation[0], rotation[1], rotation[2] + jitter * 2]} scale={scale}>
      <mesh geometry={body}>
        <meshPhysicalMaterial color="#f4f6f6" roughness={0.28} metalness={0.05} clearcoat={1} clearcoatRoughness={0.15} />
      </mesh>
      <mesh geometry={glass} position={[0, 0, 0.061]}>
        <meshStandardMaterial color={screenColor} emissive={screenColor} emissiveIntensity={0.6 * on} roughness={0.6} metalness={0} />
      </mesh>
      {/* the glass: a clear coat over the screen that catches the studio's reflections */}
      <mesh geometry={glass} position={[0, 0, 0.0665]}>
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.08} roughness={0.04} metalness={0} clearcoat={1} clearcoatRoughness={0.02} envMapIntensity={2.2} />
      </mesh>
      {/* camera notch */}
      <mesh position={[0, 0.69, 0.063]}>
        <circleGeometry args={[0.018, 24]} />
        <meshBasicMaterial color="#020b0d" />
      </mesh>
      {notif > 0 && (
        <group position={[0, 0.5 + (1 - notif) * 0.2, 0.065]} scale={[1, notif, 1]}>
          <mesh geometry={card}>
            <meshBasicMaterial color="#f7f9f8" transparent opacity={notif} />
          </mesh>
          <mesh position={[-0.22, 0.06, 0.001]}>
            <planeGeometry args={[0.08, 0.08]} />
            <meshBasicMaterial color={C.ink} />
          </mesh>
          {[0.07, 0.0, -0.06].map((y, i) => (
            <mesh key={i} position={[0.05 - (i ? 0.08 : 0), y, 0.001]}>
              <planeGeometry args={[i ? 0.36 : 0.3, 0.025]} />
              <meshBasicMaterial color={i ? "#9fb3b5" : C.deep} />
            </mesh>
          ))}
        </group>
      )}
      {incoming && (
        <group position={[0, 0, 0.064]}>
          <mesh position={[0, 0.36, 0]}>
            <circleGeometry args={[0.12, 48]} />
            <meshBasicMaterial color={C.glowSoft} />
          </mesh>
          <mesh position={[0, 0.4, 0.001]}>
            <circleGeometry args={[0.045, 32]} />
            <meshBasicMaterial color="#0b3a40" />
          </mesh>
          <mesh position={[0, 0.315, 0.001]}>
            <circleGeometry args={[0.07, 32, 0, Math.PI]} />
            <meshBasicMaterial color="#0b3a40" />
          </mesh>
          <mesh position={[-0.2, -0.52, 0]}>
            <circleGeometry args={[0.085, 48]} />
            <meshBasicMaterial color={C.red} />
          </mesh>
          <mesh position={[0.2, -0.52, 0]} scale={1 + 0.12 * Math.abs(Math.sin(frame * 0.3))}>
            <circleGeometry args={[0.085, 48]} />
            <meshBasicMaterial color={C.green} />
          </mesh>
        </group>
      )}
      {wave > 0 && Array.from({ length: bars }).map((_, i) => {
        const x = (i - (bars - 1) / 2) * 0.026;
        const env = Math.cos(((i - (bars - 1) / 2) / bars) * Math.PI) ** 1.5;
        const n = Math.abs(Math.sin(frame * 0.33 + i * 1.7) * Math.sin(frame * 0.19 + i * 0.6));
        const h = 0.02 + wave * env * (0.05 + n * 0.32);
        return (
          <mesh key={i} position={[x, 0, 0.064]}>
            <planeGeometry args={[0.014, h]} />
            <meshBasicMaterial color={C.glow} transparent opacity={0.25 + 0.75 * on} />
          </mesh>
        );
      })}
    </group>
  );
};

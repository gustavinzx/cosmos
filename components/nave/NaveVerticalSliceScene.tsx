"use client";

import {
  Edges,
  Environment,
  Lightformer,
  Outlines,
  Stars,
  useGLTF,
} from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from "react";
import * as THREE from "three";
import { StylizedAstronautScene } from "@/components/nave/StylizedAstronautScene";
import {
  clampCorridorPosition,
  computeDoorTarget,
  CORRIDOR_BOUNDS,
  CUPOLA_BODIES,
  findActiveStation,
  SHIP_DOORS,
  SHIP_STATIONS,
  type CupolaBodyId,
  type NaveStationId,
  type NaveViewMode,
  type ShipDoorId,
  type SolarAlertState,
} from "@/lib/nave/ship-graph";
import {
  createShipToonAtlas,
  createSpacePosterTexture,
  createStationPlaqueTexture,
  createTelemetryScreenTexture,
  disposeShipToonAtlas,
} from "@/lib/nave/ship-materials";
import {
  EARTH_REAL_FRAGMENT_SHADER,
  EARTH_REAL_VERTEX_SHADER,
  PLANET_ATMO_FRAGMENT_SHADER,
  PLANET_ATMO_VERTEX_SHADER,
} from "@/lib/shaders/earthShader";
import {
  SUN_CORONA_FRAGMENT_SHADER,
  SUN_CORONA_VERTEX_SHADER,
  SUN_SURFACE_FRAGMENT_SHADER,
  SUN_SURFACE_VERTEX_SHADER,
} from "@/lib/shaders/sunShader";

export interface NaveInputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  turnLeft: boolean;
  turnRight: boolean;
  sprint: boolean;
  dragYawDelta: number;
  dragPitchDelta: number;
}

export interface AutoWalkCommand {
  targetX: number;
  targetZ: number;
  targetYaw: number;
  stationId: NaveStationId | "cupula";
  instant?: boolean;
  nonce: number;
}

interface NaveVerticalSliceSceneProps {
  viewMode: NaveViewMode;
  selectedBody: CupolaBodyId | null;
  liteMode: boolean;
  effectsReduced: boolean;
  solarAlert: SolarAlertState;
  hasActiveCme: boolean;
  asteroidCount: number;
  flareCount: number;
  quizCelebrationNonce: number;
  inputRef: MutableRefObject<NaveInputState>;
  autoWalkCommand: AutoWalkCommand | null;
  resetCounter: number;
  onProjectMarker: (
    id: CupolaBodyId,
    x: number,
    y: number,
    visible: boolean
  ) => void;
  onStationProximityChange: (stationId: NaveStationId | null) => void;
  onNearFinalDoorChange: (near: boolean) => void;
  onDoorBlocked: (doorLabel: string | null) => void;
  onRequestWarp: () => void;
  onWarpFrame: (progress: number) => void;
  onWarpComplete: () => void;
  onConsumeDrag: () => { yaw: number; pitch: number };
  onSelectBody: (id: CupolaBodyId) => void;
  onFpsSample: (fps: number) => void;
  onWebglError: () => void;
}

const INK_OUTLINE = "#14102B";

function applyPerspectiveFov(cam: THREE.Camera, nextFov: number) {
  const persp = cam as THREE.PerspectiveCamera;
  if (typeof persp.fov === "number" && Math.abs(persp.fov - nextFov) > 0.05) {
    persp.fov = nextFov;
    persp.updateProjectionMatrix();
  }
}

function createRadialRingGeometry(
  innerRadius: number,
  outerRadius: number,
  segments = 96
): THREE.RingGeometry {
  const geom = new THREE.RingGeometry(innerRadius, outerRadius, segments, 1);
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;
  const span = outerRadius - innerRadius;
  const v3 = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    const radius = v3.length();
    const u = Math.min(1, Math.max(0, (radius - innerRadius) / span));
    const angle = (Math.atan2(v3.y, v3.x) + Math.PI) / (Math.PI * 2);
    uv.setXY(i, u, angle);
  }
  uv.needsUpdate = true;
  return geom;
}

function createOrbitLineGeometry(
  radius: number,
  segments = 128
): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    pts.push(
      new THREE.Vector3(Math.cos(theta) * radius, 0, Math.sin(theta) * radius)
    );
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}

function createMoonCartoonTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#EAE6F2";
    ctx.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 48; i++) {
      const x = (i * 59) % 256;
      const y = (i * 37) % 128;
      const r = 3 + (i % 9);
      ctx.fillStyle = i % 3 === 0 ? "#B4B0CA" : "#D5D0E6";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function wrapAngleDelta(current: number, target: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

class GlbSafeBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function NormalizedGlbModel({
  url,
  targetHeight,
  position,
  rotation = [0, 0, 0],
  spinSpeed = 0.28,
  bobAmplitude = 0.03,
  effectsReduced = false,
}: {
  url: string;
  targetHeight: number;
  position: [number, number, number];
  rotation?: [number, number, number];
  spinSpeed?: number;
  bobAmplitude?: number;
  effectsReduced?: boolean;
}) {
  const { scene } = useGLTF(url);
  const groupRef = useRef<THREE.Group>(null);

  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    clone.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = targetHeight / maxDim;

    clone.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        const mats = Array.isArray(node.material)
          ? node.material
          : [node.material];
        mats.forEach((m) => {
          if (m && "envMapIntensity" in m) {
            (m as THREE.MeshStandardMaterial).envMapIntensity = 1.65;
          }
        });
      }
    });

    const bottomOffsetY = -(box.min.y * scale);
    return {
      object: clone,
      scale,
      offset: [-center.x * scale, bottomOffsetY, -center.z * scale] as [
        number,
        number,
        number,
      ],
    };
  }, [scene, targetHeight]);

  useFrame((state, delta) => {
    if (!groupRef.current || effectsReduced) return;
    if (spinSpeed !== 0) {
      groupRef.current.rotation.y += spinSpeed * Math.min(delta, 0.05);
    }
    if (bobAmplitude > 0) {
      groupRef.current.position.y =
        position[1] + Math.sin(state.clock.elapsedTime * 1.9) * bobAmplitude;
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      <primitive
        object={normalized.object}
        scale={normalized.scale}
        position={normalized.offset}
      />
    </group>
  );
}

/**
 * Iluminação de estúdio clara e colorida assada 1x na GPU (frames={1})
 * para valorizar tanto o cel-shading quanto os 12 modelos GLB reais da NASA.
 */
function ShipStudioEnvironment() {
  return (
    <Environment resolution={128} frames={1}>
      <Lightformer
        form="rect"
        intensity={4.0}
        color="#FFF8E8"
        scale={[14, 2, 1]}
        position={[0, 7, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={2.4}
        color="#66C2FF"
        scale={[12, 5, 1]}
        position={[-7, 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
      />
      <Lightformer
        form="rect"
        intensity={2.2}
        color="#FF9A68"
        scale={[10, 5, 1]}
        position={[7, 2, 0]}
        rotation={[0, -Math.PI / 2, 0]}
      />
    </Environment>
  );
}

/**
 * Props charmosos da Ponte estilo desenho (plantinha, xícara flutuante,
 * botões analógicos coloridos, alavanca de dobra, mini-radar giratório e cadeira de piloto).
 */
function BridgeCartoonProps({
  toonGradient,
  effectsReduced,
}: {
  toonGradient: THREE.DataTexture;
  effectsReduced: boolean;
}) {
  const mugRef = useRef<THREE.Group>(null);
  const radarRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (effectsReduced) return;
    const t = state.clock.elapsedTime;
    if (mugRef.current) {
      mugRef.current.position.y = 1.62 + Math.sin(t * 2.2) * 0.05;
      mugRef.current.rotation.z = 0.25 + Math.sin(t * 1.4) * 0.14;
      mugRef.current.rotation.y += 0.008;
    }
    if (radarRef.current) {
      radarRef.current.rotation.y += Math.min(delta, 0.05) * 1.4;
    }
  });

  return (
    <group>
      {/* Plantinha espacial dentro de redoma de vidro sobre o console */}
      <group position={[2.22, 1.12, 1.55]}>
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.11, 0.08, 0.18, 16]} />
          <meshToonMaterial color="#FF6B3D" gradientMap={toonGradient} />
          <Outlines thickness={0.014} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <dodecahedronGeometry args={[0.11, 0]} />
          <meshToonMaterial color="#4ADE80" gradientMap={toonGradient} />
          <Outlines thickness={0.014} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0.07, 0.29, 0.03]}>
          <dodecahedronGeometry args={[0.075, 0]} />
          <meshToonMaterial color="#22C55E" gradientMap={toonGradient} />
          <Outlines thickness={0.012} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <sphereGeometry args={[0.24, 20, 20]} />
          <meshBasicMaterial
            color="#BAE6FD"
            transparent
            opacity={0.18}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Xícara de café flutuando em gravidade zero (livre do monitor do console) */}
      <group
        ref={mugRef}
        position={[2.35, 1.62, 0.92]}
        rotation={[0.15, 0.4, 0.25]}
      >
        <mesh>
          <cylinderGeometry args={[0.075, 0.07, 0.14, 16]} />
          <meshToonMaterial color="#FFB830" gradientMap={toonGradient} />
          <Outlines thickness={0.012} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.04, 0.014, 8, 16, Math.PI]} />
          <meshToonMaterial color="#FFB830" gradientMap={toonGradient} />
        </mesh>
      </group>

      {/* Painel analógico frontal do console: botões coloridos em relevo + alavanca de dobra + mini-radar */}
      <group position={[1.65, 1.13, 1.25]} rotation={[0, -0.52, 0]}>
        {(
          [
            [-0.56, "#FF6B3D"],
            [-0.42, "#FFB830"],
            [-0.28, "#4ADE80"],
            [-0.14, "#38BDF8"],
          ] as const
        ).map(([bx, color]) => (
          <mesh key={bx} position={[bx, 0.025, 0.24]}>
            <cylinderGeometry args={[0.042, 0.048, 0.045, 14]} />
            <meshToonMaterial color={color} gradientMap={toonGradient} />
            <Outlines thickness={0.008} color={INK_OUTLINE} />
          </mesh>
        ))}

        {/* Alavanca de propulsão / dobra (throttle lever estilo Outer Wilds) */}
        <group position={[0.48, 0.02, 0.2]}>
          <mesh>
            <boxGeometry args={[0.16, 0.05, 0.18]} />
            <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
            <Outlines thickness={0.01} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[0, 0.12, -0.02]} rotation={[-0.38, 0, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 0.22, 10]} />
            <meshToonMaterial color="#F7F0DF" gradientMap={toonGradient} />
            <Outlines thickness={0.008} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[0, 0.22, -0.06]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.036, 0.1, 6, 12]} />
            <meshToonMaterial color="#FF6B3D" gradientMap={toonGradient} />
            <Outlines thickness={0.01} color={INK_OUTLINE} />
          </mesh>
        </group>

        {/* Mini-antena de radar giratória */}
        <group ref={radarRef} position={[-0.58, 0.14, -0.18]}>
          <mesh position={[0, -0.08, 0]}>
            <cylinderGeometry args={[0.03, 0.05, 0.14, 12]} />
            <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
            <Outlines thickness={0.008} color={INK_OUTLINE} />
          </mesh>
          <mesh rotation={[0.55, 0, 0]}>
            <cylinderGeometry args={[0.14, 0.04, 0.07, 16]} />
            <meshToonMaterial color="#38BDF8" gradientMap={toonGradient} />
            <Outlines thickness={0.01} color={INK_OUTLINE} />
          </mesh>
        </group>
      </group>

      {/* Cadeira de piloto cartoon ao lado esquerdo-traseiro da Ponte */}
      <group position={[-2.42, 0, 2.38]} rotation={[0, 0.85, 0]}>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.09, 0.26, 0.48, 16]} />
          <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
          <Outlines thickness={0.018} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0, 0.52, 0]}>
          <boxGeometry args={[0.66, 0.14, 0.62]} />
          <meshToonMaterial color="#FF6B3D" gradientMap={toonGradient} />
          <Outlines thickness={0.018} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0, 0.96, -0.25]} rotation={[-0.14, 0, 0]}>
          <boxGeometry args={[0.62, 0.82, 0.14]} />
          <meshToonMaterial color="#F7F0DF" gradientMap={toonGradient} />
          <Outlines thickness={0.018} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0, 1.0, -0.17]} rotation={[-0.14, 0, 0]}>
          <boxGeometry args={[0.46, 0.54, 0.06]} />
          <meshToonMaterial color="#FF6B3D" gradientMap={toonGradient} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Decoração "habitada" do corredor: pôsteres científicos HQ nas paredes,
 * caixas de carga coloridas nos recuos e válvulas redondas nas tubulações.
 */
function CorridorCartoonDecor({
  toonGradient,
  posters,
}: {
  toonGradient: THREE.DataTexture;
  posters: Record<"mars" | "voyager" | "jwst" | "cupula", THREE.CanvasTexture>;
}) {
  const posterPlacements: ReadonlyArray<{
    theme: "mars" | "voyager" | "jwst" | "cupula";
    pos: [number, number, number];
    rotY: number;
  }> = [
    { theme: "voyager", pos: [3.74, 2.08, -7.2], rotY: -Math.PI / 2 },
    { theme: "mars", pos: [-3.74, 2.08, -19.2], rotY: Math.PI / 2 },
    { theme: "jwst", pos: [3.74, 2.08, -36.5], rotY: -Math.PI / 2 },
    { theme: "cupula", pos: [-3.74, 2.08, -66.5], rotY: Math.PI / 2 },
  ];

  const cargoCrates: ReadonlyArray<{
    pos: [number, number, number];
    size: [number, number, number];
    color: string;
    rotY: number;
  }> = [
    {
      pos: [3.12, 0.34, -5.8],
      size: [0.56, 0.52, 0.62],
      color: "#FFB830",
      rotY: 0.12,
    },
    {
      pos: [3.16, 0.82, -5.82],
      size: [0.42, 0.42, 0.44],
      color: "#38BDF8",
      rotY: -0.2,
    },
    {
      pos: [-3.12, 0.34, -22.2],
      size: [0.58, 0.54, 0.56],
      color: "#FF6B3D",
      rotY: -0.15,
    },
    {
      pos: [3.12, 0.34, -44.2],
      size: [0.54, 0.5, 0.58],
      color: "#FFB830",
      rotY: 0.18,
    },
    {
      pos: [-3.12, 0.34, -67.8],
      size: [0.56, 0.52, 0.54],
      color: "#4ADE80",
      rotY: 0.1,
    },
  ];

  const pipeValvesZ = [-4, -18, -34, -52, -68];

  return (
    <group>
      {/* Pôsteres científicos estilo HQ emoldurados */}
      {posterPlacements.map((p) => (
        <group key={p.theme} position={p.pos} rotation={[0, p.rotY, 0]}>
          <mesh>
            <planeGeometry args={[1.08, 1.44]} />
            <meshBasicMaterial map={posters[p.theme]} />
            <Edges threshold={25} color={INK_OUTLINE} />
          </mesh>
        </group>
      ))}

      {/* Caixas de carga espacial coloridas */}
      {cargoCrates.map((c, idx) => (
        <group key={idx} position={c.pos} rotation={[0, c.rotY, 0]}>
          <mesh>
            <boxGeometry args={c.size} />
            <meshToonMaterial color={c.color} gradientMap={toonGradient} />
            <Edges threshold={25} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[0, c.size[1] * 0.5 + 0.02, 0]}>
            <boxGeometry args={[c.size[0] * 0.72, 0.04, c.size[2] * 0.72]} />
            <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
            <Edges threshold={25} color={INK_OUTLINE} />
          </mesh>
        </group>
      ))}

      {/* Válvulas redondas cartoon nas tubulações do teto */}
      {pipeValvesZ.map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh position={[-2.92, 3.36, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.14, 0.028, 8, 16]} />
            <meshToonMaterial color="#FFB830" gradientMap={toonGradient} />
            <Outlines thickness={0.01} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[2.92, 3.36, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.14, 0.028, 8, 16]} />
            <meshToonMaterial color="#4ADE80" gradientMap={toonGradient} />
            <Outlines thickness={0.01} color={INK_OUTLINE} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Cinturão de asteroides cartoon + cometa animado na Cúpula do Sistema Solar.
 */
function CupolaCartoonExtras({
  toonGradient,
  liteMode,
  effectsReduced,
}: {
  toonGradient: THREE.DataTexture;
  liteMode: boolean;
  effectsReduced: boolean;
}) {
  const beltRef = useRef<THREE.InstancedMesh>(null);
  const cometRef = useRef<THREE.Group>(null);
  const asteroidCount = liteMode ? 48 : 96;

  useEffect(() => {
    const mesh = beltRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < asteroidCount; i++) {
      const a = (i / asteroidCount) * Math.PI * 2 + (i % 7) * 0.04;
      const r = 20.4 + ((i * 37) % 100) / 42;
      const y = (((i * 29) % 100) / 100 - 0.5) * 1.1;
      const s = 0.14 + ((i * 19) % 10) * 0.024;
      dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      dummy.rotation.set(i * 0.7, i * 1.1, i * 0.5);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [asteroidCount]);

  useFrame((state, delta) => {
    if (effectsReduced) return;
    const dt = Math.min(delta, 0.05);
    if (beltRef.current) {
      beltRef.current.rotation.y += dt * 0.045;
    }
    if (cometRef.current) {
      const t = state.clock.elapsedTime * 0.22;
      const x = Math.cos(t) * 56;
      const z = Math.sin(t) * 34 - 16;
      const y = 14 + Math.sin(t * 2) * 4;
      cometRef.current.position.set(x, y, z);
      const nextX = Math.cos(t + 0.05) * 56;
      const nextZ = Math.sin(t + 0.05) * 34 - 16;
      cometRef.current.lookAt(nextX, y, nextZ);
    }
  });

  return (
    <group>
      {/* Cinturão principal de asteroides (entre Marte e Júpiter) */}
      <instancedMesh ref={beltRef} args={[undefined, undefined, asteroidCount]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshToonMaterial color="#C8B6A6" gradientMap={toonGradient} />
      </instancedMesh>

      {/* Cometa ilustrado animado com cauda ciano-creme */}
      <group ref={cometRef} position={[42, 16, -24]}>
        <mesh>
          <sphereGeometry args={[0.55, 16, 16]} />
          <meshBasicMaterial color="#FFFDF5" />
          <Outlines thickness={0.04} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0, 0, -4.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.82, 8.8, 12, 1, true]} />
          <meshBasicMaterial
            color="#7DD3FC"
            transparent
            opacity={0.48}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 0, -2.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.42, 5.4, 10, 1, true]} />
          <meshBasicMaterial
            color="#FFB830"
            transparent
            opacity={0.55}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}

function PedestalExhibit({
  stationId,
  planetTextures,
  toonGradient,
  ringGeomSmall,
  effectsReduced,
  loadNearbyGlbs,
  quizCelebrationNonce,
}: {
  stationId: NaveStationId;
  planetTextures: Record<string, THREE.Texture>;
  toonGradient: THREE.DataTexture;
  ringGeomSmall: THREE.RingGeometry;
  effectsReduced: boolean;
  loadNearbyGlbs: boolean;
  quizCelebrationNonce: number;
}) {
  const spinRef = useRef<THREE.Group>(null);

  const spiralGeom = useMemo(() => {
    if (stationId !== "galaxias" && stationId !== "vizinhanca") return null;
    const count = stationId === "galaxias" ? 240 : 90;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const cCore = new THREE.Color("#FFB830");
    const cArm = new THREE.Color("#38BDF8");
    const cHot = new THREE.Color("#FF6B3D");

    for (let i = 0; i < count; i++) {
      if (stationId === "galaxias") {
        const arm = i % 3;
        const r = 0.05 + (i / count) * 0.52;
        const angle =
          r * 7.5 + (arm * Math.PI * 2) / 3 + ((i * 19) % 10) * 0.05;
        positions[i * 3] = Math.cos(angle) * r;
        positions[i * 3 + 1] = (((i * 31) % 100) / 100 - 0.5) * 0.08 * (1 - r);
        positions[i * 3 + 2] = Math.sin(angle) * r;
        const col = r < 0.18 ? cCore : cArm;
        colors[i * 3] = col.r;
        colors[i * 3 + 1] = col.g;
        colors[i * 3 + 2] = col.b;
      } else {
        const phi = ((i * 137.5) % 360) * (Math.PI / 180);
        const cosT = 1 - (2 * i) / count;
        const sinT = Math.sqrt(Math.max(0, 1 - cosT * cosT));
        const r = 0.14 + ((i * 29) % 100) / 240;
        positions[i * 3] = r * sinT * Math.cos(phi);
        positions[i * 3 + 1] = r * cosT;
        positions[i * 3 + 2] = r * sinT * Math.sin(phi);
        const col = i % 5 === 0 ? cHot : i % 2 === 0 ? cArm : cCore;
        colors[i * 3] = col.r;
        colors[i * 3 + 1] = col.g;
        colors[i * 3 + 2] = col.b;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  }, [stationId]);

  useEffect(() => {
    return () => {
      spiralGeom?.dispose();
    };
  }, [spiralGeom]);

  useFrame((_, delta) => {
    if (!spinRef.current || effectsReduced) return;
    spinRef.current.rotation.y += 0.42 * Math.min(delta, 0.05);
  });

  const fallbackCrystal = (
    <mesh position={[0, 0.55, 0]}>
      <octahedronGeometry args={[0.28, 0]} />
      <meshToonMaterial color="#38BDF8" gradientMap={toonGradient} />
      <Outlines thickness={0.02} color={INK_OUTLINE} />
    </mesh>
  );

  // 01 HOJE: Asteroide oficial NASA Bennu (nasa-bennu.glb) sobre anel de radar
  if (stationId === "hoje") {
    return (
      <group position={[0, 1.16, 0]}>
        <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.56, 0.018, 8, 48]} />
          <meshBasicMaterial color="#FF6B3D" />
        </mesh>
        {loadNearbyGlbs ? (
          <GlbSafeBoundary fallback={fallbackCrystal}>
            <Suspense fallback={fallbackCrystal}>
              <NormalizedGlbModel
                url="/models/nasa-bennu.glb"
                targetHeight={0.86}
                position={[0, 0.14, 0]}
                spinSpeed={0.35}
                bobAmplitude={0.04}
                effectsReduced={effectsReduced}
              />
            </Suspense>
          </GlbSafeBoundary>
        ) : (
          fallbackCrystal
        )}
      </group>
    );
  }

  // 02 UNIVERSO: Sonda NASA Juno (nasa-juno.glb) + mini Terra cel-shaded
  if (stationId === "universo") {
    return (
      <group position={[0, 1.15, 0]}>
        {loadNearbyGlbs ? (
          <GlbSafeBoundary fallback={fallbackCrystal}>
            <Suspense fallback={fallbackCrystal}>
              <NormalizedGlbModel
                url="/models/nasa-juno.glb"
                targetHeight={1.08}
                position={[0, 0.16, 0]}
                spinSpeed={0.32}
                bobAmplitude={0.04}
                effectsReduced={effectsReduced}
              />
            </Suspense>
          </GlbSafeBoundary>
        ) : (
          fallbackCrystal
        )}
      </group>
    );
  }

  // 03 ORRERY: Sonda Cassini-Huygens (nasa-cassini.glb) + anéis keplerianos
  if (stationId === "orrery") {
    return (
      <group position={[0, 1.14, 0]}>
        <group ref={spinRef} position={[0, 0.35, 0]}>
          {[0.46, 0.64].map((r, i) => (
            <mesh key={r} rotation={[Math.PI / 2 + i * 0.25, 0, 0]}>
              <torusGeometry args={[r, 0.012, 8, 48]} />
              <meshBasicMaterial color={i === 0 ? "#FFB830" : "#38BDF8"} />
            </mesh>
          ))}
        </group>
        {loadNearbyGlbs ? (
          <GlbSafeBoundary fallback={fallbackCrystal}>
            <Suspense fallback={fallbackCrystal}>
              <NormalizedGlbModel
                url="/models/nasa-cassini.glb"
                targetHeight={0.96}
                position={[0, 0.12, 0]}
                spinSpeed={0.28}
                bobAmplitude={0.03}
                effectsReduced={effectsReduced}
              />
            </Suspense>
          </GlbSafeBoundary>
        ) : (
          fallbackCrystal
        )}
      </group>
    );
  }

  // 04 HANGAR · MISSÕES 3D: Vitrine principal com James Webb + ISS + Saturn V + Apollo LM!
  if (stationId === "missoes") {
    return (
      <group position={[0, 1.12, 0]}>
        <mesh position={[0, 0.68, 0]}>
          <cylinderGeometry args={[0.76, 0.76, 1.38, 24, 1, true]} />
          <meshBasicMaterial
            color="#BAE6FD"
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        {loadNearbyGlbs ? (
          <GlbSafeBoundary fallback={fallbackCrystal}>
            <Suspense fallback={fallbackCrystal}>
              <NormalizedGlbModel
                url="/models/nasa-jwst.glb"
                targetHeight={0.86}
                position={[0, 0.22, 0]}
                spinSpeed={0.28}
                bobAmplitude={0.04}
                effectsReduced={effectsReduced}
              />
              <NormalizedGlbModel
                url="/models/nasa-iss.glb"
                targetHeight={0.78}
                position={[0.12, 0.34, -1.35]}
                spinSpeed={0.34}
                bobAmplitude={0.03}
                effectsReduced={effectsReduced}
              />
              <NormalizedGlbModel
                url="/models/nasa-apollo-lm.glb"
                targetHeight={0.58}
                position={[0.08, 0.08, 0.92]}
                spinSpeed={0.26}
                bobAmplitude={0.02}
                effectsReduced={effectsReduced}
              />
              <NormalizedGlbModel
                url="/models/nasa-saturn-v.glb"
                targetHeight={1.06}
                position={[0.16, 0.02, 1.62]}
                spinSpeed={0.2}
                bobAmplitude={0}
                effectsReduced={effectsReduced}
              />
            </Suspense>
          </GlbSafeBoundary>
        ) : (
          fallbackCrystal
        )}
      </group>
    );
  }

  // 05 VIZINHANÇA ESTELAR: Telescópio Hubble (nasa-hubble.glb) + nuvem estelar ICRS
  if (stationId === "vizinhanca") {
    return (
      <group position={[0, 1.14, 0]}>
        {spiralGeom && (
          <group ref={spinRef} position={[0, 0.56, 0]}>
            <points geometry={spiralGeom}>
              <pointsMaterial
                vertexColors
                size={0.052}
                transparent
                opacity={0.92}
                depthWrite={false}
              />
            </points>
          </group>
        )}
        {loadNearbyGlbs ? (
          <GlbSafeBoundary fallback={fallbackCrystal}>
            <Suspense fallback={fallbackCrystal}>
              <NormalizedGlbModel
                url="/models/nasa-hubble.glb"
                targetHeight={0.94}
                position={[0, 0.14, 0]}
                spinSpeed={0.3}
                bobAmplitude={0.04}
                effectsReduced={effectsReduced}
              />
            </Suspense>
          </GlbSafeBoundary>
        ) : (
          fallbackCrystal
        )}
      </group>
    );
  }

  // 06 GALÁXIAS: Remanescente de Supernova G292 (nasa-supernova.glb) + espiral
  if (stationId === "galaxias") {
    return (
      <group position={[0, 1.14, 0]}>
        {spiralGeom && (
          <group ref={spinRef} position={[0, 0.12, 0]}>
            <points geometry={spiralGeom}>
              <pointsMaterial
                vertexColors
                size={0.036}
                transparent
                opacity={0.95}
                depthWrite={false}
              />
            </points>
          </group>
        )}
        {loadNearbyGlbs ? (
          <GlbSafeBoundary fallback={fallbackCrystal}>
            <Suspense fallback={fallbackCrystal}>
              <NormalizedGlbModel
                url="/models/nasa-supernova.glb"
                targetHeight={0.92}
                position={[0, 0.24, 0]}
                spinSpeed={0.22}
                bobAmplitude={0.04}
                effectsReduced={effectsReduced}
              />
            </Suspense>
          </GlbSafeBoundary>
        ) : (
          fallbackCrystal
        )}
      </group>
    );
  }

  // 07 EXOPLANETAS: Satélite TESS caçador de exoplanetas (nasa-tess.glb) + anel orbital
  if (stationId === "exoplanetas") {
    return (
      <group position={[0, 1.14, 0]}>
        <group ref={spinRef} position={[0, 0.18, 0]}>
          <mesh geometry={ringGeomSmall} rotation={[-Math.PI / 2.4, 0.25, 0]}>
            <meshBasicMaterial
              map={planetTextures["/textures/saturn_ring_alpha.png"]}
              transparent
              alphaTest={0.04}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
        {loadNearbyGlbs ? (
          <GlbSafeBoundary fallback={fallbackCrystal}>
            <Suspense fallback={fallbackCrystal}>
              <NormalizedGlbModel
                url="/models/nasa-tess.glb"
                targetHeight={0.96}
                position={[0, 0.14, 0]}
                spinSpeed={0.34}
                bobAmplitude={0.04}
                effectsReduced={effectsReduced}
              />
            </Suspense>
          </GlbSafeBoundary>
        ) : (
          fallbackCrystal
        )}
      </group>
    );
  }

  // 08 SIMULADOR (QUIZ): Mascote Astronauta Estilo Desenho reagindo aos acertos!
  if (stationId === "quiz") {
    return (
      <group position={[0, 1.12, 0]}>
        <StylizedAstronautScene
          position={[0, 0.08, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={0.72}
          toonGradient={toonGradient}
          celebrateNonce={quizCelebrationNonce}
          effectsReduced={effectsReduced}
        />
      </group>
    );
  }

  // 09 DIÁRIO DE BORDO (SOBRE): Vitrine de museu com Traje EVA NASA oficial (nasa-astronaut.glb)
  return (
    <group position={[0, 1.12, 0]}>
      <mesh position={[0, 0.65, 0]}>
        <cylinderGeometry args={[0.66, 0.66, 1.32, 24, 1, true]} />
        <meshBasicMaterial
          color="#BAE6FD"
          transparent
          opacity={0.14}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {loadNearbyGlbs ? (
        <GlbSafeBoundary fallback={fallbackCrystal}>
          <Suspense fallback={fallbackCrystal}>
            <NormalizedGlbModel
              url="/models/nasa-astronaut.glb"
              targetHeight={1.14}
              position={[0, 0.08, 0]}
              rotation={[0, Math.PI / 2, 0]}
              spinSpeed={0.22}
              bobAmplitude={0}
              effectsReduced={effectsReduced}
            />
          </Suspense>
        </GlbSafeBoundary>
      ) : (
        fallbackCrystal
      )}
    </group>
  );
}

interface CorridorStageProps {
  visible: boolean;
  solarAlert: SolarAlertState;
  asteroidCount: number;
  flareCount: number;
  quizCelebrationNonce: number;
  playerZoneZ: number;
  onRegisterDoorPart: (
    doorId: ShipDoorId,
    part: "left" | "right" | "led",
    el: THREE.Mesh | THREE.MeshBasicMaterial | null
  ) => void;
  beaconMatRef: MutableRefObject<THREE.MeshStandardMaterial | null>;
  followLightRef: MutableRefObject<THREE.PointLight | null>;
  planetTextures: Record<string, THREE.Texture>;
  atlas: ReturnType<typeof createShipToonAtlas>;
  liteMode: boolean;
  effectsReduced: boolean;
}

function CorridorArchitecture({
  visible,
  solarAlert,
  asteroidCount,
  flareCount,
  quizCelebrationNonce,
  playerZoneZ,
  onRegisterDoorPart,
  beaconMatRef,
  followLightRef,
  planetTextures,
  atlas,
  liteMode,
  effectsReduced,
}: CorridorStageProps) {
  const ringGeomWindow = useMemo(
    () => createRadialRingGeometry(3.2, 5.6, 64),
    []
  );
  const ringGeomSmall = useMemo(
    () => createRadialRingGeometry(0.45, 0.78, 48),
    []
  );

  const plaques = useMemo(() => {
    const map: Record<string, THREE.CanvasTexture> = {};
    for (const s of SHIP_STATIONS) {
      map[s.id] = createStationPlaqueTexture(
        String(s.index).padStart(2, "0"),
        s.label,
        s.side === "left"
          ? "Bombordo"
          : s.side === "right"
            ? "Estibordo"
            : "Convés 00",
        s.id === "ponte" ? "#38BDF8" : "#FF6B3D"
      );
    }
    map.doorMid = createStationPlaqueTexture(
      "SEC 02",
      "Espaço Profundo",
      "Estações 05 a 09 · Comporta",
      "#38BDF8"
    );
    map.doorCupula = createStationPlaqueTexture(
      "★ FINAL",
      "Cúpula · Sistema Solar",
      "Atravessar para Salto de Dobra",
      "#FFB830"
    );
    return map;
  }, []);

  const beaconColor =
    solarAlert.severity === "storm"
      ? "#F87171"
      : solarAlert.severity === "elevated"
        ? "#FACC15"
        : "#4ADE80";

  const diegeticScreens = useMemo(() => {
    return {
      bridge: createTelemetryScreenTexture(
        "bridge",
        "Nave Cosmos · Ponte Ilustrada",
        "12 Modelos 3D NASA Ativos",
        "Cel-Shading · 10 Estações · Cúpula",
        "#38BDF8"
      ),
      radar: createTelemetryScreenTexture(
        "radar",
        "Radar NeoWs · Asteroide Bennu",
        `${asteroidCount > 0 ? asteroidCount : "--"} objetos próximos`,
        "Pressione [E] para tabela completa",
        "#FF6B3D"
      ),
      solar: createTelemetryScreenTexture(
        "solar",
        "Monitor Solar · DONKI / NOAA",
        solarAlert.label,
        `${flareCount} erupções registradas`,
        beaconColor
      ),
    };
  }, [asteroidCount, flareCount, solarAlert.label, beaconColor]);

  const posters = useMemo(
    () => ({
      mars: createSpacePosterTexture("mars"),
      voyager: createSpacePosterTexture("voyager"),
      jwst: createSpacePosterTexture("jwst"),
      cupula: createSpacePosterTexture("cupula"),
    }),
    []
  );

  useEffect(() => {
    return () => {
      ringGeomWindow.dispose();
      ringGeomSmall.dispose();
      Object.values(plaques).forEach((t) => t.dispose());
      Object.values(posters).forEach((t) => t.dispose());
    };
  }, [ringGeomWindow, ringGeomSmall, plaques, posters]);

  useEffect(() => {
    return () => {
      diegeticScreens.bridge.dispose();
      diegeticScreens.radar.dispose();
      diegeticScreens.solar.dispose();
    };
  }, [diegeticScreens]);

  const ribZPositions = useMemo(() => {
    const arr: number[] = [];
    for (let z = 4; z >= -76; z -= 4) arr.push(z);
    return arr;
  }, []);

  const hallLength = 86;
  const hallCenterZ = -36;

  return (
    <group visible={visible}>
      <ShipStudioEnvironment />

      {/* Iluminação clara e alegre estilo desenho/ilustração */}
      <hemisphereLight args={["#FFFDF7", "#384B82", 1.35]} />
      <directionalLight position={[4, 8, 6]} intensity={1.35} color="#FFF9EE" />
      <pointLight
        ref={followLightRef}
        position={[0, 3.2, 2.5]}
        intensity={2.8}
        distance={24}
        decay={1.2}
        color="#FFF6E0"
      />
      <pointLight
        position={[0, 3.0, -75.0]}
        intensity={3.0}
        distance={18}
        decay={1.2}
        color="#FFB866"
      />

      {/* Piso ardósia azul-petróleo ilustrado + tapete guia coral com bordas nanquim */}
      <mesh position={[0, 0, hallCenterZ]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.4, hallLength]} />
        <meshToonMaterial
          map={atlas.floorMap}
          gradientMap={atlas.toonGradient}
        />
      </mesh>
      <mesh position={[0, 0.012, hallCenterZ]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.38, hallLength - 4]} />
        <meshBasicMaterial color={INK_OUTLINE} />
      </mesh>
      <mesh position={[0, 0.016, hallCenterZ]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.26, hallLength - 4]} />
        <meshBasicMaterial color="#FF6B3D" />
      </mesh>
      {([-3.48, 3.48] as const).map((x) => (
        <mesh key={x} position={[x, 0.08, hallCenterZ]}>
          <boxGeometry args={[0.44, 0.16, hallLength]} />
          <meshToonMaterial
            map={atlas.ribMap}
            gradientMap={atlas.toonGradient}
          />
          <Edges threshold={25} color={INK_OUTLINE} />
        </mesh>
      ))}

      {/* Teto ilustrado claro + tiras luminosas quentes + tubulações coloridas turquesa/coral */}
      <mesh position={[0, 4.0, hallCenterZ]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.4, hallLength]} />
        <meshToonMaterial
          map={atlas.ceilingMap}
          gradientMap={atlas.toonGradient}
        />
      </mesh>
      {([-1.55, 1.55] as const).map((x) => (
        <mesh key={x} position={[x, 3.92, hallCenterZ]}>
          <boxGeometry args={[0.16, 0.07, hallLength - 4]} />
          <meshBasicMaterial color="#FFF6CC" />
          <Edges threshold={25} color={INK_OUTLINE} />
        </mesh>
      ))}
      <mesh
        position={[-2.75, 3.65, hallCenterZ]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.1, 0.1, hallLength, 12]} />
        <meshToonMaterial color="#38BDF8" gradientMap={atlas.toonGradient} />
      </mesh>
      <mesh position={[2.75, 3.65, hallCenterZ]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, hallLength, 12]} />
        <meshToonMaterial color="#FF6B3D" gradientMap={atlas.toonGradient} />
      </mesh>

      {/* Paredes cerâmica creme ilustradas (peitoril e verga contínuos) */}
      {([-4.0, 4.0] as const).map((x) => (
        <group key={x}>
          <mesh position={[x, 0.55, hallCenterZ]}>
            <boxGeometry args={[0.3, 1.1, hallLength]} />
            <meshToonMaterial
              map={atlas.wallMap}
              gradientMap={atlas.toonGradient}
            />
            <Edges threshold={25} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[x, 3.45, hallCenterZ]}>
            <boxGeometry args={[0.3, 1.1, hallLength]} />
            <meshToonMaterial
              map={atlas.wallMap}
              gradientMap={atlas.toonGradient}
            />
            <Edges threshold={25} color={INK_OUTLINE} />
          </mesh>
        </group>
      ))}

      {/* Parede traseira da Ponte */}
      <mesh position={[0, 2.0, 6.2]}>
        <boxGeometry args={[8.4, 4.0, 0.35]} />
        <meshToonMaterial
          map={atlas.wallMap}
          gradientMap={atlas.toonGradient}
        />
      </mesh>

      {/* Vigas estruturais azul-cobalto com contorno nanquim a cada 4u */}
      {ribZPositions.map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh position={[-3.82, 2.0, 0]}>
            <boxGeometry args={[0.3, 4.0, 0.34]} />
            <meshToonMaterial
              map={atlas.ribMap}
              gradientMap={atlas.toonGradient}
            />
            <Edges threshold={25} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[3.82, 2.0, 0]}>
            <boxGeometry args={[0.3, 4.0, 0.34]} />
            <meshToonMaterial
              map={atlas.ribMap}
              gradientMap={atlas.toonGradient}
            />
            <Edges threshold={25} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[0, 3.85, 0]}>
            <boxGeometry args={[7.92, 0.3, 0.34]} />
            <meshToonMaterial
              map={atlas.ribMap}
              gradientMap={atlas.toonGradient}
            />
            <Edges threshold={25} color={INK_OUTLINE} />
          </mesh>
        </group>
      ))}

      {/* PONTE DE COMANDO (z=+2.0): Mascote Astronauta Desenho + Console + Voyager NASA GLB + Plantinha/Xícara */}
      <group position={[1.65, 0, 1.25]} rotation={[0, -0.52, 0]}>
        <mesh position={[0, 0.56, 0]}>
          <boxGeometry args={[1.5, 1.12, 0.66]} />
          <meshToonMaterial color="#EAE3D4" gradientMap={atlas.toonGradient} />
          <Edges threshold={22} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0, 1.14, 0.04]} rotation={[-0.4, 0, 0]}>
          <planeGeometry args={[1.32, 0.8]} />
          <meshBasicMaterial map={diegeticScreens.bridge} />
        </mesh>
        {/* Sonda oficial NASA Voyager girando acima do console tático */}
        <GlbSafeBoundary fallback={null}>
          <Suspense fallback={null}>
            <NormalizedGlbModel
              url="/models/nasa-voyager.glb"
              targetHeight={0.68}
              position={[0, 1.56, -0.05]}
              spinSpeed={0.42}
              bobAmplitude={0.03}
              effectsReduced={effectsReduced}
            />
          </Suspense>
        </GlbSafeBoundary>
      </group>

      <BridgeCartoonProps
        toonGradient={atlas.toonGradient}
        effectsReduced={effectsReduced}
      />

      <CorridorCartoonDecor
        toonGradient={atlas.toonGradient}
        posters={posters}
      />

      {/* Mascote Astronauta Cosmos estilo desenho acenando à esquerda (ZERO T-pose!) */}
      <group position={[-1.48, 0, 0.68]}>
        <mesh position={[0, 0.07, 0]}>
          <cylinderGeometry args={[0.52, 0.6, 0.14, 24]} />
          <meshToonMaterial color="#FFB830" gradientMap={atlas.toonGradient} />
          <Outlines thickness={0.02} color={INK_OUTLINE} />
        </mesh>
        <StylizedAstronautScene
          position={[0, 0.18, 0]}
          rotation={[0, 0.58, 0]}
          scale={0.96}
          toonGradient={atlas.toonGradient}
          effectsReduced={effectsReduced}
        />
      </group>

      <mesh position={[0, 3.16, -0.35]}>
        <planeGeometry args={[2.0, 0.5]} />
        <meshBasicMaterial map={plaques.ponte} />
      </mesh>

      {/* TODAS AS 9 ESTAÇÕES (01 a 09) COM MODELOS GLB OFICIAIS DA NASA + PLANETAS CEL-SHADED */}
      {SHIP_STATIONS.filter((s) => s.id !== "ponte").map((station) => {
        const isLeft = station.side === "left";
        const sideSign = isLeft ? -1 : 1;
        const wallX = sideSign * 3.92;
        const pedX = sideSign * 2.72;
        const plaqueRotY = isLeft ? Math.PI / 2 : -Math.PI / 2;
        const nearForGlb = Math.abs(playerZoneZ - station.stationPos.z) < 28;
        const windowTex = planetTextures[station.windowTextureUrl];

        return (
          <group key={station.id} position={[0, 0, station.stationPos.z]}>
            {/* Moldura colorida da janela + reflexo diagonal branco estilo desenho */}
            <mesh position={[sideSign * 3.84, 1.12, 0]}>
              <boxGeometry args={[0.12, 0.1, 4.32]} />
              <meshToonMaterial
                color="#FF6B3D"
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK_OUTLINE} />
            </mesh>
            <mesh position={[sideSign * 3.84, 2.88, 0]}>
              <boxGeometry args={[0.12, 0.08, 4.32]} />
              <meshToonMaterial
                color="#FFB830"
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK_OUTLINE} />
            </mesh>
            <mesh position={[wallX, 2.0, 0]} rotation={[0, plaqueRotY, 0]}>
              <planeGeometry args={[4.2, 1.72]} />
              <meshBasicMaterial
                color="#BAE6FD"
                transparent
                opacity={0.09}
                depthWrite={false}
              />
            </mesh>

            {/* Planeta REAL TEXTURIZADO em cel-shading + contorno nanquim fora da janela */}
            <group position={[sideSign * 11.4, 2.0, 0]}>
              <mesh rotation={[0.18, 0.5, 0.12]}>
                <sphereGeometry args={[2.65, 28, 28]} />
                {station.windowEmissive ? (
                  <meshBasicMaterial map={windowTex} />
                ) : (
                  <meshToonMaterial
                    map={windowTex}
                    gradientMap={atlas.toonGradient}
                  />
                )}
                <Outlines thickness={0.08} color={INK_OUTLINE} />
              </mesh>
              <mesh scale={1.11}>
                <sphereGeometry args={[2.65, 22, 22]} />
                <meshBasicMaterial
                  color={station.windowTintHex}
                  transparent
                  opacity={0.18}
                  side={THREE.BackSide}
                />
              </mesh>
              {station.windowHasRing && (
                <mesh
                  geometry={ringGeomWindow}
                  rotation={[-Math.PI / 2.3, 0.25, 0]}
                >
                  <meshBasicMaterial
                    map={planetTextures["/textures/saturn_ring_alpha.png"]}
                    transparent
                    alphaTest={0.04}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              )}
            </group>

            {/* Pedestal ilustrado + modelo NASA oficial da estação */}
            <group position={[pedX, 0, 0]}>
              <mesh position={[0, 0.54, 0]}>
                <cylinderGeometry args={[0.58, 0.76, 1.08, 24]} />
                <meshToonMaterial
                  color="#EAE3D4"
                  gradientMap={atlas.toonGradient}
                />
                <Outlines thickness={0.022} color={INK_OUTLINE} />
              </mesh>
              <mesh position={[0, 1.1, 0]}>
                <cylinderGeometry args={[0.62, 0.62, 0.08, 24]} />
                <meshToonMaterial
                  color="#38BDF8"
                  gradientMap={atlas.toonGradient}
                />
                <Outlines thickness={0.018} color={INK_OUTLINE} />
              </mesh>

              <PedestalExhibit
                stationId={station.id}
                planetTextures={planetTextures}
                toonGradient={atlas.toonGradient}
                ringGeomSmall={ringGeomSmall}
                effectsReduced={effectsReduced}
                loadNearbyGlbs={nearForGlb}
                quizCelebrationNonce={quizCelebrationNonce}
              />

              {station.id === "hoje" && (
                <>
                  <group position={[0, 1.14, 0.88]}>
                    <mesh>
                      <cylinderGeometry args={[0.13, 0.16, 0.22, 16]} />
                      <meshToonMaterial
                        color="#2C4D8C"
                        gradientMap={atlas.toonGradient}
                      />
                      <Outlines thickness={0.016} color={INK_OUTLINE} />
                    </mesh>
                    <mesh position={[0, 0.17, 0]}>
                      <sphereGeometry args={[0.11, 16, 16]} />
                      <meshStandardMaterial
                        ref={beaconMatRef}
                        color={beaconColor}
                        emissive={beaconColor}
                        emissiveIntensity={1.6}
                        roughness={0.25}
                      />
                      <Outlines thickness={0.015} color={INK_OUTLINE} />
                    </mesh>
                  </group>
                  <mesh
                    position={[-0.62, 2.02, -1.62]}
                    rotation={[0, Math.PI / 2, 0]}
                  >
                    <planeGeometry args={[1.44, 0.9]} />
                    <meshBasicMaterial map={diegeticScreens.radar} />
                    <Edges threshold={25} color={INK_OUTLINE} />
                  </mesh>
                  <mesh
                    position={[-0.62, 2.02, 1.62]}
                    rotation={[0, Math.PI / 2, 0]}
                  >
                    <planeGeometry args={[1.44, 0.9]} />
                    <meshBasicMaterial map={diegeticScreens.solar} />
                    <Edges threshold={25} color={INK_OUTLINE} />
                  </mesh>
                </>
              )}

              <mesh
                position={[sideSign * -0.1, 2.9, 0]}
                rotation={[0, plaqueRotY, 0]}
              >
                <planeGeometry args={[2.7, 0.68]} />
                <meshBasicMaterial map={plaques[station.id]} />
              </mesh>
            </group>
          </group>
        );
      })}

      {/* 3 PORTAS BLINDADAS ESTILO DESENHO (amarelo-âmbar + cobalto + listras HQ) */}
      {SHIP_DOORS.map((door) => {
        const plaqueTex =
          door.id === "cupula"
            ? plaques.doorCupula
            : door.id === "setor-profundo"
              ? plaques.doorMid
              : null;

        return (
          <group key={door.id} position={[0, 0, door.z]}>
            <mesh position={[-2.9, 2.0, 0]}>
              <boxGeometry args={[2.6, 4.0, 0.36]} />
              <meshToonMaterial
                map={atlas.ribMap}
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK_OUTLINE} />
            </mesh>
            <mesh position={[2.9, 2.0, 0]}>
              <boxGeometry args={[2.6, 4.0, 0.36]} />
              <meshToonMaterial
                map={atlas.ribMap}
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK_OUTLINE} />
            </mesh>
            <mesh position={[0, 3.45, 0]}>
              <boxGeometry args={[3.4, 1.1, 0.36]} />
              <meshToonMaterial
                map={atlas.ribMap}
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK_OUTLINE} />
            </mesh>

            {/* Moldura coral Ignição com contorno nanquim */}
            <mesh position={[-1.65, 1.48, 0.2]}>
              <boxGeometry args={[0.14, 3.0, 0.14]} />
              <meshToonMaterial
                color="#FF6B3D"
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK_OUTLINE} />
            </mesh>
            <mesh position={[1.65, 1.48, 0.2]}>
              <boxGeometry args={[0.14, 3.0, 0.14]} />
              <meshToonMaterial
                color="#FF6B3D"
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK_OUTLINE} />
            </mesh>
            <mesh position={[0, 2.98, 0.2]}>
              <boxGeometry args={[3.44, 0.14, 0.14]} />
              <meshToonMaterial
                color="#FF6B3D"
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK_OUTLINE} />
            </mesh>

            <mesh position={[0, 2.84, 0.24]}>
              <boxGeometry args={[0.96, 0.08, 0.05]} />
              <meshBasicMaterial
                ref={(mat) => {
                  onRegisterDoorPart(door.id, "led", mat);
                }}
                color="#FF6B3D"
              />
            </mesh>

            {plaqueTex && (
              <mesh position={[0, 3.46, 0.24]}>
                <planeGeometry args={[2.95, 0.74]} />
                <meshBasicMaterial map={plaqueTex} />
              </mesh>
            )}

            <mesh
              ref={(mesh) => {
                onRegisterDoorPart(door.id, "left", mesh);
              }}
              position={[-0.79, 1.45, 0]}
            >
              <boxGeometry args={[1.58, 2.9, 0.18]} />
              <meshToonMaterial
                map={atlas.doorMap}
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK_OUTLINE} />
            </mesh>
            <mesh
              ref={(mesh) => {
                onRegisterDoorPart(door.id, "right", mesh);
              }}
              position={[0.79, 1.45, 0]}
            >
              <boxGeometry args={[1.58, 2.9, 0.18]} />
              <meshToonMaterial
                map={atlas.doorMap}
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK_OUTLINE} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

interface CupolaSolarProps {
  visible: boolean;
  selectedBody: CupolaBodyId | null;
  solarAlert: SolarAlertState;
  hasActiveCme: boolean;
  liteMode: boolean;
  effectsReduced: boolean;
  planetTextures: Record<string, THREE.Texture>;
  toonGradient: THREE.DataTexture;
  planetDragYawRef: MutableRefObject<number>;
  planetDragPitchRef: MutableRefObject<number>;
  bodyWorldPosRef: MutableRefObject<Record<CupolaBodyId, THREE.Vector3>>;
  onSelectBody: (id: CupolaBodyId) => void;
}

function CupolaSolarSystem({
  visible,
  selectedBody,
  solarAlert,
  hasActiveCme,
  liteMode,
  effectsReduced,
  planetTextures,
  toonGradient,
  planetDragYawRef,
  planetDragPitchRef,
  bodyWorldPosRef,
  onSelectBody,
}: CupolaSolarProps) {
  const { camera } = useThree();

  const bodyGroupsRef = useRef<
    Partial<Record<CupolaBodyId, THREE.Group | null>>
  >({});
  const bodySpinsRef = useRef<
    Partial<Record<CupolaBodyId, THREE.Object3D | null>>
  >({});
  const moonPivotRef = useRef<THREE.Group>(null);
  const coronaMeshRef = useRef<THREE.Mesh>(null);

  const sunMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const coronaMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const earthMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const atmoMatsRef = useRef<
    Partial<Record<CupolaBodyId, THREE.ShaderMaterial | null>>
  >({});

  const orbitAnglesRef = useRef<Record<CupolaBodyId, number>>({
    sol: 0,
    mercurio: CUPOLA_BODIES[1].initialAngleRad,
    venus: CUPOLA_BODIES[2].initialAngleRad,
    terra: CUPOLA_BODIES[3].initialAngleRad,
    marte: CUPOLA_BODIES[4].initialAngleRad,
    jupiter: CUPOLA_BODIES[5].initialAngleRad,
    saturno: CUPOLA_BODIES[6].initialAngleRad,
    urano: CUPOLA_BODIES[7].initialAngleRad,
    netuno: CUPOLA_BODIES[8].initialAngleRad,
  });

  const saturnRingGeom = useMemo(
    () => createRadialRingGeometry(3.25, 6.0, 96),
    []
  );
  const uranusRingGeom = useMemo(
    () => createRadialRingGeometry(2.35, 3.05, 64),
    []
  );
  const moonTexture = useMemo(() => createMoonCartoonTexture(), []);

  const orbitGeoms = useMemo(() => {
    const map: Partial<Record<CupolaBodyId, THREE.BufferGeometry>> = {};
    for (const body of CUPOLA_BODIES) {
      if (body.orbitRadiusVisual > 0) {
        map[body.id] = createOrbitLineGeometry(body.orbitRadiusVisual);
      }
    }
    return map;
  }, []);

  useEffect(() => {
    return () => {
      saturnRingGeom.dispose();
      uranusRingGeom.dispose();
      moonTexture.dispose();
      Object.values(orbitGeoms).forEach((g) => g?.dispose());
    };
  }, [saturnRingGeom, uranusRingGeom, moonTexture, orbitGeoms]);

  const sunUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uActivity: { value: 0.2 },
      uLiteMode: { value: 0 },
    }),
    []
  );
  const coronaUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uActivity: { value: 0.2 },
      uHasCme: { value: 0 },
    }),
    []
  );
  const earthUniforms = useMemo(
    () => ({
      uDayMap: { value: planetTextures["/textures/earth.jpg"] },
      uCloudMap: { value: planetTextures["/textures/earth_clouds.jpg"] },
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(-1, 0, 0) },
      uHighlight: { value: 0 },
    }),
    [planetTextures]
  );

  const atmoUniformsByBody = useMemo(() => {
    const map: Partial<
      Record<
        CupolaBodyId,
        {
          uSunDir: { value: THREE.Vector3 };
          uColor: { value: THREE.Color };
          uIntensity: { value: number };
          uPower: { value: number };
        }
      >
    > = {};
    for (const body of CUPOLA_BODIES) {
      if (body.atmoColorHex) {
        map[body.id] = {
          uSunDir: { value: new THREE.Vector3(-1, 0, 0) },
          uColor: { value: new THREE.Color(body.atmoColorHex) },
          uIntensity: { value: (body.atmoIntensity ?? 0.48) * 1.15 },
          uPower: { value: body.id === "terra" ? 2.9 : 3.2 },
        };
      }
    }
    return map;
  }, []);

  const tmpSunDir = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (!visible) return;
    const dt = Math.min(delta, 0.05);
    const orbitPaused = Boolean(selectedBody) || effectsReduced;
    const autoSpin = effectsReduced ? 0 : dt;

    for (const body of CUPOLA_BODIES) {
      if (body.orbitRadiusVisual > 0) {
        if (!orbitPaused) {
          orbitAnglesRef.current[body.id] += body.orbitalSpeed * dt;
        }
        const angle = orbitAnglesRef.current[body.id];
        const pos = bodyWorldPosRef.current[body.id];
        pos.set(
          Math.cos(angle) * body.orbitRadiusVisual,
          0,
          Math.sin(angle) * body.orbitRadiusVisual
        );
        bodyGroupsRef.current[body.id]?.position.copy(pos);

        const atmoMat = atmoMatsRef.current[body.id];
        if (atmoMat) {
          tmpSunDir.copy(pos).multiplyScalar(-1).normalize();
          atmoMat.uniforms.uSunDir.value.copy(tmpSunDir);
        }
      }

      const spinObj = bodySpinsRef.current[body.id];
      if (spinObj) {
        if (selectedBody === body.id) {
          spinObj.rotation.y = planetDragYawRef.current;
          spinObj.rotation.x = planetDragPitchRef.current;
        } else {
          spinObj.rotation.y += body.rotationSpeed * autoSpin;
        }
      }
    }

    if (moonPivotRef.current && !effectsReduced) {
      moonPivotRef.current.rotation.y += dt * 0.85;
    }

    if (coronaMeshRef.current) {
      coronaMeshRef.current.quaternion.copy(camera.quaternion);
    }

    if (sunMatRef.current) {
      sunMatRef.current.uniforms.uTime.value += effectsReduced ? 0 : dt;
      sunMatRef.current.uniforms.uActivity.value = solarAlert.intensity;
      sunMatRef.current.uniforms.uLiteMode.value = liteMode ? 1 : 0;
    }
    if (coronaMatRef.current) {
      coronaMatRef.current.uniforms.uTime.value += effectsReduced ? 0 : dt;
      coronaMatRef.current.uniforms.uActivity.value = solarAlert.intensity;
      coronaMatRef.current.uniforms.uHasCme.value = hasActiveCme ? 1 : 0;
    }
    if (earthMatRef.current) {
      earthMatRef.current.uniforms.uTime.value += effectsReduced ? 0 : dt;
      tmpSunDir
        .copy(bodyWorldPosRef.current.terra)
        .multiplyScalar(-1)
        .normalize();
      earthMatRef.current.uniforms.uSunDir.value.copy(tmpSunDir);
      earthMatRef.current.uniforms.uHighlight.value =
        selectedBody === "terra" ? 0.65 : 0;
    }
  });

  const segments = liteMode ? 28 : 48;

  return (
    <group visible={visible}>
      <ambientLight intensity={0.48} color="#9BAEE8" />
      <pointLight
        position={[0, 0, 0]}
        intensity={4.2}
        distance={230}
        decay={0.12}
        color="#FFF5DF"
      />

      {/* Nebulosas pastel ilustradas ao fundo (estilo Kurzgesagt) */}
      {!liteMode && (
        <group>
          <mesh position={[-78, 22, -95]}>
            <sphereGeometry args={[38, 16, 16]} />
            <meshBasicMaterial
              color="#6D4AFF"
              transparent
              opacity={0.12}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[85, -18, -110]}>
            <sphereGeometry args={[44, 16, 16]} />
            <meshBasicMaterial
              color="#38BDF8"
              transparent
              opacity={0.1}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[12, 48, -125]}>
            <sphereGeometry args={[36, 16, 16]} />
            <meshBasicMaterial
              color="#FF6B3D"
              transparent
              opacity={0.09}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      <CupolaCartoonExtras
        toonGradient={toonGradient}
        liteMode={liteMode}
        effectsReduced={effectsReduced}
      />

      {CUPOLA_BODIES.filter((b) => b.orbitRadiusVisual > 0).map((body) => {
        const geom = orbitGeoms[body.id];
        if (!geom) return null;
        const isFocused = selectedBody === body.id;
        const dimOthers = Boolean(selectedBody) && !isFocused;
        return (
          <lineLoop key={body.id} geometry={geom}>
            <lineBasicMaterial
              color={isFocused ? "#FF6B3D" : "#7B86C9"}
              transparent
              opacity={isFocused ? 0.96 : dimOthers ? 0.16 : 0.45}
            />
          </lineLoop>
        );
      })}

      {CUPOLA_BODIES.map((body) => {
        if (body.id === "sol") {
          return (
            <group
              key="sol"
              ref={(el) => {
                bodyGroupsRef.current.sol = el;
              }}
              position={[0, 0, 0]}
            >
              <mesh
                ref={(el) => {
                  bodySpinsRef.current.sol = el;
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectBody("sol");
                }}
              >
                <sphereGeometry
                  args={[body.radiusVisual, segments, segments]}
                />
                <shaderMaterial
                  ref={sunMatRef}
                  vertexShader={SUN_SURFACE_VERTEX_SHADER}
                  fragmentShader={SUN_SURFACE_FRAGMENT_SHADER}
                  uniforms={sunUniforms}
                />
              </mesh>
              <mesh ref={coronaMeshRef}>
                <planeGeometry args={[17.2, 17.2]} />
                <shaderMaterial
                  ref={coronaMatRef}
                  vertexShader={SUN_CORONA_VERTEX_SHADER}
                  fragmentShader={SUN_CORONA_FRAGMENT_SHADER}
                  uniforms={coronaUniforms}
                  transparent
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                />
              </mesh>
            </group>
          );
        }

        const atmoU = atmoUniformsByBody[body.id];

        return (
          <group
            key={body.id}
            ref={(el) => {
              bodyGroupsRef.current[body.id] = el;
            }}
          >
            <group
              rotation={[0, 0, THREE.MathUtils.degToRad(body.axialTiltDeg)]}
            >
              <group
                ref={(el) => {
                  bodySpinsRef.current[body.id] = el;
                }}
              >
                <mesh
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectBody(body.id);
                  }}
                >
                  <sphereGeometry
                    args={[body.radiusVisual, segments, segments]}
                  />
                  {body.id === "terra" ? (
                    <shaderMaterial
                      ref={earthMatRef}
                      vertexShader={EARTH_REAL_VERTEX_SHADER}
                      fragmentShader={EARTH_REAL_FRAGMENT_SHADER}
                      uniforms={earthUniforms}
                    />
                  ) : (
                    <meshToonMaterial
                      map={planetTextures[body.textureUrl]}
                      gradientMap={toonGradient}
                    />
                  )}
                  <Outlines
                    thickness={body.radiusVisual * 0.032}
                    color={INK_OUTLINE}
                  />
                </mesh>

                {body.id === "saturno" && (
                  <mesh
                    geometry={saturnRingGeom}
                    rotation={[-Math.PI / 2, 0, 0]}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectBody("saturno");
                    }}
                  >
                    <meshBasicMaterial
                      map={planetTextures["/textures/saturn_ring_alpha.png"]}
                      transparent
                      alphaTest={0.04}
                      side={THREE.DoubleSide}
                    />
                  </mesh>
                )}

                {body.id === "urano" && (
                  <mesh
                    geometry={uranusRingGeom}
                    rotation={[-Math.PI / 2, 0, 0]}
                  >
                    <meshBasicMaterial
                      color="#A5EBF2"
                      transparent
                      opacity={0.28}
                      side={THREE.DoubleSide}
                    />
                  </mesh>
                )}
              </group>

              {atmoU && (
                <mesh scale={1.07}>
                  <sphereGeometry args={[body.radiusVisual, 24, 24]} />
                  <shaderMaterial
                    ref={(mat) => {
                      atmoMatsRef.current[body.id] = mat;
                    }}
                    vertexShader={PLANET_ATMO_VERTEX_SHADER}
                    fragmentShader={PLANET_ATMO_FRAGMENT_SHADER}
                    uniforms={atmoU}
                    transparent
                    depthWrite={false}
                    side={THREE.BackSide}
                    blending={THREE.AdditiveBlending}
                  />
                </mesh>
              )}
            </group>

            {body.id === "terra" && (
              <group ref={moonPivotRef}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[2.52, 2.58, 48]} />
                  <meshBasicMaterial
                    color="#A5B4FC"
                    transparent
                    opacity={selectedBody === "terra" ? 0.55 : 0.18}
                    side={THREE.DoubleSide}
                  />
                </mesh>
                <mesh position={[2.55, 0.12, 0]}>
                  <sphereGeometry args={[0.38, 20, 20]} />
                  <meshToonMaterial
                    map={moonTexture}
                    gradientMap={toonGradient}
                  />
                  <Outlines thickness={0.02} color={INK_OUTLINE} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
}

function NaveDirector(props: NaveVerticalSliceSceneProps) {
  const { camera, size } = useThree();
  const cameraRef = useRef<THREE.Camera>(camera);
  useEffect(() => {
    cameraRef.current = camera;
  }, [camera]);

  const atlas = useMemo(() => createShipToonAtlas(), []);
  useEffect(() => {
    return () => {
      disposeShipToonAtlas(atlas);
    };
  }, [atlas]);

  const planetTextures = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const urls = [
      "/textures/sun.jpg",
      "/textures/mercury.jpg",
      "/textures/venus.jpg",
      "/textures/earth.jpg",
      "/textures/earth_clouds.jpg",
      "/textures/mars.jpg",
      "/textures/jupiter.jpg",
      "/textures/saturn.jpg",
      "/textures/saturn_ring_alpha.png",
      "/textures/uranus.jpg",
      "/textures/neptune.jpg",
    ];
    const map: Record<string, THREE.Texture> = {};
    for (const url of urls) {
      const tex = loader.load(url);
      if (url !== "/textures/earth_clouds.jpg") {
        tex.colorSpace = THREE.SRGBColorSpace;
      }
      map[url] = tex;
    }
    return map;
  }, []);

  useEffect(() => {
    return () => {
      Object.values(planetTextures).forEach((t) => t.dispose());
    };
  }, [planetTextures]);

  const [playerZoneZ, setPlayerZoneZ] = useState(3.4);
  const lastZoneBucketRef = useRef(0);

  const playerPosRef = useRef(
    new THREE.Vector3(0, CORRIDOR_BOUNDS.eyeHeight, 3.4)
  );
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const bobPhaseRef = useRef(0);

  const doorOpeningsRef = useRef<Record<ShipDoorId, number>>({
    eclusa: 0,
    "setor-profundo": 0,
    cupula: 0,
  });

  const doorRefs = useRef<
    Record<
      ShipDoorId,
      {
        left: THREE.Mesh | null;
        right: THREE.Mesh | null;
        led: THREE.MeshBasicMaterial | null;
      }
    >
  >({
    eclusa: { left: null, right: null, led: null },
    "setor-profundo": { left: null, right: null, led: null },
    cupula: { left: null, right: null, led: null },
  });

  const registerDoorPart = useCallback(
    (
      doorId: ShipDoorId,
      part: "left" | "right" | "led",
      el: THREE.Mesh | THREE.MeshBasicMaterial | null
    ) => {
      if (part === "left")
        doorRefs.current[doorId].left = el as THREE.Mesh | null;
      else if (part === "right")
        doorRefs.current[doorId].right = el as THREE.Mesh | null;
      else doorRefs.current[doorId].led = el as THREE.MeshBasicMaterial | null;
    },
    []
  );

  const beaconMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const followLightRef = useRef<THREE.PointLight | null>(null);

  const lastStationRef = useRef<NaveStationId | null>(null);
  const lastNearFinalDoorRef = useRef(false);
  const lastBlockedDoorRef = useRef<string | null>(null);

  const activeAutoWalkRef = useRef<AutoWalkCommand | null>(null);
  const lastAutoWalkNonceRef = useRef(-1);
  const warpElapsedRef = useRef(0);
  const warpDoneSentRef = useRef(false);

  const bodyWorldPosRef = useRef<Record<CupolaBodyId, THREE.Vector3>>({
    sol: new THREE.Vector3(0, 0, 0),
    mercurio: new THREE.Vector3(7.6, 0, 0),
    venus: new THREE.Vector3(0, 0, 10.6),
    terra: new THREE.Vector3(14.2, 0, 0),
    marte: new THREE.Vector3(-18.2, 0, 0),
    jupiter: new THREE.Vector3(0, 0, -24.4),
    saturno: new THREE.Vector3(-32.8, 0, 0),
    urano: new THREE.Vector3(41.2, 0, 0),
    netuno: new THREE.Vector3(0, 0, 48.0),
  });
  const planetDragYawRef = useRef(0);
  const planetDragPitchRef = useRef(0);

  const fpsFramesRef = useRef(0);
  const fpsElapsedRef = useRef(0);

  const tempVec = useMemo(() => new THREE.Vector3(), []);
  const lookTargetVec = useMemo(() => new THREE.Vector3(), []);
  const desiredCamPos = useMemo(() => new THREE.Vector3(), []);
  const colorOpen = useMemo(() => new THREE.Color("#4ADE80"), []);
  const colorLocked = useMemo(() => new THREE.Color("#FF6B3D"), []);

  const {
    autoWalkCommand,
    resetCounter,
    viewMode,
    effectsReduced,
    onWarpFrame,
    onWarpComplete,
  } = props;

  useEffect(() => {
    if (
      autoWalkCommand &&
      autoWalkCommand.nonce !== lastAutoWalkNonceRef.current
    ) {
      lastAutoWalkNonceRef.current = autoWalkCommand.nonce;
      if (autoWalkCommand.instant) {
        playerPosRef.current.set(
          autoWalkCommand.targetX,
          CORRIDOR_BOUNDS.eyeHeight,
          autoWalkCommand.targetZ
        );
        yawRef.current = autoWalkCommand.targetYaw;
        pitchRef.current = 0;
        activeAutoWalkRef.current = null;
      } else {
        activeAutoWalkRef.current = autoWalkCommand;
      }
    }
  }, [autoWalkCommand]);

  useEffect(() => {
    if (resetCounter > 0) {
      playerPosRef.current.set(0, CORRIDOR_BOUNDS.eyeHeight, 3.4);
      yawRef.current = 0;
      pitchRef.current = 0;
      activeAutoWalkRef.current = null;
      warpElapsedRef.current = 0;
      warpDoneSentRef.current = false;
      lastBlockedDoorRef.current = null;
    }
  }, [resetCounter]);

  useEffect(() => {
    if (viewMode === "warp") {
      warpElapsedRef.current = 0;
      warpDoneSentRef.current = false;
      activeAutoWalkRef.current = null;
      if (effectsReduced) {
        warpDoneSentRef.current = true;
        onWarpFrame(0);
        onWarpComplete();
      }
    } else if (viewMode === "solar") {
      const activeCam = cameraRef.current;
      if (effectsReduced) {
        activeCam.position.set(0, 26, 76);
        activeCam.lookAt(0, 0, 0);
      } else {
        activeCam.position.set(0, 48, 102);
      }
    } else if (viewMode === "hall") {
      applyPerspectiveFov(cameraRef.current, 68);
      if (playerPosRef.current.z < -75.0) {
        playerPosRef.current.set(0, CORRIDOR_BOUNDS.eyeHeight, -73.0);
        yawRef.current = 0;
        pitchRef.current = 0;
      }
    }
  }, [viewMode, effectsReduced, onWarpFrame, onWarpComplete]);

  useEffect(() => {
    planetDragYawRef.current = 0;
    planetDragPitchRef.current = 0;
  }, [props.selectedBody]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const activeCam = cameraRef.current;

    fpsFramesRef.current += 1;
    fpsElapsedRef.current += delta;
    if (fpsElapsedRef.current >= 1) {
      const measured = Math.round(fpsFramesRef.current / fpsElapsedRef.current);
      props.onFpsSample(measured);
      fpsFramesRef.current = 0;
      fpsElapsedRef.current = 0;
    }

    const dragDelta = props.onConsumeDrag();

    if (props.viewMode === "warp") {
      if (props.effectsReduced) return;
      warpElapsedRef.current += dt;
      const t = Math.min(1, warpElapsedRef.current / 1.25);
      props.onWarpFrame(t);

      doorOpeningsRef.current.cupula = 1;
      const stretchFov = 68 + Math.sin(t * Math.PI * 0.72) * 62;
      applyPerspectiveFov(activeCam, stretchFov);

      activeCam.position.set(0, CORRIDOR_BOUNDS.eyeHeight, -74.5 - t * 8.5);
      activeCam.lookAt(0, 1.65, -110);

      if (t >= 1 && !warpDoneSentRef.current) {
        warpDoneSentRef.current = true;
        applyPerspectiveFov(activeCam, 50);
        props.onWarpComplete();
      }
      return;
    }

    if (props.viewMode === "solar") {
      applyPerspectiveFov(activeCam, 50);

      if (props.selectedBody) {
        const bodyCfg = CUPOLA_BODIES.find((b) => b.id === props.selectedBody)!;
        const targetPos = bodyWorldPosRef.current[props.selectedBody];

        planetDragYawRef.current += dragDelta.yaw;
        planetDragPitchRef.current = Math.max(
          -0.65,
          Math.min(0.65, planetDragPitchRef.current + dragDelta.pitch)
        );

        const focusDistance =
          props.selectedBody === "sol"
            ? 15.2
            : props.selectedBody === "saturno"
              ? 12.6
              : props.selectedBody === "terra"
                ? 7.2
                : bodyCfg.radiusVisual * 3.8 + 1.6;

        if (props.selectedBody === "sol") {
          desiredCamPos.set(
            focusDistance * 0.68,
            focusDistance * 0.28,
            focusDistance * 0.78
          );
        } else {
          tempVec.copy(targetPos).multiplyScalar(-1).normalize();
          const tangent = new THREE.Vector3(-tempVec.z, 0, tempVec.x);
          desiredCamPos
            .copy(targetPos)
            .addScaledVector(tempVec, focusDistance * 0.85)
            .addScaledVector(tangent, focusDistance * 0.42)
            .add(new THREE.Vector3(0, bodyCfg.radiusVisual * 0.9, 0));
        }

        if (props.effectsReduced) {
          activeCam.position.copy(desiredCamPos);
        } else {
          activeCam.position.lerp(desiredCamPos, Math.min(1, dt * 4.6));
        }
        lookTargetVec.copy(targetPos);
        activeCam.lookAt(lookTargetVec);
      } else {
        const drift = props.effectsReduced
          ? 0
          : Math.sin(state.clock.elapsedTime * 0.12) * 3.0;
        desiredCamPos.set(drift, 26, 76);
        if (props.effectsReduced) {
          activeCam.position.copy(desiredCamPos);
        } else {
          activeCam.position.lerp(desiredCamPos, Math.min(1, dt * 3.0));
        }
        activeCam.lookAt(0, 0, 0);
      }

      for (const body of CUPOLA_BODIES) {
        const worldPos = bodyWorldPosRef.current[body.id];
        tempVec.set(
          worldPos.x,
          worldPos.y + body.radiusVisual + 0.95,
          worldPos.z
        );
        tempVec.project(activeCam);

        if (tempVec.z > 1) {
          props.onProjectMarker(body.id, 0, 0, false);
        } else {
          const sx = (tempVec.x * 0.5 + 0.5) * size.width;
          const sy = (-tempVec.y * 0.5 + 0.5) * size.height;
          props.onProjectMarker(body.id, sx, sy, true);
        }
      }
      return;
    }

    applyPerspectiveFov(activeCam, 68);
    const input = props.inputRef.current;

    if (
      input.forward ||
      input.backward ||
      input.left ||
      input.right ||
      input.turnLeft ||
      input.turnRight
    ) {
      activeAutoWalkRef.current = null;
    }

    let nextX = playerPosRef.current.x;
    let nextZ = playerPosRef.current.z;
    let walking = false;

    const autoCmd = activeAutoWalkRef.current;
    if (autoCmd) {
      if (props.effectsReduced) {
        nextX = autoCmd.targetX;
        nextZ = autoCmd.targetZ;
        yawRef.current = autoCmd.targetYaw;
        pitchRef.current = 0;
        activeAutoWalkRef.current = null;
        if (autoCmd.stationId === "cupula") {
          props.onRequestWarp();
          return;
        }
      } else {
        const dz = autoCmd.targetZ - playerPosRef.current.z;
        const desiredX = Math.abs(dz) > 2.2 ? 0 : autoCmd.targetX;
        const dx = desiredX - playerPosRef.current.x;
        const dist = Math.hypot(dx, dz);

        if (dist > 0.18) {
          walking = true;
          const travelSpeed = Math.abs(dz) > 12 ? 12.5 : 6.4;
          const step = Math.min(dist, travelSpeed * dt);
          nextX += (dx / dist) * step;
          nextZ += (dz / dist) * step;
          const travelYaw = Math.atan2(-dx, -dz);
          yawRef.current +=
            wrapAngleDelta(yawRef.current, travelYaw) * Math.min(1, dt * 6);
        } else {
          nextX = autoCmd.targetX;
          nextZ = autoCmd.targetZ;
          const yawErr = wrapAngleDelta(yawRef.current, autoCmd.targetYaw);
          yawRef.current += yawErr * Math.min(1, dt * 7);
          pitchRef.current *= Math.max(0, 1 - dt * 6);

          if (Math.abs(yawErr) < 0.04) {
            yawRef.current = autoCmd.targetYaw;
            activeAutoWalkRef.current = null;
            if (autoCmd.stationId === "cupula") {
              props.onRequestWarp();
              return;
            }
          }
        }
      }
    } else {
      if (input.turnLeft) yawRef.current += CORRIDOR_BOUNDS.turnSpeed * dt;
      if (input.turnRight) yawRef.current -= CORRIDOR_BOUNDS.turnSpeed * dt;

      yawRef.current += dragDelta.yaw;
      pitchRef.current = Math.max(
        CORRIDOR_BOUNDS.minPitch,
        Math.min(CORRIDOR_BOUNDS.maxPitch, pitchRef.current + dragDelta.pitch)
      );

      const moveF = (input.forward ? 1 : 0) - (input.backward ? 1 : 0);
      const moveS = (input.right ? 1 : 0) - (input.left ? 1 : 0);

      if (moveF !== 0 || moveS !== 0) {
        walking = true;
        const speed = input.sprint
          ? CORRIDOR_BOUNDS.sprintSpeed
          : CORRIDOR_BOUNDS.walkSpeed;
        const len = Math.hypot(moveF, moveS);
        const nf = moveF / len;
        const ns = moveS / len;

        const sinY = Math.sin(yawRef.current);
        const cosY = Math.cos(yawRef.current);
        nextX += (-sinY * nf + cosY * ns) * speed * dt;
        nextZ += (-cosY * nf - sinY * ns) * speed * dt;
      }
    }

    const doorStep = props.effectsReduced ? 1 : Math.min(1, dt * 5.2);
    for (const door of SHIP_DOORS) {
      const forced =
        Boolean(activeAutoWalkRef.current) &&
        (!door.isFinalDoor ||
          activeAutoWalkRef.current?.stationId === "cupula");
      const target = computeDoorTarget(nextZ, door, forced);
      const nextOpen =
        doorOpeningsRef.current[door.id] +
        (target - doorOpeningsRef.current[door.id]) * doorStep;
      doorOpeningsRef.current[door.id] = nextOpen;

      const meshPair = doorRefs.current[door.id];
      const slide = nextOpen * 1.44;
      if (meshPair.left) meshPair.left.position.x = -0.79 - slide;
      if (meshPair.right) meshPair.right.position.x = 0.79 + slide;
      if (meshPair.led) {
        meshPair.led.color.copy(
          nextOpen >= door.blockThreshold ? colorOpen : colorLocked
        );
      }
    }

    const allowFinalPass =
      doorOpeningsRef.current.cupula >= SHIP_DOORS[2].blockThreshold;
    const clamped = clampCorridorPosition(
      playerPosRef.current.z,
      nextX,
      nextZ,
      doorOpeningsRef.current,
      allowFinalPass
    );

    if (clamped.blockedByDoorId !== lastBlockedDoorRef.current) {
      lastBlockedDoorRef.current = clamped.blockedByDoorId;
      const doorSpec = SHIP_DOORS.find((d) => d.id === clamped.blockedByDoorId);
      props.onDoorBlocked(doorSpec ? doorSpec.label : null);
    }

    playerPosRef.current.x = clamped.x;
    playerPosRef.current.z = clamped.z;

    if (clamped.z < -76.6 && allowFinalPass) {
      props.onRequestWarp();
      return;
    }

    const bucket = Math.round(clamped.z / 8);
    if (bucket !== lastZoneBucketRef.current) {
      lastZoneBucketRef.current = bucket;
      setPlayerZoneZ(clamped.z);
    }

    if (walking && !props.effectsReduced) {
      bobPhaseRef.current += dt * 9.0;
    }
    const bobOffset =
      walking && !props.effectsReduced
        ? Math.sin(bobPhaseRef.current) * 0.024
        : 0;

    activeCam.position.set(
      playerPosRef.current.x,
      CORRIDOR_BOUNDS.eyeHeight + bobOffset,
      playerPosRef.current.z
    );
    activeCam.rotation.order = "YXZ";
    activeCam.rotation.y = yawRef.current;
    activeCam.rotation.x = pitchRef.current;

    if (followLightRef.current) {
      followLightRef.current.position.set(
        playerPosRef.current.x * 0.35,
        3.15,
        playerPosRef.current.z - 2.4
      );
    }

    if (beaconMatRef.current) {
      const pulse =
        props.solarAlert.severity === "storm" && !props.effectsReduced
          ? 1.3 + Math.sin(state.clock.elapsedTime * 6.0) * 0.9
          : 1.4;
      beaconMatRef.current.emissiveIntensity = pulse;
    }

    const activeStation = findActiveStation(clamped.x, clamped.z);
    const activeId = activeStation?.id ?? null;
    if (activeId !== lastStationRef.current) {
      lastStationRef.current = activeId;
      props.onStationProximityChange(activeId);
    }

    const nearFinal = clamped.z < -73.0;
    if (nearFinal !== lastNearFinalDoorRef.current) {
      lastNearFinalDoorRef.current = nearFinal;
      props.onNearFinalDoorChange(nearFinal);
    }
  });

  return (
    <>
      <color
        attach="background"
        args={[props.viewMode === "solar" ? "#120F33" : "#17143A"]}
      />
      {props.viewMode === "hall" && (
        <fogExp2 attach="fog" args={["#1A1742", 0.008]} />
      )}

      <Stars
        radius={180}
        depth={65}
        count={props.liteMode ? 1200 : 2800}
        factor={3.6}
        saturation={0.35}
        fade
        speed={0}
      />

      <CorridorArchitecture
        visible={props.viewMode !== "solar"}
        solarAlert={props.solarAlert}
        asteroidCount={props.asteroidCount}
        flareCount={props.flareCount}
        quizCelebrationNonce={props.quizCelebrationNonce}
        playerZoneZ={playerZoneZ}
        onRegisterDoorPart={registerDoorPart}
        beaconMatRef={beaconMatRef}
        followLightRef={followLightRef}
        planetTextures={planetTextures}
        atlas={atlas}
        liteMode={props.liteMode}
        effectsReduced={props.effectsReduced}
      />

      <CupolaSolarSystem
        visible={props.viewMode === "solar"}
        selectedBody={props.selectedBody}
        solarAlert={props.solarAlert}
        hasActiveCme={props.hasActiveCme}
        liteMode={props.liteMode}
        effectsReduced={props.effectsReduced}
        planetTextures={planetTextures}
        toonGradient={atlas.toonGradient}
        planetDragYawRef={planetDragYawRef}
        planetDragPitchRef={planetDragPitchRef}
        bodyWorldPosRef={bodyWorldPosRef}
        onSelectBody={props.onSelectBody}
      />
    </>
  );
}

export function NaveVerticalSliceScene(props: NaveVerticalSliceSceneProps) {
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <Canvas
      className="h-full w-full touch-none select-none"
      dpr={props.liteMode ? [1, 1.2] : [1, 1.5]}
      frameloop={tabHidden ? "never" : "always"}
      camera={{
        position: [0, CORRIDOR_BOUNDS.eyeHeight, 3.4],
        fov: 68,
        near: 0.1,
        far: 360,
      }}
      gl={{
        antialias: !props.liteMode,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      onCreated={({ gl }) => {
        const handleLost = (e: Event) => {
          e.preventDefault();
          props.onWebglError();
        };
        gl.domElement.addEventListener("webglcontextlost", handleLost);
      }}
      aria-label={
        props.viewMode === "solar"
          ? "Cúpula ilustrada em estilo desenho com Sol, 8 planetas e Lua em 3D"
          : "Interior 3D ilustrado em estilo desenho da Nave Cosmos com 12 modelos oficiais da NASA"
      }
    >
      <NaveDirector {...props} />
    </Canvas>
  );
}

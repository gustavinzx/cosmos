"use client";

import { Stars } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import * as THREE from "three";
import {
  clampCorridorPosition,
  computeDoorTarget,
  CORRIDOR_BOUNDS,
  findActiveStation,
  N1_CUPOLA_BODIES,
  N1_DOORS,
  type CupolaBodyId,
  type NaveStationId,
  type NaveViewMode,
  type SolarAlertState,
} from "@/lib/nave/vertical-slice";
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
  targetZ: number;
  targetYaw: number;
  stationId: NaveStationId | "cupula";
  nonce: number;
}

interface NaveVerticalSliceSceneProps {
  viewMode: NaveViewMode;
  selectedBody: CupolaBodyId | null;
  liteMode: boolean;
  effectsReduced: boolean;
  solarAlert: SolarAlertState;
  hasActiveCme: boolean;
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

function applyPerspectiveFov(cam: THREE.Camera, nextFov: number) {
  const persp = cam as THREE.PerspectiveCamera;
  if (typeof persp.fov === "number" && Math.abs(persp.fov - nextFov) > 0.05) {
    persp.fov = nextFov;
    persp.updateProjectionMatrix();
  }
}

function createSignTexture(
  title: string,
  subtitle: string,
  accentColor = "#FF7A4D"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#100E26";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(214, 212, 236, 0.24)";
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

    ctx.fillStyle = accentColor;
    ctx.fillRect(28, 36, 10, canvas.height - 72);

    ctx.fillStyle = "#9693B5";
    ctx.font = "600 22px monospace";
    ctx.fillText(subtitle.toUpperCase(), 58, 72);

    ctx.fillStyle = "#F4F3FF";
    ctx.font = "700 44px sans-serif";
    ctx.fillText(title, 58, 134);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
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

function wrapAngleDelta(current: number, target: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

interface CorridorStageProps {
  visible: boolean;
  solarAlert: SolarAlertState;
  door1LeftRef: MutableRefObject<THREE.Mesh | null>;
  door1RightRef: MutableRefObject<THREE.Mesh | null>;
  door2LeftRef: MutableRefObject<THREE.Mesh | null>;
  door2RightRef: MutableRefObject<THREE.Mesh | null>;
  hojeMiniGroupRef: MutableRefObject<THREE.Group | null>;
  beaconMatRef: MutableRefObject<THREE.MeshStandardMaterial | null>;
  liteMode: boolean;
}

function CorridorArchitecture({
  visible,
  solarAlert,
  door1LeftRef,
  door1RightRef,
  door2LeftRef,
  door2RightRef,
  hojeMiniGroupRef,
  beaconMatRef,
  liteMode,
}: CorridorStageProps) {
  const textures = useMemo(() => {
    const hojeSign = createSignTexture(
      "Hoje no espaço",
      "Estação 01 · Bombordo · Telemetria",
      "#FF7A4D"
    );
    const ponteSign = createSignTexture(
      "Ponte de Comando",
      "Convés 00 · Nave Cosmos",
      "#7DD3FC"
    );
    const cupulaSign = createSignTexture(
      "Cúpula · Sistema Solar",
      "Comporta Final · Salto de Dobra",
      "#FF7A4D"
    );
    return { hojeSign, ponteSign, cupulaSign };
  }, []);

  useEffect(() => {
    return () => {
      textures.hojeSign.dispose();
      textures.ponteSign.dispose();
      textures.cupulaSign.dispose();
    };
  }, [textures]);

  const beaconColor =
    solarAlert.severity === "storm"
      ? "#F87171"
      : solarAlert.severity === "elevated"
        ? "#FACC15"
        : "#4ADE80";

  const ribZPositions = [-14, -10, -6, -2, 2, 5];
  const floorJoints = [-14, -12, -10, -8, -6, -4, -2, 0, 2, 4];

  return (
    <group visible={visible}>
      {/* Iluminação interna estilo estúdio estilizado */}
      <ambientLight intensity={1.15} color="#B8B6DF" />
      <directionalLight position={[2, 5, 4]} intensity={1.1} color="#F2F1FF" />
      <pointLight
        position={[0, 3.3, 1.8]}
        intensity={2.6}
        distance={14}
        color="#7DD3FC"
      />
      <pointLight
        position={[0, 3.2, -2.5]}
        intensity={2.2}
        distance={12}
        color="#9EB2F5"
      />
      <pointLight
        position={[-1.4, 3.1, -7.0]}
        intensity={2.6}
        distance={13}
        color="#D8DCFF"
      />
      <pointLight
        position={[0, 3.1, -13.0]}
        intensity={2.4}
        distance={12}
        color="#FF9E77"
      />

      {/* Piso principal + faixa guia em Ignição (#FF7A4D) */}
      <mesh
        position={[0, 0, -5]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow={!liteMode}
      >
        <planeGeometry args={[8.4, 23]} />
        <meshStandardMaterial
          color="#161436"
          roughness={0.72}
          metalness={0.32}
        />
      </mesh>
      <mesh position={[0, 0.008, -5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.14, 21.5]} />
        <meshBasicMaterial color="#FF7A4D" />
      </mesh>
      <mesh position={[-3.3, 0.012, -5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.35, 22]} />
        <meshStandardMaterial
          color="#1C1A3E"
          roughness={0.65}
          metalness={0.4}
        />
      </mesh>
      <mesh position={[3.3, 0.012, -5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.35, 22]} />
        <meshStandardMaterial
          color="#1C1A3E"
          roughness={0.65}
          metalness={0.4}
        />
      </mesh>

      {/* Juntas transversais no piso */}
      {floorJoints.map((z) => (
        <mesh key={z} position={[0, 0.004, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[7.4, 0.05]} />
          <meshBasicMaterial color="#272550" />
        </mesh>
      ))}

      {/* Teto + tiras luminosas longitudinais */}
      <mesh position={[0, 4.0, -5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.4, 23]} />
        <meshStandardMaterial
          color="#0D0C22"
          roughness={0.85}
          metalness={0.25}
        />
      </mesh>
      {([-1.6, 1.6] as const).map((x) => (
        <mesh key={x} position={[x, 3.92, -5]}>
          <boxGeometry args={[0.09, 0.05, 21]} />
          <meshBasicMaterial color="#9BB6F0" />
        </mesh>
      ))}
      {([-2.7, 2.7] as const).map((x) => (
        <mesh key={x} position={[x, 3.66, -5]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 22, 10]} />
          <meshStandardMaterial
            color="#23214A"
            roughness={0.45}
            metalness={0.6}
          />
        </mesh>
      ))}

      {/* Parede Bombordo (-X) com janela aberta na altura da Estação Hoje (z=-7) */}
      <mesh position={[-4.0, 2.0, 2.0]}>
        <boxGeometry args={[0.25, 4.0, 9.0]} />
        <meshStandardMaterial
          color="#201E4A"
          roughness={0.55}
          metalness={0.38}
        />
      </mesh>
      <mesh position={[-4.0, 2.0, -12.6]}>
        <boxGeometry args={[0.25, 4.0, 6.8]} />
        <meshStandardMaterial
          color="#201E4A"
          roughness={0.55}
          metalness={0.38}
        />
      </mesh>
      {/* Peitoril e verga da janela da Estação 01 (z=-7, vão [-9.2..-4.8]) */}
      <mesh position={[-4.0, 0.55, -7.0]}>
        <boxGeometry args={[0.28, 1.1, 4.6]} />
        <meshStandardMaterial
          color="#161534"
          roughness={0.65}
          metalness={0.38}
        />
      </mesh>
      <mesh position={[-4.0, 3.45, -7.0]}>
        <boxGeometry args={[0.28, 1.1, 4.6]} />
        <meshStandardMaterial
          color="#161534"
          roughness={0.65}
          metalness={0.38}
        />
      </mesh>
      {/* Moldura laranja da janela externa de Hoje */}
      <mesh position={[-3.86, 1.12, -7.0]}>
        <boxGeometry args={[0.08, 0.06, 4.4]} />
        <meshBasicMaterial color="#FF7A4D" />
      </mesh>
      {/* Corpo celeste iluminado visto fora da janela Bombordo */}
      <group position={[-11.5, 1.9, -7.2]}>
        <mesh>
          <sphereGeometry args={[2.6, 32, 32]} />
          <meshStandardMaterial
            color="#D97E4A"
            roughness={0.78}
            metalness={0.05}
          />
        </mesh>
        <mesh scale={1.12}>
          <sphereGeometry args={[2.6, 24, 24]} />
          <meshBasicMaterial
            color="#FF9D66"
            transparent
            opacity={0.14}
            side={THREE.BackSide}
          />
        </mesh>
      </group>

      {/* Parede Estibordo (+X) contínua neste corte N1 */}
      <mesh position={[4.0, 2.0, -5.0]}>
        <boxGeometry args={[0.25, 4.0, 23.0]} />
        <meshStandardMaterial
          color="#201E4A"
          roughness={0.55}
          metalness={0.38}
        />
      </mesh>
      {/* Parede traseira da Ponte (z=+6) */}
      <mesh position={[0, 2.0, 6.0]}>
        <boxGeometry args={[8.4, 4.0, 0.3]} />
        <meshStandardMaterial
          color="#111027"
          roughness={0.75}
          metalness={0.35}
        />
      </mesh>
      {/* Antepara final envolvendo a Porta 2 (z=-15.1) */}
      <mesh position={[-2.9, 2.0, -15.15]}>
        <boxGeometry args={[2.6, 4.0, 0.35]} />
        <meshStandardMaterial
          color="#141332"
          roughness={0.6}
          metalness={0.42}
        />
      </mesh>
      <mesh position={[2.9, 2.0, -15.15]}>
        <boxGeometry args={[2.6, 4.0, 0.35]} />
        <meshStandardMaterial
          color="#141332"
          roughness={0.6}
          metalness={0.42}
        />
      </mesh>
      <mesh position={[0, 3.45, -15.15]}>
        <boxGeometry args={[3.4, 1.1, 0.35]} />
        <meshStandardMaterial
          color="#141332"
          roughness={0.6}
          metalness={0.42}
        />
      </mesh>

      {/* Vigas/arcos estruturais a cada 4u */}
      {ribZPositions.map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh position={[-3.82, 2.0, 0]}>
            <boxGeometry args={[0.22, 4.0, 0.3]} />
            <meshStandardMaterial
              color="#1F1D42"
              roughness={0.55}
              metalness={0.45}
            />
          </mesh>
          <mesh position={[3.82, 2.0, 0]}>
            <boxGeometry args={[0.22, 4.0, 0.3]} />
            <meshStandardMaterial
              color="#1F1D42"
              roughness={0.55}
              metalness={0.45}
            />
          </mesh>
          <mesh position={[0, 3.86, 0]}>
            <boxGeometry args={[7.86, 0.24, 0.3]} />
            <meshStandardMaterial
              color="#1F1D42"
              roughness={0.55}
              metalness={0.45}
            />
          </mesh>
        </group>
      ))}

      {/* Ponte de Comando: console lateral direito e letreiro */}
      <group position={[1.55, 0, 1.8]} rotation={[0, -0.45, 0]}>
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[1.2, 1.1, 0.55]} />
          <meshStandardMaterial
            color="#1C1B3D"
            roughness={0.48}
            metalness={0.48}
          />
        </mesh>
        <mesh position={[0, 1.13, 0.04]} rotation={[-0.35, 0, 0]}>
          <boxGeometry args={[1.05, 0.05, 0.42]} />
          <meshBasicMaterial color="#7DD3FC" />
        </mesh>
      </group>
      <mesh position={[0, 3.18, -0.35]}>
        <planeGeometry args={[1.95, 0.48]} />
        <meshBasicMaterial map={textures.ponteSign} />
      </mesh>

      {/* Estação 01 — Hoje no espaço (Bombordo x=-2.75, z=-7.0) */}
      <group position={[-2.75, 0, -7.0]}>
        {/* Pedestal */}
        <mesh position={[0, 0.52, 0]}>
          <cylinderGeometry args={[0.56, 0.72, 1.04, 24]} />
          <meshStandardMaterial
            color="#1B193D"
            roughness={0.45}
            metalness={0.55}
          />
        </mesh>
        <mesh position={[0, 1.06, 0]}>
          <cylinderGeometry args={[0.58, 0.58, 0.04, 24]} />
          <meshBasicMaterial color="#7DD3FC" />
        </mesh>

        {/* Miniatura orbital giratória Terra + Lua/satélite */}
        <group ref={hojeMiniGroupRef} position={[0, 1.62, 0]}>
          <mesh>
            <sphereGeometry args={[0.32, 24, 24]} />
            <meshStandardMaterial
              color="#3C8CE7"
              roughness={0.52}
              metalness={0.12}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2.2, 0.25, 0]}>
            <torusGeometry args={[0.58, 0.012, 8, 48]} />
            <meshBasicMaterial color="#FF7A4D" />
          </mesh>
          <mesh position={[0.58, 0.08, 0]}>
            <sphereGeometry args={[0.075, 16, 16]} />
            <meshStandardMaterial color="#D6D4EC" roughness={0.8} />
          </mesh>
        </group>

        {/* Luz de alerta solar ligada aos dados reais do DONKI/NOAA */}
        <group position={[0, 1.15, 0.78]}>
          <mesh>
            <cylinderGeometry args={[0.11, 0.14, 0.22, 16]} />
            <meshStandardMaterial
              color="#23214A"
              roughness={0.4}
              metalness={0.6}
            />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <sphereGeometry args={[0.095, 16, 16]} />
            <meshStandardMaterial
              ref={beaconMatRef}
              color={beaconColor}
              emissive={beaconColor}
              emissiveIntensity={1.6}
              roughness={0.25}
            />
          </mesh>
        </group>

        {/* Letreiro da Estação 01 */}
        <mesh position={[0.15, 2.75, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[2.7, 0.68]} />
          <meshBasicMaterial map={textures.hojeSign} />
        </mesh>
      </group>

      {/* PORTA 1 · Eclusa da Ponte (z = -2.0) */}
      <group position={[0, 0, -2.0]}>
        <mesh position={[-2.9, 2.0, 0]}>
          <boxGeometry args={[2.6, 4.0, 0.3]} />
          <meshStandardMaterial
            color="#171535"
            roughness={0.58}
            metalness={0.4}
          />
        </mesh>
        <mesh position={[2.9, 2.0, 0]}>
          <boxGeometry args={[2.6, 4.0, 0.3]} />
          <meshStandardMaterial
            color="#171535"
            roughness={0.58}
            metalness={0.4}
          />
        </mesh>
        <mesh position={[0, 3.45, 0]}>
          <boxGeometry args={[3.4, 1.1, 0.3]} />
          <meshStandardMaterial
            color="#171535"
            roughness={0.58}
            metalness={0.4}
          />
        </mesh>
        {/* Moldura Ignição */}
        <mesh position={[-1.62, 1.48, 0.18]}>
          <boxGeometry args={[0.08, 2.95, 0.08]} />
          <meshBasicMaterial color="#FF7A4D" />
        </mesh>
        <mesh position={[1.62, 1.48, 0.18]}>
          <boxGeometry args={[0.08, 2.95, 0.08]} />
          <meshBasicMaterial color="#FF7A4D" />
        </mesh>
        <mesh position={[0, 2.96, 0.18]}>
          <boxGeometry args={[3.32, 0.08, 0.08]} />
          <meshBasicMaterial color="#FF7A4D" />
        </mesh>
        {/* Folhas deslizantes */}
        <mesh ref={door1LeftRef} position={[-0.78, 1.45, 0]}>
          <boxGeometry args={[1.58, 2.9, 0.14]} />
          <meshStandardMaterial
            color="#1E1C44"
            roughness={0.42}
            metalness={0.62}
          />
        </mesh>
        <mesh ref={door1RightRef} position={[0.78, 1.45, 0]}>
          <boxGeometry args={[1.58, 2.9, 0.14]} />
          <meshStandardMaterial
            color="#1E1C44"
            roughness={0.42}
            metalness={0.62}
          />
        </mesh>
      </group>

      {/* PORTA 2 · Cúpula · Sistema Solar (z = -15.0) */}
      <group position={[0, 0, -15.0]}>
        <mesh position={[-1.62, 1.48, 0.22]}>
          <boxGeometry args={[0.1, 2.98, 0.1]} />
          <meshBasicMaterial color="#FF7A4D" />
        </mesh>
        <mesh position={[1.62, 1.48, 0.22]}>
          <boxGeometry args={[0.1, 2.98, 0.1]} />
          <meshBasicMaterial color="#FF7A4D" />
        </mesh>
        <mesh position={[0, 2.98, 0.22]}>
          <boxGeometry args={[3.34, 0.1, 0.1]} />
          <meshBasicMaterial color="#FF7A4D" />
        </mesh>
        {/* Letreiro luminoso da Cúpula */}
        <mesh position={[0, 3.45, 0.2]}>
          <planeGeometry args={[3.1, 0.78]} />
          <meshBasicMaterial map={textures.cupulaSign} />
        </mesh>
        <mesh ref={door2LeftRef} position={[-0.78, 1.45, 0]}>
          <boxGeometry args={[1.58, 2.9, 0.16]} />
          <meshStandardMaterial
            color="#231D3D"
            roughness={0.38}
            metalness={0.65}
          />
        </mesh>
        <mesh ref={door2RightRef} position={[0.78, 1.45, 0]}>
          <boxGeometry args={[1.58, 2.9, 0.16]} />
          <meshStandardMaterial
            color="#231D3D"
            roughness={0.38}
            metalness={0.65}
          />
        </mesh>
      </group>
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
  planetDragYawRef,
  planetDragPitchRef,
  bodyWorldPosRef,
  onSelectBody,
}: CupolaSolarProps) {
  const { camera } = useThree();

  const solGroupRef = useRef<THREE.Group>(null);
  const terraGroupRef = useRef<THREE.Group>(null);
  const marteGroupRef = useRef<THREE.Group>(null);
  const saturnoGroupRef = useRef<THREE.Group>(null);

  const solSpinRef = useRef<THREE.Mesh>(null);
  const terraSpinRef = useRef<THREE.Mesh>(null);
  const marteSpinRef = useRef<THREE.Mesh>(null);
  const saturnoSpinRef = useRef<THREE.Group>(null);
  const coronaMeshRef = useRef<THREE.Mesh>(null);

  const sunMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const coronaMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const earthMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const earthAtmoMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const marsAtmoMatRef = useRef<THREE.ShaderMaterial | null>(null);

  const orbitAnglesRef = useRef<Record<CupolaBodyId, number>>({
    sol: 0,
    terra: N1_CUPOLA_BODIES[1].initialAngleRad,
    marte: N1_CUPOLA_BODIES[2].initialAngleRad,
    saturno: N1_CUPOLA_BODIES[3].initialAngleRad,
  });

  const textures = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const loadSrgb = (url: string) => {
      const tex = loader.load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };
    return {
      earthDay: loadSrgb("/textures/earth.jpg"),
      earthClouds: loader.load("/textures/earth_clouds.jpg"),
      mars: loadSrgb("/textures/mars.jpg"),
      saturn: loadSrgb("/textures/saturn.jpg"),
      saturnRings: loadSrgb("/textures/saturn_ring_alpha.png"),
    };
  }, []);

  const ringGeom = useMemo(() => createRadialRingGeometry(3.35, 6.2, 96), []);
  const orbitGeoms = useMemo(
    () => ({
      terra: createOrbitLineGeometry(12.0),
      marte: createOrbitLineGeometry(18.5),
      saturno: createOrbitLineGeometry(27.5),
    }),
    []
  );

  useEffect(() => {
    return () => {
      textures.earthDay.dispose();
      textures.earthClouds.dispose();
      textures.mars.dispose();
      textures.saturn.dispose();
      textures.saturnRings.dispose();
      ringGeom.dispose();
      orbitGeoms.terra.dispose();
      orbitGeoms.marte.dispose();
      orbitGeoms.saturno.dispose();
    };
  }, [textures, ringGeom, orbitGeoms]);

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
      uDayMap: { value: textures.earthDay },
      uCloudMap: { value: textures.earthClouds },
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(-1, 0, 0) },
      uHighlight: { value: 0 },
    }),
    [textures]
  );
  const earthAtmoUniforms = useMemo(
    () => ({
      uSunDir: { value: new THREE.Vector3(-1, 0, 0) },
      uColor: { value: new THREE.Color("#52C5FF") },
      uIntensity: { value: 0.85 },
      uPower: { value: 3.1 },
    }),
    []
  );
  const marsAtmoUniforms = useMemo(
    () => ({
      uSunDir: { value: new THREE.Vector3(-1, 0, 0) },
      uColor: { value: new THREE.Color("#F4A27E") },
      uIntensity: { value: 0.45 },
      uPower: { value: 3.4 },
    }),
    []
  );

  const tmpSunDir = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (!visible) return;
    const dt = Math.min(delta, 0.05);
    const orbitPaused = Boolean(selectedBody) || effectsReduced;

    if (!orbitPaused) {
      orbitAnglesRef.current.terra += N1_CUPOLA_BODIES[1].orbitalSpeed * dt;
      orbitAnglesRef.current.marte += N1_CUPOLA_BODIES[2].orbitalSpeed * dt;
      orbitAnglesRef.current.saturno += N1_CUPOLA_BODIES[3].orbitalSpeed * dt;
    }

    const posTerra = bodyWorldPosRef.current.terra;
    posTerra.set(
      Math.cos(orbitAnglesRef.current.terra) * 12.0,
      0,
      Math.sin(orbitAnglesRef.current.terra) * 12.0
    );
    const posMarte = bodyWorldPosRef.current.marte;
    posMarte.set(
      Math.cos(orbitAnglesRef.current.marte) * 18.5,
      0,
      Math.sin(orbitAnglesRef.current.marte) * 18.5
    );
    const posSaturno = bodyWorldPosRef.current.saturno;
    posSaturno.set(
      Math.cos(orbitAnglesRef.current.saturno) * 27.5,
      0,
      Math.sin(orbitAnglesRef.current.saturno) * 27.5
    );

    terraGroupRef.current?.position.copy(posTerra);
    marteGroupRef.current?.position.copy(posMarte);
    saturnoGroupRef.current?.position.copy(posSaturno);

    // Rotação natural ou controlada pelo arraste quando em foco
    const autoSpin = effectsReduced ? 0 : dt;
    if (solSpinRef.current) {
      if (selectedBody === "sol") {
        solSpinRef.current.rotation.y = planetDragYawRef.current;
        solSpinRef.current.rotation.x = planetDragPitchRef.current;
      } else {
        solSpinRef.current.rotation.y += 0.04 * autoSpin;
      }
    }
    if (terraSpinRef.current) {
      if (selectedBody === "terra") {
        terraSpinRef.current.rotation.y = planetDragYawRef.current;
        terraSpinRef.current.rotation.x = planetDragPitchRef.current;
      } else {
        terraSpinRef.current.rotation.y += 0.24 * autoSpin;
      }
    }
    if (marteSpinRef.current) {
      if (selectedBody === "marte") {
        marteSpinRef.current.rotation.y = planetDragYawRef.current;
        marteSpinRef.current.rotation.x = planetDragPitchRef.current;
      } else {
        marteSpinRef.current.rotation.y += 0.23 * autoSpin;
      }
    }
    if (saturnoSpinRef.current) {
      if (selectedBody === "saturno") {
        saturnoSpinRef.current.rotation.y = planetDragYawRef.current;
        saturnoSpinRef.current.rotation.x = planetDragPitchRef.current;
      } else {
        saturnoSpinRef.current.rotation.y += 0.35 * autoSpin;
      }
    }

    // Billboard suave na corona solar
    if (coronaMeshRef.current) {
      coronaMeshRef.current.quaternion.copy(camera.quaternion);
    }

    // Atualiza uniforms via refs (React 19 strict-safe)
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
      tmpSunDir.copy(posTerra).multiplyScalar(-1).normalize();
      earthMatRef.current.uniforms.uSunDir.value.copy(tmpSunDir);
      earthMatRef.current.uniforms.uHighlight.value =
        selectedBody === "terra" ? 0.65 : 0;
    }
    if (earthAtmoMatRef.current) {
      tmpSunDir.copy(posTerra).multiplyScalar(-1).normalize();
      earthAtmoMatRef.current.uniforms.uSunDir.value.copy(tmpSunDir);
    }
    if (marsAtmoMatRef.current) {
      tmpSunDir.copy(posMarte).multiplyScalar(-1).normalize();
      marsAtmoMatRef.current.uniforms.uSunDir.value.copy(tmpSunDir);
    }
  });

  const segments = liteMode ? 32 : 52;

  return (
    <group visible={visible}>
      <ambientLight intensity={0.28} color="#8B9CD8" />
      <pointLight
        position={[0, 0, 0]}
        intensity={3.6}
        distance={160}
        decay={0.18}
        color="#FFF3DF"
      />

      {/* Linhas orbitais */}
      {(
        [
          { id: "terra", geom: orbitGeoms.terra },
          { id: "marte", geom: orbitGeoms.marte },
          { id: "saturno", geom: orbitGeoms.saturno },
        ] as const
      ).map(({ id, geom }) => {
        const isFocused = selectedBody === id;
        const dimOthers = Boolean(selectedBody) && !isFocused;
        return (
          <lineLoop key={id} geometry={geom}>
            <lineBasicMaterial
              color={isFocused ? "#FF7A4D" : "#5D6599"}
              transparent
              opacity={isFocused ? 0.92 : dimOthers ? 0.14 : 0.36}
            />
          </lineLoop>
        );
      })}

      {/* SOL */}
      <group ref={solGroupRef} position={[0, 0, 0]}>
        <mesh
          ref={solSpinRef}
          onClick={(e) => {
            e.stopPropagation();
            onSelectBody("sol");
          }}
        >
          <sphereGeometry args={[4.4, segments, segments]} />
          <shaderMaterial
            ref={sunMatRef}
            vertexShader={SUN_SURFACE_VERTEX_SHADER}
            fragmentShader={SUN_SURFACE_FRAGMENT_SHADER}
            uniforms={sunUniforms}
          />
        </mesh>
        <mesh ref={coronaMeshRef}>
          <planeGeometry args={[15.5, 15.5]} />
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

      {/* TERRA */}
      <group ref={terraGroupRef}>
        <group rotation={[0, 0, THREE.MathUtils.degToRad(23.44)]}>
          <mesh
            ref={terraSpinRef}
            onClick={(e) => {
              e.stopPropagation();
              onSelectBody("terra");
            }}
          >
            <sphereGeometry args={[1.55, segments, segments]} />
            <shaderMaterial
              ref={earthMatRef}
              vertexShader={EARTH_REAL_VERTEX_SHADER}
              fragmentShader={EARTH_REAL_FRAGMENT_SHADER}
              uniforms={earthUniforms}
            />
          </mesh>
          <mesh scale={1.07}>
            <sphereGeometry args={[1.55, 32, 32]} />
            <shaderMaterial
              ref={earthAtmoMatRef}
              vertexShader={PLANET_ATMO_VERTEX_SHADER}
              fragmentShader={PLANET_ATMO_FRAGMENT_SHADER}
              uniforms={earthAtmoUniforms}
              transparent
              depthWrite={false}
              side={THREE.BackSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      </group>

      {/* MARTE */}
      <group ref={marteGroupRef}>
        <group rotation={[0, 0, THREE.MathUtils.degToRad(25.19)]}>
          <mesh
            ref={marteSpinRef}
            onClick={(e) => {
              e.stopPropagation();
              onSelectBody("marte");
            }}
          >
            <sphereGeometry args={[1.12, segments, segments]} />
            <meshStandardMaterial
              map={textures.mars}
              roughness={0.86}
              metalness={0.05}
            />
          </mesh>
          <mesh scale={1.06}>
            <sphereGeometry args={[1.12, 24, 24]} />
            <shaderMaterial
              ref={marsAtmoMatRef}
              vertexShader={PLANET_ATMO_VERTEX_SHADER}
              fragmentShader={PLANET_ATMO_FRAGMENT_SHADER}
              uniforms={marsAtmoUniforms}
              transparent
              depthWrite={false}
              side={THREE.BackSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      </group>

      {/* SATURNO */}
      <group ref={saturnoGroupRef}>
        <group rotation={[0, 0, THREE.MathUtils.degToRad(26.73)]}>
          <group ref={saturnoSpinRef}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelectBody("saturno");
              }}
            >
              <sphereGeometry args={[2.65, segments, segments]} />
              <meshStandardMaterial
                map={textures.saturn}
                roughness={0.78}
                metalness={0.06}
              />
            </mesh>
            <mesh
              geometry={ringGeom}
              rotation={[-Math.PI / 2, 0, 0]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectBody("saturno");
              }}
            >
              <meshStandardMaterial
                map={textures.saturnRings}
                transparent
                alphaTest={0.04}
                roughness={0.88}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

function NaveDirector(props: NaveVerticalSliceSceneProps) {
  const { camera, size } = useThree();
  const cameraRef = useRef<THREE.Camera>(camera);
  useEffect(() => {
    cameraRef.current = camera;
  }, [camera]);

  // Estado imperativo do corredor sem causar re-renders a 60fps
  const playerPosRef = useRef(
    new THREE.Vector3(0, CORRIDOR_BOUNDS.eyeHeight, 3.4)
  );
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const bobPhaseRef = useRef(0);

  const door1OpenRef = useRef(0);
  const door2OpenRef = useRef(0);
  const door1LeftRef = useRef<THREE.Mesh | null>(null);
  const door1RightRef = useRef<THREE.Mesh | null>(null);
  const door2LeftRef = useRef<THREE.Mesh | null>(null);
  const door2RightRef = useRef<THREE.Mesh | null>(null);
  const hojeMiniGroupRef = useRef<THREE.Group | null>(null);
  const beaconMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const lastStationRef = useRef<NaveStationId | null>(null);
  const lastNearFinalDoorRef = useRef(false);
  const lastBlockedDoorRef = useRef<string | null>(null);

  // Estado imperativo de autowalk e dobra
  const activeAutoWalkRef = useRef<AutoWalkCommand | null>(null);
  const lastAutoWalkNonceRef = useRef(-1);
  const warpElapsedRef = useRef(0);
  const warpDoneSentRef = useRef(false);
  const cupolaIntroProgressRef = useRef(0);

  // Estado imperativo da Cúpula
  const bodyWorldPosRef = useRef<Record<CupolaBodyId, THREE.Vector3>>({
    sol: new THREE.Vector3(0, 0, 0),
    terra: new THREE.Vector3(12, 0, 0),
    marte: new THREE.Vector3(-18.5, 0, 0),
    saturno: new THREE.Vector3(0, 0, -27.5),
  });
  const planetDragYawRef = useRef(0);
  const planetDragPitchRef = useRef(0);

  // FPS real acumulado em janela de 1s
  const fpsFramesRef = useRef(0);
  const fpsElapsedRef = useRef(0);

  const tempVec = useMemo(() => new THREE.Vector3(), []);
  const lookTargetVec = useMemo(() => new THREE.Vector3(), []);
  const desiredCamPos = useMemo(() => new THREE.Vector3(), []);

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
      activeAutoWalkRef.current = autoWalkCommand;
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
      cupolaIntroProgressRef.current = 0;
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
      cupolaIntroProgressRef.current = effectsReduced ? 1 : 0;
      const activeCam = cameraRef.current;
      if (effectsReduced) {
        activeCam.position.set(0, 14, 42);
        activeCam.lookAt(0, 0, 0);
      } else {
        activeCam.position.set(0, 32, 62);
      }
    } else if (viewMode === "hall") {
      applyPerspectiveFov(cameraRef.current, 68);
      // Ao voltar da Cúpula, posiciona o visitante logo atrás da Porta 2 olhando o corredor
      if (playerPosRef.current.z < -13.6) {
        playerPosRef.current.set(0, CORRIDOR_BOUNDS.eyeHeight, -12.6);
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

    // 1. Medição honesta de FPS (atualiza a cada ~1s)
    fpsFramesRef.current += 1;
    fpsElapsedRef.current += delta;
    if (fpsElapsedRef.current >= 1) {
      const measured = Math.round(fpsFramesRef.current / fpsElapsedRef.current);
      props.onFpsSample(measured);
      fpsFramesRef.current = 0;
      fpsElapsedRef.current = 0;
    }

    const dragDelta = props.onConsumeDrag();

    // 2. MODO DOBRA
    if (props.viewMode === "warp") {
      if (props.effectsReduced) return;
      warpElapsedRef.current += dt;
      const t = Math.min(1, warpElapsedRef.current / 1.25);
      props.onWarpFrame(t);

      // Estica o FOV e atravessa a Porta 2
      door2OpenRef.current = 1;
      const stretchFov = 68 + Math.sin(t * Math.PI * 0.72) * 62;
      applyPerspectiveFov(activeCam, stretchFov);

      activeCam.position.set(0, CORRIDOR_BOUNDS.eyeHeight, -13.5 - t * 6.5);
      activeCam.lookAt(0, 1.65, -40);

      if (t >= 1 && !warpDoneSentRef.current) {
        warpDoneSentRef.current = true;
        applyPerspectiveFov(activeCam, 52);
        props.onWarpComplete();
      }
      return;
    }

    // 3. MODO CÚPULA (SISTEMA SOLAR)
    if (props.viewMode === "solar") {
      applyPerspectiveFov(activeCam, 52);

      if (props.selectedBody) {
        const bodyCfg = N1_CUPOLA_BODIES.find(
          (b) => b.id === props.selectedBody
        )!;
        const targetPos = bodyWorldPosRef.current[props.selectedBody];

        // Arrastar gira o planeta em foco; câmera posiciona sempre do lado iluminado
        planetDragYawRef.current += dragDelta.yaw;
        planetDragPitchRef.current = Math.max(
          -0.65,
          Math.min(0.65, planetDragPitchRef.current + dragDelta.pitch)
        );

        const focusDistance =
          props.selectedBody === "sol"
            ? 14.5
            : props.selectedBody === "saturno"
              ? 12.2
              : bodyCfg.radiusVisual * 3.8 + 1.4;

        if (props.selectedBody === "sol") {
          desiredCamPos.set(
            focusDistance * 0.68,
            focusDistance * 0.28,
            focusDistance * 0.78
          );
        } else {
          // Vetor do planeta até o Sol garante o lado iluminado sempre visível
          tempVec.copy(targetPos).multiplyScalar(-1).normalize();
          const tangent = new THREE.Vector3(-tempVec.z, 0, tempVec.x);
          desiredCamPos
            .copy(targetPos)
            .addScaledVector(tempVec, focusDistance * 0.85)
            .addScaledVector(tangent, focusDistance * 0.42)
            .add(new THREE.Vector3(0, bodyCfg.radiusVisual * 0.95, 0));
        }

        if (props.effectsReduced) {
          activeCam.position.copy(desiredCamPos);
        } else {
          activeCam.position.lerp(desiredCamPos, Math.min(1, dt * 4.5));
        }
        lookTargetVec.copy(targetPos);
        activeCam.lookAt(lookTargetVec);
      } else {
        // Visão geral da Cúpula após chegada suave da dobra
        cupolaIntroProgressRef.current = Math.min(
          1,
          cupolaIntroProgressRef.current + dt * 0.9
        );
        const drift = props.effectsReduced
          ? 0
          : Math.sin(state.clock.elapsedTime * 0.14) * 2.2;
        desiredCamPos.set(drift, 14.5, 42);
        if (props.effectsReduced) {
          activeCam.position.copy(desiredCamPos);
        } else {
          activeCam.position.lerp(desiredCamPos, Math.min(1, dt * 3.0));
        }
        activeCam.lookAt(2, 0, 0);
      }

      // Projeta marcadores HTML 3D->2D diretamente via callback sem setState
      for (const body of N1_CUPOLA_BODIES) {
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

    // 4. MODO CORREDOR (PRIMEIRA PESSOA)
    applyPerspectiveFov(activeCam, 68);

    const input = props.inputRef.current;

    // Interrompe auto-walk se o usuário usar teclado manualmente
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
        nextX = autoCmd.stationId === "hoje" ? 0.9 : 0;
        nextZ = autoCmd.targetZ;
        yawRef.current = autoCmd.targetYaw;
        pitchRef.current = 0;
        activeAutoWalkRef.current = null;
        if (autoCmd.stationId === "cupula") {
          props.onRequestWarp();
          return;
        }
      } else {
        const desiredX = autoCmd.stationId === "hoje" ? 0.9 : 0;
        const dx = desiredX - playerPosRef.current.x;
        const dz = autoCmd.targetZ - playerPosRef.current.z;
        const dist = Math.hypot(dx, dz);

        if (dist > 0.16) {
          walking = true;
          const step = Math.min(dist, 5.0 * dt);
          nextX += (dx / dist) * step;
          nextZ += (dz / dist) * step;
          const travelYaw = Math.atan2(-dx, -dz);
          yawRef.current +=
            wrapAngleDelta(yawRef.current, travelYaw) * Math.min(1, dt * 5);
        } else {
          nextX = desiredX;
          nextZ = autoCmd.targetZ;
          const yawErr = wrapAngleDelta(yawRef.current, autoCmd.targetYaw);
          yawRef.current += yawErr * Math.min(1, dt * 6);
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
      // Controle direto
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

        // Em Three.js yaw=0 olha -Z: forward = (-sinY, -cosY), right = (cosY, -sinY)
        const dirX = -sinY * nf + cosY * ns;
        const dirZ = -cosY * nf - sinY * ns;

        nextX += dirX * speed * dt;
        nextZ += dirZ * speed * dt;
      }
    }

    // Atualiza abertura das duas portas por proximidade
    const d1Target = computeDoorTarget(
      nextZ,
      N1_DOORS[0],
      Boolean(activeAutoWalkRef.current)
    );
    const d2Target = computeDoorTarget(
      nextZ,
      N1_DOORS[1],
      activeAutoWalkRef.current?.stationId === "cupula"
    );

    const doorStep = props.effectsReduced ? 1 : dt * 3.4;
    door1OpenRef.current +=
      (d1Target - door1OpenRef.current) * Math.min(1, doorStep * 1.5);
    door2OpenRef.current +=
      (d2Target - door2OpenRef.current) * Math.min(1, doorStep * 1.5);

    if (door1LeftRef.current && door1RightRef.current) {
      const slide1 = door1OpenRef.current * 1.42;
      door1LeftRef.current.position.x = -0.78 - slide1;
      door1RightRef.current.position.x = 0.78 + slide1;
    }
    if (door2LeftRef.current && door2RightRef.current) {
      const slide2 = door2OpenRef.current * 1.42;
      door2LeftRef.current.position.x = -0.78 - slide2;
      door2RightRef.current.position.x = 0.78 + slide2;
    }

    // Limites físicos do corredor + colisão em portas fechadas
    const allowFinalPass = door2OpenRef.current >= N1_DOORS[1].blockThreshold;
    const clamped = clampCorridorPosition(
      playerPosRef.current.z,
      nextX,
      nextZ,
      {
        eclusa: door1OpenRef.current,
        cupula: door2OpenRef.current,
      },
      allowFinalPass
    );

    if (clamped.blockedByDoorId !== lastBlockedDoorRef.current) {
      lastBlockedDoorRef.current = clamped.blockedByDoorId;
      const doorSpec = N1_DOORS.find((d) => d.id === clamped.blockedByDoorId);
      props.onDoorBlocked(doorSpec ? doorSpec.label : null);
    }

    playerPosRef.current.x = clamped.x;
    playerPosRef.current.z = clamped.z;

    // Atravessou a porta final aberta -> salto de dobra!
    if (clamped.z < -14.75 && allowFinalPass) {
      props.onRequestWarp();
      return;
    }

    // Balanço sutil durante caminhada
    if (walking && !props.effectsReduced) {
      bobPhaseRef.current += dt * 9.0;
    }
    const bobOffset =
      walking && !props.effectsReduced
        ? Math.sin(bobPhaseRef.current) * 0.025
        : 0;

    activeCam.position.set(
      playerPosRef.current.x,
      CORRIDOR_BOUNDS.eyeHeight + bobOffset,
      playerPosRef.current.z
    );
    activeCam.rotation.order = "YXZ";
    activeCam.rotation.y = yawRef.current;
    activeCam.rotation.x = pitchRef.current;

    // Anima miniatura e pulsar da luz de alerta na Estação Hoje
    if (hojeMiniGroupRef.current && !props.effectsReduced) {
      hojeMiniGroupRef.current.rotation.y += dt * 0.45;
    }
    if (beaconMatRef.current) {
      const pulse =
        props.solarAlert.severity === "storm" && !props.effectsReduced
          ? 1.2 + Math.sin(state.clock.elapsedTime * 6.0) * 0.8
          : 1.3;
      beaconMatRef.current.emissiveIntensity = pulse;
    }

    // Eventos discretos de proximidade (só disparam quando muda de estação)
    const activeStation = findActiveStation(clamped.x, clamped.z);
    const activeId = activeStation?.id ?? null;
    if (activeId !== lastStationRef.current) {
      lastStationRef.current = activeId;
      props.onStationProximityChange(activeId);
    }

    const nearFinal = clamped.z < -12.0;
    if (nearFinal !== lastNearFinalDoorRef.current) {
      lastNearFinalDoorRef.current = nearFinal;
      props.onNearFinalDoorChange(nearFinal);
    }
  });

  return (
    <>
      <color
        attach="background"
        args={[props.viewMode === "solar" ? "#050412" : "#0B0A1F"]}
      />
      {props.viewMode === "hall" && (
        <fogExp2 attach="fog" args={["#0B0A1F", 0.012]} />
      )}

      <Stars
        radius={160}
        depth={55}
        count={props.liteMode ? 1100 : 2400}
        factor={3.1}
        saturation={0.18}
        fade
        speed={0}
      />

      <CorridorArchitecture
        visible={props.viewMode !== "solar"}
        solarAlert={props.solarAlert}
        door1LeftRef={door1LeftRef}
        door1RightRef={door1RightRef}
        door2LeftRef={door2LeftRef}
        door2RightRef={door2RightRef}
        hojeMiniGroupRef={hojeMiniGroupRef}
        beaconMatRef={beaconMatRef}
        liteMode={props.liteMode}
      />

      <CupolaSolarSystem
        visible={props.viewMode === "solar"}
        selectedBody={props.selectedBody}
        solarAlert={props.solarAlert}
        hasActiveCme={props.hasActiveCme}
        liteMode={props.liteMode}
        effectsReduced={props.effectsReduced}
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
        far: 300,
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
          ? "Cúpula de observação com Sol, Terra, Marte e Saturno interativos em 3D"
          : "Interior 3D da Nave Cosmos em primeira pessoa com portas deslizantes e estação Hoje no espaço"
      }
    >
      <NaveDirector {...props} />
    </Canvas>
  );
}

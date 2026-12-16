"use client";

import { Environment, Lightformer, Stars, useGLTF } from "@react-three/drei";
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
  createShipPbrAtlas,
  createStationPlaqueTexture,
  createTelemetryScreenTexture,
  disposeShipPbrAtlas,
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

function createMoonProceduralTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#B8B9C4";
    ctx.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 65; i++) {
      const x = (i * 59) % 256;
      const y = (i * 37) % 128;
      const r = 2 + (i % 9);
      ctx.fillStyle = i % 3 === 0 ? "#8E909D" : "#CFD0DC";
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
  spinSpeed = 0,
  bobAmplitude = 0,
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
            (m as THREE.MeshStandardMaterial).envMapIntensity = 1.45;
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
        position[1] + Math.sin(state.clock.elapsedTime * 1.8) * bobAmplitude;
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
 * Iluminação PBR IBL assada 1x na GPU (frames={1}, 0 KB rede) para dar reflexo
 * metálico real ao casco chanfrado, portas blindadas e modelos GLB oficiais da NASA.
 */
function ShipStudioEnvironment() {
  return (
    <Environment resolution={128} frames={1}>
      <Lightformer
        form="rect"
        intensity={3.4}
        color="#D6E8FF"
        scale={[14, 1.4, 1]}
        position={[0, 6, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={2.0}
        color="#4B79DC"
        scale={[12, 5, 1]}
        position={[-7, 1, 0]}
        rotation={[0, Math.PI / 2, 0]}
      />
      <Lightformer
        form="rect"
        intensity={1.8}
        color="#FF9B6B"
        scale={[8, 4, 1]}
        position={[7, 1.5, -2]}
        rotation={[0, -Math.PI / 2, 0]}
      />
      <Lightformer
        form="circle"
        intensity={2.5}
        color="#FFF3DF"
        scale={5}
        position={[0, 3, -9]}
        target={[0, 0, 0]}
      />
    </Environment>
  );
}

function AmbientDustMotes({ enabled }: { enabled: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const count = 180;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (((i * 73) % 100) / 100 - 0.5) * 6.4;
      positions[i * 3 + 1] = 0.5 + (((i * 41) % 100) / 100) * 3.1;
      positions[i * 3 + 2] = 4.0 - (((i * 97) % 1000) / 1000) * 80.0;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geom;
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    if (!pointsRef.current || !enabled) return;
    pointsRef.current.position.y =
      Math.sin(state.clock.elapsedTime * 0.4) * 0.08;
  });

  if (!enabled) return null;

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        color="#9CC8FF"
        size={0.035}
        transparent
        opacity={0.42}
        depthWrite={false}
      />
    </points>
  );
}

function PedestalExhibit({
  stationId,
  planetTextures,
  ringGeomSmall,
  effectsReduced,
  loadNearbyGlbs,
  quizCelebrationNonce,
}: {
  stationId: NaveStationId;
  planetTextures: Record<string, THREE.Texture>;
  ringGeomSmall: THREE.RingGeometry;
  effectsReduced: boolean;
  loadNearbyGlbs: boolean;
  quizCelebrationNonce: number;
}) {
  const spinRef = useRef<THREE.Group>(null);
  const celebrateUntilRef = useRef(0);

  const spiralGeom = useMemo(() => {
    if (stationId !== "galaxias" && stationId !== "vizinhanca") return null;
    const count = stationId === "galaxias" ? 260 : 90;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const cCore = new THREE.Color("#FFE0A8");
    const cArm = new THREE.Color("#7DD3FC");
    const cHot = new THREE.Color("#FF7A4D");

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
    if (quizCelebrationNonce > 0) {
      celebrateUntilRef.current = performance.now() + 1800;
    }
  }, [quizCelebrationNonce]);

  useEffect(() => {
    return () => {
      spiralGeom?.dispose();
    };
  }, [spiralGeom]);

  useFrame((state, delta) => {
    if (!spinRef.current || effectsReduced) return;
    const dt = Math.min(delta, 0.05);
    const celebrating =
      stationId === "quiz" && performance.now() < celebrateUntilRef.current;
    spinRef.current.rotation.y += (celebrating ? 2.4 : 0.42) * dt;
    if (celebrating) {
      spinRef.current.position.y =
        1.64 + Math.abs(Math.sin(state.clock.elapsedTime * 8)) * 0.16;
    }
  });

  if (stationId === "hoje" || stationId === "universo") {
    return (
      <group ref={spinRef} position={[0, 1.62, 0]}>
        <mesh>
          <sphereGeometry args={[0.34, 28, 28]} />
          <meshStandardMaterial
            map={planetTextures["/textures/earth.jpg"]}
            roughness={0.55}
            metalness={0.12}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2.2, 0.22, 0]}>
          <torusGeometry args={[0.58, 0.012, 8, 48]} />
          <meshBasicMaterial color="#FF7A4D" />
        </mesh>
        <mesh position={[0.58, 0.07, 0]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial color="#D6D4EC" roughness={0.8} />
        </mesh>
      </group>
    );
  }

  if (stationId === "orrery") {
    return (
      <group ref={spinRef} position={[0, 1.56, 0]}>
        <mesh>
          <sphereGeometry args={[0.14, 20, 20]} />
          <meshBasicMaterial color="#FFB35C" />
        </mesh>
        {[0.28, 0.42, 0.56, 0.7].map((r, i) => (
          <group key={r} rotation={[0.25 * i, i * 1.1, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[r, 0.008, 8, 48]} />
              <meshBasicMaterial color={i === 2 ? "#FF7A4D" : "#7DD3FC"} />
            </mesh>
            <mesh position={[r, 0, 0]}>
              <sphereGeometry args={[0.045 + (i % 2) * 0.02, 14, 14]} />
              <meshStandardMaterial
                color="#F4F3FF"
                roughness={0.4}
                metalness={0.5}
              />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  if (stationId === "missoes") {
    return (
      <group position={[0, 1.12, 0]}>
        <mesh position={[0, 0.65, 0]}>
          <cylinderGeometry args={[0.68, 0.68, 1.32, 24, 1, true]} />
          <meshStandardMaterial
            color="#7DD3FC"
            transparent
            opacity={0.1}
            roughness={0.12}
            metalness={0.8}
            side={THREE.DoubleSide}
          />
        </mesh>
        {loadNearbyGlbs ? (
          <GlbSafeBoundary
            fallback={
              <mesh position={[0, 0.62, 0]}>
                <octahedronGeometry args={[0.28, 0]} />
                <meshStandardMaterial
                  color="#D6D4EC"
                  metalness={0.7}
                  roughness={0.3}
                />
              </mesh>
            }
          >
            <Suspense fallback={null}>
              <NormalizedGlbModel
                url="/models/nasa-iss.glb"
                targetHeight={0.95}
                position={[0, 0.28, 0]}
                spinSpeed={0.32}
                bobAmplitude={0.04}
                effectsReduced={effectsReduced}
              />
              <NormalizedGlbModel
                url="/models/nasa-saturn-v.glb"
                targetHeight={0.95}
                position={[0, 0.06, -1.15]}
                spinSpeed={0.22}
                effectsReduced={effectsReduced}
              />
            </Suspense>
          </GlbSafeBoundary>
        ) : (
          <mesh position={[0, 0.62, 0]}>
            <octahedronGeometry args={[0.28, 0]} />
            <meshStandardMaterial
              color="#D6D4EC"
              metalness={0.7}
              roughness={0.3}
            />
          </mesh>
        )}
      </group>
    );
  }

  if ((stationId === "vizinhanca" || stationId === "galaxias") && spiralGeom) {
    return (
      <group ref={spinRef} position={[0, 1.62, 0]}>
        <points geometry={spiralGeom}>
          <pointsMaterial
            vertexColors
            size={stationId === "galaxias" ? 0.032 : 0.048}
            transparent
            opacity={0.92}
            depthWrite={false}
          />
        </points>
      </group>
    );
  }

  if (stationId === "exoplanetas") {
    return (
      <group ref={spinRef} position={[0, 1.62, 0]}>
        <mesh>
          <sphereGeometry args={[0.31, 28, 28]} />
          <meshStandardMaterial
            map={planetTextures["/textures/jupiter.jpg"]}
            color="#96D8FF"
            roughness={0.45}
            metalness={0.18}
          />
        </mesh>
        <mesh geometry={ringGeomSmall} rotation={[-Math.PI / 2.6, 0.3, 0]}>
          <meshStandardMaterial
            map={planetTextures["/textures/saturn_ring_alpha.png"]}
            transparent
            alphaTest={0.04}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    );
  }

  if (stationId === "quiz") {
    return (
      <group position={[0, 1.12, 0]}>
        {loadNearbyGlbs ? (
          <GlbSafeBoundary
            fallback={
              <mesh position={[0, 0.5, 0]}>
                <icosahedronGeometry args={[0.28, 0]} />
                <meshStandardMaterial
                  color="#FF7A4D"
                  metalness={0.5}
                  roughness={0.35}
                />
              </mesh>
            }
          >
            <Suspense fallback={null}>
              <NormalizedGlbModel
                url="/models/nasa-astronaut.glb"
                targetHeight={1.08}
                position={[0, 0.04, 0]}
                rotation={[0, -Math.PI / 2, 0]}
                bobAmplitude={0.04}
                effectsReduced={effectsReduced}
              />
            </Suspense>
          </GlbSafeBoundary>
        ) : (
          <group ref={spinRef} position={[0, 0.52, 0]}>
            <mesh>
              <icosahedronGeometry args={[0.26, 0]} />
              <meshStandardMaterial
                color="#FF7A4D"
                metalness={0.5}
                roughness={0.35}
              />
            </mesh>
          </group>
        )}
      </group>
    );
  }

  return (
    <group ref={spinRef} position={[0, 1.62, 0]}>
      <mesh rotation={[0.18, 0.4, 0]}>
        <boxGeometry args={[0.42, 0.56, 0.08]} />
        <meshStandardMaterial
          color="#242A5E"
          emissive="#7DD3FC"
          emissiveIntensity={0.28}
          metalness={0.68}
          roughness={0.25}
        />
      </mesh>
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
  liteMode,
  effectsReduced,
}: CorridorStageProps) {
  const atlas = useMemo(() => createShipPbrAtlas(), []);
  const ringGeomWindow = useMemo(
    () => createRadialRingGeometry(3.2, 5.6, 64),
    []
  );
  const ringGeomSmall = useMemo(
    () => createRadialRingGeometry(0.42, 0.72, 48),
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
        s.id === "ponte" ? "#7DD3FC" : "#FF7A4D"
      );
    }
    map.doorMid = createStationPlaqueTexture(
      "SEC 02",
      "Espaço Profundo",
      "Estações 05 a 09 · Comporta",
      "#7DD3FC"
    );
    map.doorCupula = createStationPlaqueTexture(
      "★ FINAL",
      "Cúpula · Sistema Solar",
      "Atravessar para Salto de Dobra",
      "#FF7A4D"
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
        "Nave Cosmos · Sistema de Bordo",
        "10 Estações · Cúpula Ativa",
        "Rotas sincronizadas · PBR + NASA GLB",
        "#7DD3FC"
      ),
      radar: createTelemetryScreenTexture(
        "radar",
        "Radar NeoWs · Asteroides Próximos",
        `${asteroidCount > 0 ? asteroidCount : "--"} objetos na janela`,
        "Clique [E] para abrir tabela completa",
        "#FF7A4D"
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

  useEffect(() => {
    return () => {
      disposeShipPbrAtlas(atlas);
      ringGeomWindow.dispose();
      ringGeomSmall.dispose();
      Object.values(plaques).forEach((t) => t.dispose());
    };
  }, [atlas, ringGeomWindow, ringGeomSmall, plaques]);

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

      <hemisphereLight args={["#9DBAF7", "#141430", 0.95]} />
      <directionalLight position={[3, 6, 6]} intensity={1.15} color="#EEF2FF" />
      <pointLight
        ref={followLightRef}
        position={[0, 3.1, 2.5]}
        intensity={3.6}
        distance={22}
        decay={1.4}
        color="#D7E6FF"
      />
      <pointLight
        position={[0, 3.0, -75.0]}
        intensity={3.4}
        distance={18}
        decay={1.4}
        color="#FF9D72"
      />

      <AmbientDustMotes enabled={!liteMode && !effectsReduced} />

      {/* Piso PBR texturizado + faixa guia Ignição (#FF7A4D) */}
      <mesh position={[0, 0, hallCenterZ]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.4, hallLength]} />
        <meshStandardMaterial
          map={atlas.floorMap}
          bumpMap={atlas.floorBump}
          bumpScale={0.045}
          roughnessMap={atlas.floorRoughness}
          roughness={0.82}
          metalness={0.48}
        />
      </mesh>
      <mesh position={[0, 0.01, hallCenterZ]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.16, hallLength - 4]} />
        <meshBasicMaterial color="#FF7A4D" />
      </mesh>
      {([-3.45, 3.45] as const).map((x) => (
        <mesh key={x} position={[x, 0.06, hallCenterZ]}>
          <boxGeometry args={[0.42, 0.12, hallLength]} />
          <meshStandardMaterial
            map={atlas.ribMap}
            roughness={0.38}
            metalness={0.62}
          />
        </mesh>
      ))}

      {/* Teto técnico PBR + tiras emissivas longitudinais + tubulações superiores */}
      <mesh position={[0, 4.0, hallCenterZ]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.4, hallLength]} />
        <meshStandardMaterial
          map={atlas.ceilingMap}
          bumpMap={atlas.ceilingBump}
          bumpScale={0.04}
          roughness={0.74}
          metalness={0.35}
        />
      </mesh>
      {([-1.6, 1.6] as const).map((x) => (
        <mesh key={x} position={[x, 3.92, hallCenterZ]}>
          <boxGeometry args={[0.11, 0.05, hallLength - 4]} />
          <meshBasicMaterial color="#B5D0FF" />
        </mesh>
      ))}
      {([-2.72, 2.72] as const).map((x) => (
        <mesh
          key={x}
          position={[x, 3.66, hallCenterZ]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.09, 0.09, hallLength, 12]} />
          <meshStandardMaterial
            color="#353974"
            roughness={0.32}
            metalness={0.78}
          />
        </mesh>
      ))}

      {/* Peitoris e vergas contínuos com paredes texturizadas */}
      {([-4.0, 4.0] as const).map((x) => (
        <group key={x}>
          <mesh position={[x, 0.55, hallCenterZ]}>
            <boxGeometry args={[0.3, 1.1, hallLength]} />
            <meshStandardMaterial
              map={atlas.wallMap}
              bumpMap={atlas.wallBump}
              bumpScale={0.04}
              roughnessMap={atlas.wallRoughness}
              roughness={0.75}
              metalness={0.44}
            />
          </mesh>
          <mesh position={[x, 3.45, hallCenterZ]}>
            <boxGeometry args={[0.3, 1.1, hallLength]} />
            <meshStandardMaterial
              map={atlas.wallMap}
              bumpMap={atlas.wallBump}
              bumpScale={0.04}
              roughnessMap={atlas.wallRoughness}
              roughness={0.75}
              metalness={0.44}
            />
          </mesh>
        </group>
      ))}

      {/* Parede traseira da Ponte (z=+6.2) */}
      <mesh position={[0, 2.0, 6.2]}>
        <boxGeometry args={[8.4, 4.0, 0.35]} />
        <meshStandardMaterial
          map={atlas.wallMap}
          bumpMap={atlas.wallBump}
          bumpScale={0.04}
          roughness={0.7}
          metalness={0.45}
        />
      </mesh>

      {/* Vigas/arcos estruturais PBR a cada 4u */}
      {ribZPositions.map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh position={[-3.82, 2.0, 0]}>
            <boxGeometry args={[0.28, 4.0, 0.34]} />
            <meshStandardMaterial
              map={atlas.ribMap}
              roughness={0.36}
              metalness={0.68}
            />
          </mesh>
          <mesh position={[3.82, 2.0, 0]}>
            <boxGeometry args={[0.28, 4.0, 0.34]} />
            <meshStandardMaterial
              map={atlas.ribMap}
              roughness={0.36}
              metalness={0.68}
            />
          </mesh>
          <mesh position={[0, 3.85, 0]}>
            <boxGeometry args={[7.9, 0.28, 0.34]} />
            <meshStandardMaterial
              map={atlas.ribMap}
              roughness={0.36}
              metalness={0.68}
            />
          </mesh>
        </group>
      ))}

      {/* PONTE DE COMANDO (z=+2.0): Console tático + Astronauta oficial NASA GLB + placa */}
      <group position={[1.7, 0, 1.4]} rotation={[0, -0.5, 0]}>
        <mesh position={[0, 0.56, 0]}>
          <boxGeometry args={[1.45, 1.12, 0.62]} />
          <meshStandardMaterial
            map={atlas.ribMap}
            roughness={0.34}
            metalness={0.68}
          />
        </mesh>
        <mesh position={[0, 1.15, 0.02]} rotation={[-0.42, 0, 0]}>
          <planeGeometry args={[1.28, 0.78]} />
          <meshBasicMaterial map={diegeticScreens.bridge} />
        </mesh>
      </group>
      <group position={[-1.58, 0, 0.55]} rotation={[0, 0.78, 0]}>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.48, 0.58, 0.12, 24]} />
          <meshStandardMaterial
            map={atlas.ribMap}
            roughness={0.35}
            metalness={0.7}
          />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <torusGeometry args={[0.48, 0.015, 8, 32]} />
          <meshBasicMaterial color="#7DD3FC" />
        </mesh>
        <GlbSafeBoundary fallback={null}>
          <Suspense fallback={null}>
            <NormalizedGlbModel
              url="/models/nasa-astronaut.glb"
              targetHeight={1.52}
              position={[0, 0.12, 0]}
              bobAmplitude={0.02}
              effectsReduced={effectsReduced}
            />
          </Suspense>
        </GlbSafeBoundary>
      </group>
      <mesh position={[0, 3.18, -0.35]}>
        <planeGeometry args={[1.95, 0.48]} />
        <meshBasicMaterial map={plaques.ponte} />
      </mesh>

      {/* TODAS AS 9 ESTAÇÕES DO CORREDOR (01 a 09) */}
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
            <mesh position={[sideSign * 3.84, 1.12, 0]}>
              <boxGeometry args={[0.09, 0.07, 4.3]} />
              <meshBasicMaterial color="#FF7A4D" />
            </mesh>
            <mesh position={[sideSign * 3.84, 2.88, 0]}>
              <boxGeometry args={[0.09, 0.05, 4.3]} />
              <meshBasicMaterial color="#7DD3FC" />
            </mesh>
            <mesh position={[wallX, 2.0, 0]} rotation={[0, plaqueRotY, 0]}>
              <planeGeometry args={[4.2, 1.72]} />
              <meshStandardMaterial
                color="#7DD3FC"
                transparent
                opacity={0.07}
                roughness={0.08}
                metalness={0.9}
              />
            </mesh>

            {/* Corpo celeste REAL TEXTURIZADO do lado de fora da janela */}
            <group position={[sideSign * 11.4, 2.0, 0]}>
              <mesh rotation={[0.18, 0.5, 0.12]}>
                <sphereGeometry args={[2.55, 28, 28]} />
                {station.windowEmissive ? (
                  <meshBasicMaterial map={windowTex} />
                ) : (
                  <meshStandardMaterial
                    map={windowTex}
                    roughness={0.72}
                    metalness={0.08}
                  />
                )}
              </mesh>
              <mesh scale={1.1}>
                <sphereGeometry args={[2.55, 22, 22]} />
                <meshBasicMaterial
                  color={station.windowTintHex}
                  transparent
                  opacity={0.14}
                  side={THREE.BackSide}
                />
              </mesh>
              {station.windowHasRing && (
                <mesh
                  geometry={ringGeomWindow}
                  rotation={[-Math.PI / 2.3, 0.25, 0]}
                >
                  <meshStandardMaterial
                    map={planetTextures["/textures/saturn_ring_alpha.png"]}
                    transparent
                    alphaTest={0.04}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              )}
            </group>

            <group position={[pedX, 0, 0]}>
              <mesh position={[0, 0.54, 0]}>
                <cylinderGeometry args={[0.56, 0.74, 1.08, 24]} />
                <meshStandardMaterial
                  map={atlas.ribMap}
                  roughness={0.34}
                  metalness={0.66}
                />
              </mesh>
              <mesh position={[0, 1.1, 0]}>
                <cylinderGeometry args={[0.59, 0.59, 0.04, 24]} />
                <meshBasicMaterial color="#7DD3FC" />
              </mesh>

              <PedestalExhibit
                stationId={station.id}
                planetTextures={planetTextures}
                ringGeomSmall={ringGeomSmall}
                effectsReduced={effectsReduced}
                loadNearbyGlbs={nearForGlb}
                quizCelebrationNonce={quizCelebrationNonce}
              />

              {station.id === "hoje" && (
                <>
                  <group position={[0, 1.14, 0.85]}>
                    <mesh>
                      <cylinderGeometry args={[0.12, 0.15, 0.22, 16]} />
                      <meshStandardMaterial
                        map={atlas.ribMap}
                        roughness={0.35}
                        metalness={0.7}
                      />
                    </mesh>
                    <mesh position={[0, 0.16, 0]}>
                      <sphereGeometry args={[0.1, 16, 16]} />
                      <meshStandardMaterial
                        ref={beaconMatRef}
                        color={beaconColor}
                        emissive={beaconColor}
                        emissiveIntensity={1.7}
                        roughness={0.22}
                      />
                    </mesh>
                  </group>
                  <mesh
                    position={[-0.95, 2.0, -1.85]}
                    rotation={[0, Math.PI / 2, 0]}
                  >
                    <planeGeometry args={[1.55, 0.96]} />
                    <meshBasicMaterial map={diegeticScreens.radar} />
                  </mesh>
                  <mesh
                    position={[-0.95, 2.0, 1.85]}
                    rotation={[0, Math.PI / 2, 0]}
                  >
                    <planeGeometry args={[1.55, 0.96]} />
                    <meshBasicMaterial map={diegeticScreens.solar} />
                  </mesh>
                </>
              )}

              <mesh
                position={[sideSign * -0.1, 2.86, 0]}
                rotation={[0, plaqueRotY, 0]}
              >
                <planeGeometry args={[2.65, 0.66]} />
                <meshBasicMaterial map={plaques[station.id]} />
              </mesh>
            </group>
          </group>
        );
      })}

      {/* 3 PORTAS BLINDADAS DESLIZANTES COM TEXTURA PBR E MOLDURA IGNIÇÃO */}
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
              <meshStandardMaterial
                map={atlas.ribMap}
                roughness={0.56}
                metalness={0.52}
              />
            </mesh>
            <mesh position={[2.9, 2.0, 0]}>
              <boxGeometry args={[2.6, 4.0, 0.36]} />
              <meshStandardMaterial
                map={atlas.ribMap}
                roughness={0.56}
                metalness={0.52}
              />
            </mesh>
            <mesh position={[0, 3.45, 0]}>
              <boxGeometry args={[3.4, 1.1, 0.36]} />
              <meshStandardMaterial
                map={atlas.ribMap}
                roughness={0.56}
                metalness={0.52}
              />
            </mesh>

            <mesh position={[-1.64, 1.48, 0.2]}>
              <boxGeometry args={[0.09, 2.98, 0.09]} />
              <meshBasicMaterial color="#FF7A4D" />
            </mesh>
            <mesh position={[1.64, 1.48, 0.2]}>
              <boxGeometry args={[0.09, 2.98, 0.09]} />
              <meshBasicMaterial color="#FF7A4D" />
            </mesh>
            <mesh position={[0, 2.98, 0.2]}>
              <boxGeometry args={[3.38, 0.09, 0.09]} />
              <meshBasicMaterial color="#FF7A4D" />
            </mesh>

            <mesh position={[0, 2.86, 0.22]}>
              <boxGeometry args={[0.9, 0.05, 0.04]} />
              <meshBasicMaterial
                ref={(mat) => {
                  onRegisterDoorPart(door.id, "led", mat);
                }}
                color="#FF7A4D"
              />
            </mesh>

            {plaqueTex && (
              <mesh position={[0, 3.46, 0.22]}>
                <planeGeometry args={[2.9, 0.72]} />
                <meshBasicMaterial map={plaqueTex} />
              </mesh>
            )}

            <mesh
              ref={(mesh) => {
                onRegisterDoorPart(door.id, "left", mesh);
              }}
              position={[-0.79, 1.45, 0]}
            >
              <boxGeometry args={[1.58, 2.9, 0.16]} />
              <meshStandardMaterial
                map={atlas.doorMap}
                bumpMap={atlas.doorBump}
                bumpScale={0.05}
                roughnessMap={atlas.doorRoughness}
                roughness={0.78}
                metalness={0.52}
              />
            </mesh>
            <mesh
              ref={(mesh) => {
                onRegisterDoorPart(door.id, "right", mesh);
              }}
              position={[0.79, 1.45, 0]}
            >
              <boxGeometry args={[1.58, 2.9, 0.16]} />
              <meshStandardMaterial
                map={atlas.doorMap}
                bumpMap={atlas.doorBump}
                bumpScale={0.05}
                roughnessMap={atlas.doorRoughness}
                roughness={0.78}
                metalness={0.52}
              />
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
  const moonTexture = useMemo(() => createMoonProceduralTexture(), []);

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
          uIntensity: { value: body.atmoIntensity ?? 0.45 },
          uPower: { value: body.id === "terra" ? 3.1 : 3.4 },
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
      <ambientLight intensity={0.32} color="#8D9EDB" />
      <pointLight
        position={[0, 0, 0]}
        intensity={4.0}
        distance={220}
        decay={0.14}
        color="#FFF3DF"
      />

      {CUPOLA_BODIES.filter((b) => b.orbitRadiusVisual > 0).map((body) => {
        const geom = orbitGeoms[body.id];
        if (!geom) return null;
        const isFocused = selectedBody === body.id;
        const dimOthers = Boolean(selectedBody) && !isFocused;
        return (
          <lineLoop key={body.id} geometry={geom}>
            <lineBasicMaterial
              color={isFocused ? "#FF7A4D" : "#5F689F"}
              transparent
              opacity={isFocused ? 0.92 : dimOthers ? 0.12 : 0.34}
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
                <planeGeometry args={[16.2, 16.2]} />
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
                    <meshStandardMaterial
                      map={planetTextures[body.textureUrl]}
                      roughness={
                        body.id === "jupiter" || body.id === "saturno"
                          ? 0.74
                          : 0.85
                      }
                      metalness={0.05}
                    />
                  )}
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
                    <meshStandardMaterial
                      map={planetTextures["/textures/saturn_ring_alpha.png"]}
                      transparent
                      alphaTest={0.04}
                      roughness={0.88}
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
                      opacity={0.22}
                      side={THREE.DoubleSide}
                    />
                  </mesh>
                )}
              </group>

              {atmoU && (
                <mesh scale={1.065}>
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
                  <ringGeometry args={[2.52, 2.56, 48]} />
                  <meshBasicMaterial
                    color="#9693B5"
                    transparent
                    opacity={selectedBody === "terra" ? 0.45 : 0.14}
                    side={THREE.DoubleSide}
                  />
                </mesh>
                <mesh position={[2.54, 0.12, 0]}>
                  <sphereGeometry args={[0.36, 20, 20]} />
                  <meshStandardMaterial
                    map={moonTexture}
                    roughness={0.92}
                    metalness={0.02}
                  />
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
  const colorLocked = useMemo(() => new THREE.Color("#FF7A4D"), []);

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
        activeCam.position.set(0, 22, 66);
        activeCam.lookAt(0, 0, 0);
      } else {
        activeCam.position.set(0, 44, 92);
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
        desiredCamPos.set(drift, 22, 66);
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
        args={[props.viewMode === "solar" ? "#050412" : "#0B0A1F"]}
      />
      {props.viewMode === "hall" && (
        <fogExp2 attach="fog" args={["#0B0A1F", 0.011]} />
      )}

      <Stars
        radius={180}
        depth={65}
        count={props.liteMode ? 1200 : 2800}
        factor={3.3}
        saturation={0.2}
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
        toneMappingExposure: 1.15,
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
          ? "Cúpula de observação com Sol, 8 planetas e Lua interativos em 3D"
          : "Interior 3D texturizado da Nave Cosmos em primeira pessoa com 10 estações, 3 portas blindadas e modelos NASA"
      }
    >
      <NaveDirector {...props} />
    </Canvas>
  );
}

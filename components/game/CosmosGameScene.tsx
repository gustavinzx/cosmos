"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { memo, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { GUIDED_TOUR_STOPS } from "@/components/game/CosmosWelcomeIntro";
import { DeepUniverseSectorsScene } from "@/components/game/DeepUniverseSectorsScene";
import {
  PlanetSurfaceScene,
  SURFACE_SAMPLE_POSITIONS,
} from "@/components/game/PlanetSurfaceScene";
import {
  PlayableAstronautScene,
  type PlayerKinematicState,
} from "@/components/game/PlayableAstronautScene";
import { RealNasaModel } from "@/components/game/RealNasaModelScene";
import { RemotePlayersScene } from "@/components/game/RemotePlayersScene";
import {
  ALIEN_VISITOR_POS,
  SpaceObservatoryWorldScene,
  type SpaceExhibitRuntimeState,
} from "@/components/game/SpaceObservatoryWorldScene";
import type {
  RemotePlayerPose,
  SquadPeerSummary,
} from "@/lib/multiplayer/cosmos-room";
import {
  clampThrottleTier,
  ROCKET_THROTTLE_TIERS,
} from "@/lib/game/rocket-telemetry";
import {
  computeProbeWorldPosition,
  NASA_SPACE_PROBES,
  type NasaSpaceProbeSpec,
} from "@/lib/game/space-probes";
import {
  computeOrreryAnglesByBody,
  type UnifiedSolarMode,
} from "@/lib/game/solar-modes";
import {
  computePerformanceProfile,
  type PerformanceProfile,
} from "@/lib/game/performance-profile";
import {
  ALL_COSMIC_DESTINATIONS,
  getCosmicDestinationById,
  type CosmicDestinationSpec,
  type CosmicSectorId,
} from "@/lib/game/universe-destinations";
import {
  getSceneInspectorMeta,
  type SceneObjectMeta,
} from "@/lib/game/scene-inspector";
import {
  clampAndResolveObservatory,
  clampObservatoryCameraPosition,
  COSMIC_STARS,
  detectCurrentWing,
  findNearestInteractable,
  getObservatoryCeilingHeight,
  OBSERVATORY_BOUNDS,
  resolveCircleObstacles,
  SURFACE_OBSTACLES,
  type GameCameraMode,
  type GameWingId,
  type NearbyInteractable,
} from "@/lib/game/world-layout";
import {
  CUPOLA_BODIES,
  type CupolaBodyId,
  type SolarAlertState,
} from "@/lib/nave/ship-graph";
import {
  createShipToonAtlas,
  disposeShipToonAtlas,
} from "@/lib/nave/ship-materials";
import {
  EARTH_REAL_FRAGMENT_SHADER,
  EARTH_REAL_VERTEX_SHADER,
  PLANET_ATMO_FRAGMENT_SHADER,
  PLANET_ATMO_VERTEX_SHADER,
} from "@/lib/shaders/earthShader";
import {
  SPACE_BACKDROP_FRAGMENT_SHADER,
  SPACE_BACKDROP_VERTEX_SHADER,
} from "@/lib/shaders/spaceBackdropShader";
import {
  SUN_CORONA_FRAGMENT_SHADER,
  SUN_CORONA_VERTEX_SHADER,
  SUN_SURFACE_FRAGMENT_SHADER,
  SUN_SURFACE_VERTEX_SHADER,
} from "@/lib/shaders/sunShader";

export type GameViewMode = "hall" | "warp" | "solar" | "surface";

export interface GameInputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  sprint: boolean;
  jump: boolean;
  descend: boolean;
  joyX: number;
  joyY: number;
  dragYawDelta: number;
  dragPitchDelta: number;
  wheelZoomDelta: number;
}

export interface PlayerHudTelemetry {
  x: number;
  y: number;
  z: number;
  yaw: number;
  wing: GameWingId;
  sector: CosmicSectorId;
  rocketSpeed: number;
}

export interface TeleportCommand {
  x: number;
  z: number;
  yaw: number;
  nonce: number;
}

export interface RocketJumpCommand {
  pos: [number, number, number];
  yaw: number;
  nonce: number;
}

export interface CosmosGameSceneProps {
  viewMode: GameViewMode;
  activeWing: GameWingId;
  guidedTourStep: number | null;
  autopilotTargetId: string | null;
  rocketFlightMode: boolean;
  rocketCockpitView?: boolean;
  cameraMode: GameCameraMode;
  selectedDestinationId: string | null;
  surfaceDestination: CosmicDestinationSpec | null;
  nearby: NearbyInteractable;
  collectedStars: ReadonlySet<string>;
  exhibitState: SpaceExhibitRuntimeState;
  quizCelebrationNonce: number;
  liteMode: boolean;
  performanceProfile?: PerformanceProfile;
  effectsReduced: boolean;
  paused: boolean;
  solarAlert: SolarAlertState;
  asteroidCount: number;
  flareCount: number;
  inputRef: MutableRefObject<GameInputState>;
  onConsumePointerDeltas: () => {
    dragYaw: number;
    dragPitch: number;
    wheelZoom: number;
  };
  teleportCommand: TeleportCommand | null;
  rocketJumpCommand: RocketJumpCommand | null;
  onSelectDestination: (id: string | null) => void;
  onAutopilotArrived: (destId: string) => void;
  onInspectSurfacePlanet: () => void;
  onTakeOffFromSurface: () => void;
  onNearbyChange: (nearby: NearbyInteractable) => void;
  onNearbyDestinationChange: (destId: string | null) => void;
  onCollectStar: (starId: string) => void;
  onRequestWarp: () => void;
  onWarpFrame: (progress: number) => void;
  onWarpComplete: () => void;
  onTelemetrySample: (t: PlayerHudTelemetry) => void;
  onProjectMarker: (id: string, x: number, y: number, visible: boolean) => void;
  onFpsSample: (fps: number) => void;
  onJumpTriggered: () => void;
  realScaleMode: boolean;
  solarMode?: UnifiedSolarMode;
  orreryDateIso?: string;
  throttleTier?: number;
  activeSpaceSector?: CosmicSectorId;
  onSelectProbe?: (probe: NasaSpaceProbeSpec) => void;
  snapshotTriggerRef?: MutableRefObject<(() => string | null) | null>;
  remotePeers: readonly SquadPeerSummary[];
  remotePosesRef: MutableRefObject<Record<string, RemotePlayerPose>>;
  alienActive: boolean;
  onInteractAlien: () => void;
  onDiscoverEasterEgg?: (id: string) => void;
  onAlienNearbyChange?: (near: boolean) => void;
  collectedSurfaceSamples: ReadonlySet<number>;
  onCollectSurfaceSample: (index: number) => void;
  onSoftwareWebglDetected?: (rendererName: string) => void;
  onWebglError: () => void;
  inspectorEnabled?: boolean;
  onInspectorHover?: (
    meta: SceneObjectMeta | null,
    x: number,
    y: number
  ) => void;
  emoteCommand?: {
    kind: "wave" | "celebrate" | "interact";
    nonce: number;
  } | null;
}

/**
 * Raycaster leve para o Inspetor de Cena 3D (S0): roda somente quando ativado
 * (F8 / Shift+I ou ?inspector=1), com throttling ~10 Hz para não derrubar o FPS.
 */
function SceneInspectorRaycaster({
  enabled,
  onHover,
}: {
  enabled: boolean;
  onHover?: (meta: SceneObjectMeta | null, x: number, y: number) => void;
}) {
  const ptrRef = useRef({ nx: 0, ny: 0, cx: 0, cy: 0, active: false });
  const raycasterRef = useRef(new THREE.Raycaster());
  const vecRef = useRef(new THREE.Vector2());
  const accumRef = useRef(0);
  const lastIdRef = useRef<string | null>(null);
  const gl = useThree((s) => s.gl);

  useEffect(() => {
    if (!enabled) {
      ptrRef.current.active = false;
      if (lastIdRef.current !== null) {
        lastIdRef.current = null;
        onHover?.(null, 0, 0);
      }
      return;
    }
    const el = gl.domElement;
    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      ptrRef.current.nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ptrRef.current.ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      ptrRef.current.cx = e.clientX;
      ptrRef.current.cy = e.clientY;
      ptrRef.current.active = true;
    };
    const onLeave = () => {
      ptrRef.current.active = false;
      lastIdRef.current = null;
      onHover?.(null, 0, 0);
    };
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled, gl, onHover]);

  useFrame((state, delta) => {
    if (!enabled || !onHover || !ptrRef.current.active) return;
    accumRef.current += delta;
    if (accumRef.current < 0.1) return;
    accumRef.current = 0;

    vecRef.current.set(ptrRef.current.nx, ptrRef.current.ny);
    raycasterRef.current.setFromCamera(vecRef.current, state.camera);
    const hits = raycasterRef.current.intersectObjects(
      state.scene.children,
      true
    );
    let found: SceneObjectMeta | null = null;
    for (const h of hits) {
      if (!h.object.visible) continue;
      const meta = getSceneInspectorMeta(h.object);
      if (meta && !meta.id.startsWith("unnamed:")) {
        found = meta;
        break;
      }
    }
    const nextId = found?.id ?? null;
    if (nextId !== lastIdRef.current) {
      lastIdRef.current = nextId;
      onHover(found, ptrRef.current.cx, ptrRef.current.cy);
    }
  });

  return null;
}

/**
 * Distância orbital em escala linear real (Unidades Astronômicas — 1 UA ≈ 2,3 u + raio solar),
 * preservando a proporção real entre os planetas internos compactos e os gigantes externos distantes.
 */
function getEffectiveOrbitRadius(
  body: (typeof CUPOLA_BODIES)[number],
  realScaleMode: boolean
): number {
  if (body.orbitRadiusVisual <= 0) return 0;
  if (!realScaleMode) return body.orbitRadiusVisual;
  return 5.8 + body.distanceAuApprox * 2.3;
}

function applyFov(camera: THREE.Camera, fov: number) {
  if (camera instanceof THREE.PerspectiveCamera) {
    if (Math.abs(camera.fov - fov) > 0.05) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  }
}

function createOrbitLoopGeometry(radius: number, segments = 128) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}

function createRadialRingGeometry(
  innerR: number,
  outerR: number,
  segments = 64
) {
  const geo = new THREE.RingGeometry(innerR, outerR, segments);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const u = (v.length() - innerR) / (outerR - innerR);
    uv.setXY(i, u, 0.5);
  }
  uv.needsUpdate = true;
  return geo;
}

function wrapAngleDelta(current: number, target: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

/**
 * Ônibus Espacial (Space Shuttle) 3D Oficial da NASA Pilotável pelo Universo!
 * (176 malhas e 32 materiais PBR — NASA 3D Resources, domínio público)
 */
function PilotableRocketMesh({
  rocketRef,
  flameRef,
  visible,
}: {
  rocketRef: MutableRefObject<THREE.Group | null>;
  flameRef: MutableRefObject<THREE.Mesh | null>;
  toonGradient: THREE.DataTexture;
  visible: boolean;
}) {
  return (
    <group ref={rocketRef} visible={visible}>
      {/* Modelo oficial NASA Space Shuttle orientado com nariz apontando para -Z */}
      <RealNasaModel
        url="/models/nasa-space-shuttle.glb"
        targetSize={3.6}
        preRotation={[0, Math.PI, 0]}
        alignBottom={false}
        envIntensity={2.6}
        fallback={
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <capsuleGeometry args={[0.42, 1.4, 8, 16]} />
            <meshStandardMaterial color="#FFFDF5" roughness={0.35} />
          </mesh>
        }
      />

      {/* Luz de contorno local de curto alcance para manter silhueta e detalhes sempre legíveis */}
      <pointLight
        position={[0, 2.2, 1.5]}
        intensity={3.0}
        distance={11}
        decay={1.4}
        color="#E0F2FE"
      />

      {/* Plumas de propulsão em duas camadas (núcleo branco-quente + envelope aditivo) */}
      <group position={[0, -0.08, 1.88]}>
        <mesh ref={flameRef} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.38, 1.85, 16]} />
          <meshBasicMaterial
            color="#38BDF8"
            transparent
            opacity={0.78}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh position={[0, 0, -0.18]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.16, 1.05, 12]} />
          <meshBasicMaterial
            color="#FFFDF5"
            transparent
            opacity={0.95}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh position={[-0.3, -0.14, -0.06]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.18, 0.98, 12]} />
          <meshBasicMaterial
            color="#FFB830"
            transparent
            opacity={0.82}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh position={[0.3, -0.14, -0.06]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.18, 0.98, 12]} />
          <meshBasicMaterial
            color="#FFB830"
            transparent
            opacity={0.82}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <pointLight
          position={[0, 0, 1.0]}
          color="#7DD3FC"
          intensity={3.6}
          distance={9}
          decay={2}
        />
      </group>
    </group>
  );
}

/**
 * Poeira cósmica / linhas de velocidade ao redor do foguete (InstancedMesh leve).
 * Estica dinamicamente ao longo da direção de voo conforme a velocidade aumenta.
 */
function SpaceSpeedDust({
  rocketPosRef,
  rocketYawRef,
  rocketSpeedRef,
  count,
  effectsReduced,
}: {
  rocketPosRef: MutableRefObject<THREE.Vector3>;
  rocketYawRef: MutableRefObject<number>;
  rocketSpeedRef: MutableRefObject<number>;
  count: number;
  effectsReduced: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(() => {
    const arr: Array<{ x: number; y: number; z: number; s: number }> = [];
    for (let i = 0; i < count; i++) {
      const hx = ((i * 73.137) % 1000) / 1000;
      const hy = ((i * 191.71) % 1000) / 1000;
      const hz = ((i * 317.43) % 1000) / 1000;
      arr.push({
        x: (hx - 0.5) * 64,
        y: (hy - 0.5) * 32,
        z: (hz - 0.5) * 64,
        s: 0.04 + (i % 5) * 0.015,
      });
    }
    return arr;
  }, [count]);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const rp = rocketPosRef.current;
    const spd = Math.abs(rocketSpeedRef.current);
    const stretch = effectsReduced ? 1 : 1 + Math.min(18, spd * 0.22);
    const yaw = rocketYawRef.current;

    for (let i = 0; i < seeds.length; i++) {
      const p = seeds[i];
      const ox = ((((p.x - rp.x) % 64) + 96) % 64) - 32;
      const oy = ((((p.y - rp.y) % 32) + 48) % 32) - 16;
      const oz = ((((p.z - rp.z) % 64) + 96) % 64) - 32;
      dummy.position.set(rp.x + ox, rp.y + oy, rp.z + oz);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(p.s * 0.48, p.s * 0.48, p.s * stretch);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <cylinderGeometry args={[0.18, 0.18, 1, 6]} />
      <meshBasicMaterial
        color="#73BFFF"
        transparent
        opacity={0.42}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </instancedMesh>
  );
}

/**
 * Domo estelar astronômico com sprite radial suave (elimina 100% dos quadrados pixelados!).
 */
function SoftStarDome({
  count,
  radius,
  spriteMap,
}: {
  count: number;
  radius: number;
  spriteMap: THREE.Texture;
}) {
  const geom = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color("#F8FAFC"),
      new THREE.Color("#CFE8FF"),
      new THREE.Color("#93C5FD"),
      new THREE.Color("#FDE68A"),
    ];
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / Math.max(1, count - 1)) * 2;
      const rXZ = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = i * 2.39996323;
      const dist = radius * (0.78 + ((i * 37) % 100) * 0.0042);
      pos[i * 3] = Math.cos(theta) * rXZ * dist;
      pos[i * 3 + 1] = y * dist;
      pos[i * 3 + 2] = Math.sin(theta) * rXZ * dist;
      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
  }, [count, radius]);

  useEffect(() => () => geom.dispose(), [geom]);

  return (
    <points geometry={geom}>
      <pointsMaterial
        map={spriteMap}
        alphaTest={0.04}
        vertexColors
        size={radius > 200 ? 2.6 : 1.9}
        sizeAttenuation
        transparent
        opacity={0.9}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/**
 * Estrelas colecionáveis orbitando no Sistema Solar (astrolábio giroscópico PBR).
 */
function SpaceCollectibleStars({
  collectedStars,
  toonGradient,
  effectsReduced,
}: {
  collectedStars: ReadonlySet<string>;
  toonGradient: THREE.DataTexture;
  effectsReduced: boolean;
}) {
  void toonGradient;
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (!groupRef.current || effectsReduced) return;
    groupRef.current.children.forEach((c, idx) => {
      c.rotation.y += Math.min(delta, 0.05) * 1.6;
      c.position.y =
        COSMIC_STARS.filter((s) => s.location === "space")[idx].pos[1] +
        Math.sin(state.clock.elapsedTime * 2.2 + idx) * 0.35;
    });
  });

  return (
    <group ref={groupRef}>
      {COSMIC_STARS.filter((s) => s.location === "space").map((star) =>
        collectedStars.has(star.id) ? null : (
          <group key={star.id} position={star.pos}>
            <mesh>
              <icosahedronGeometry args={[0.72, 1]} />
              <meshStandardMaterial
                color="#FDE68A"
                emissive="#F5B84B"
                emissiveIntensity={0.8}
                roughness={0.18}
                metalness={0.78}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0.25, 0]}>
              <torusGeometry args={[1.28, 0.055, 10, 36]} />
              <meshStandardMaterial
                color="#F5B84B"
                roughness={0.22}
                metalness={0.85}
              />
            </mesh>
            <mesh rotation={[0.42, 0, Math.PI / 4]}>
              <torusGeometry args={[1.56, 0.035, 10, 36]} />
              <meshBasicMaterial color="#42D9E8" transparent opacity={0.82} />
            </mesh>
          </group>
        )
      )}
    </group>
  );
}

function CosmosGameStage(props: CosmosGameSceneProps) {
  const { camera, size, gl, scene } = useThree();
  const cameraRef = useRef(camera);
  useEffect(() => {
    cameraRef.current = camera;
  }, [camera]);

  const atlas = useMemo(() => createShipToonAtlas(), []);
  useEffect(() => () => disposeShipToonAtlas(atlas), [atlas]);

  // Texturas reais dos planetas
  const planetTextures = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const urls = new Set<string>([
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
    ]);
    const map: Record<string, THREE.Texture> = {};
    urls.forEach((url) => {
      const tex = loader.load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      map[url] = tex;
    });
    return map;
  }, []);

  useEffect(() => {
    return () => {
      Object.values(planetTextures).forEach((t) => t.dispose());
    };
  }, [planetTextures]);

  // Estado cinemático do Astronauta Jogável (spawn limpo na Ponte Central MK-II)
  const playerRef = useRef<PlayerKinematicState>({
    x: 0,
    y: 0,
    z: 3.8,
    vy: 0,
    yaw: 0,
    speed: 0,
    isGrounded: true,
    isJetpacking: false,
    isSprinting: false,
    celebrateUntil: 0,
  });

  // Câmera orbital em torno do jogador (arrastar mouse gira livremente!)
  const camOrbitYawRef = useRef(0);
  const camOrbitPitchRef = useRef(0.3);
  const camZoomDistRef = useRef(5.4);
  const prevJumpPressedRef = useRef(false);
  const lastNearbyKeyRef = useRef<string>("none");
  const lastSpaceDestRef = useRef<string | null>(null);
  const telemetryAccumRef = useRef(0);
  const warpElapsedRef = useRef(0);
  const warpDoneRef = useRef(false);

  // Estado do Foguete Pilotável pelos 3 Setores do Universo
  const rocketPosRef = useRef(new THREE.Vector3(0, 7, 36));
  const rocketYawRef = useRef(0);
  const rocketBankRef = useRef(0);
  const rocketPitchRef = useRef(0);
  const rocketSpeedRef = useRef(0);
  const rocketVyRef = useRef(0);
  const rocketGroupRef = useRef<THREE.Group | null>(null);
  const rocketFlameRef = useRef<THREE.Mesh | null>(null);

  // Referências da Cúpula / Sistema Solar
  const bodyGroupsRef = useRef<Record<CupolaBodyId, THREE.Group | null>>({
    sol: null,
    mercurio: null,
    venus: null,
    terra: null,
    marte: null,
    jupiter: null,
    saturno: null,
    urano: null,
    netuno: null,
  });
  const bodySpinsRef = useRef<Record<CupolaBodyId, THREE.Object3D | null>>({
    sol: null,
    mercurio: null,
    venus: null,
    terra: null,
    marte: null,
    jupiter: null,
    saturno: null,
    urano: null,
    netuno: null,
  });
  const bodyWorldPosRef = useRef<Record<CupolaBodyId, THREE.Vector3>>({
    sol: new THREE.Vector3(),
    mercurio: new THREE.Vector3(7.6, 0, 0),
    venus: new THREE.Vector3(10.6, 0, 0),
    terra: new THREE.Vector3(14.2, 0, 0),
    marte: new THREE.Vector3(18.2, 0, 0),
    jupiter: new THREE.Vector3(24.4, 0, 0),
    saturno: new THREE.Vector3(32.8, 0, 0),
    urano: new THREE.Vector3(41.2, 0, 0),
    netuno: new THREE.Vector3(48.0, 0, 0),
  });
  const orbitAnglesRef = useRef<Record<CupolaBodyId, number>>(
    Object.fromEntries(
      CUPOLA_BODIES.map((b) => [b.id, b.initialAngleRad])
    ) as Record<CupolaBodyId, number>
  );
  const orreryAngles = useMemo(
    () =>
      props.solarMode === "orrery"
        ? computeOrreryAnglesByBody(props.orreryDateIso ?? "2026-01-01")
        : null,
    [props.solarMode, props.orreryDateIso]
  );
  const overviewYawRef = useRef(0);
  const overviewPitchRef = useRef(0.36);
  const overviewDistRef = useRef(80);
  const planetDragYawRef = useRef(0.6);
  const planetDragPitchRef = useRef(0.28);
  const planetZoomMultRef = useRef(1.0);
  const moonPivotRef = useRef<THREE.Group>(null);
  const coronaMeshRef = useRef<THREE.Mesh>(null);
  const sunMatRef = useRef<THREE.ShaderMaterial>(null);
  const coronaMatRef = useRef<THREE.ShaderMaterial>(null);
  const earthMatRef = useRef<THREE.ShaderMaterial>(null);
  const atmoMatsRef = useRef<Record<string, THREE.ShaderMaterial | null>>({});
  const beltRef = useRef<THREE.InstancedMesh>(null);
  const kuiperRef = useRef<THREE.InstancedMesh>(null);
  const cometRef = useRef<THREE.Group>(null);
  const asteroidCount =
    props.performanceProfile?.asteroidCount ?? (props.liteMode ? 36 : 88);
  const kuiperCount = props.liteMode ? 48 : 96;

  // FPS counter + alien proximity ref
  const fpsFramesRef = useRef(0);
  const fpsElapsedRef = useRef(0);
  const lastNearAlienRef = useRef(false);

  // Geometrias & shaders da Cúpula
  const orbitGeoms = useMemo(() => {
    const rec: Partial<Record<CupolaBodyId, THREE.BufferGeometry>> = {};
    for (const b of CUPOLA_BODIES) {
      if (b.orbitRadiusVisual > 0) {
        rec[b.id] = createOrbitLoopGeometry(b.orbitRadiusVisual);
      }
    }
    return rec;
  }, []);
  const saturnRingGeom = useMemo(
    () => createRadialRingGeometry(3.3, 5.7, 64),
    []
  );
  const uranusRingGeom = useMemo(
    () => createRadialRingGeometry(2.3, 3.0, 48),
    []
  );
  const moonOrbitGeom = useMemo(() => createOrbitLoopGeometry(2.6, 64), []);

  useEffect(() => {
    return () => {
      Object.values(orbitGeoms).forEach((g) => g?.dispose());
      saturnRingGeom.dispose();
      uranusRingGeom.dispose();
      moonOrbitGeom.dispose();
    };
  }, [orbitGeoms, saturnRingGeom, uranusRingGeom, moonOrbitGeom]);

  useEffect(() => {
    const mesh = beltRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < asteroidCount; i++) {
      const a = (i / asteroidCount) * Math.PI * 2 + (i % 7) * 0.04;
      const r = 20.4 + ((i * 37) % 100) / 42;
      const y = (((i * 29) % 100) / 100 - 0.5) * 1.1;
      const s = 0.08 + ((i * 19) % 10) * 0.011;
      dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      dummy.rotation.set(i * 0.7, i * 1.1, i * 0.5);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [asteroidCount]);

  useEffect(() => {
    const mesh = kuiperRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < kuiperCount; i++) {
      const a = (i / kuiperCount) * Math.PI * 2 + (i % 11) * 0.09;
      const r = 41.5 + ((i * 43) % 100) * 0.14;
      const y = (((i * 17) % 100) / 100 - 0.5) * 3.6;
      const s = 0.09 + ((i * 13) % 8) * 0.012;
      dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      dummy.rotation.set(i * 0.5, i * 0.9, i * 0.3);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [kuiperCount]);

  useEffect(() => {
    const ref = props.snapshotTriggerRef;
    if (!ref) return;
    ref.current = () => {
      try {
        gl.render(scene, camera);
        return gl.domElement.toDataURL("image/jpeg", 0.72);
      } catch {
        return null;
      }
    };
    return () => {
      ref.current = null;
    };
  }, [props.snapshotTriggerRef, gl, scene, camera]);

  const sunUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uActivity: { value: 0.35 },
      uLiteMode: { value: 0 },
    }),
    []
  );
  const coronaUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uActivity: { value: 0.35 },
      uHasCme: { value: 0 },
    }),
    []
  );
  const earthUniforms = useMemo(
    () => ({
      uDayMap: { value: planetTextures["/textures/earth.jpg"] },
      uNightMap: { value: planetTextures["/textures/earth.jpg"] },
      uCloudMap: { value: planetTextures["/textures/earth_clouds.jpg"] },
      uSunDir: { value: new THREE.Vector3(-1, 0, 0) },
      uTime: { value: 0 },
      uHighlight: { value: 0 },
    }),
    [planetTextures]
  );
  const atmoUniformsByBody = useMemo(() => {
    const map: Record<
      string,
      {
        uSunDir: { value: THREE.Vector3 };
        uAtmoColor: { value: THREE.Color };
        uIntensity: { value: number };
      }
    > = {};
    for (const b of CUPOLA_BODIES) {
      if (b.atmoColorHex) {
        map[b.id] = {
          uSunDir: { value: new THREE.Vector3(-1, 0, 0) },
          uAtmoColor: { value: new THREE.Color(b.atmoColorHex) },
          uIntensity: { value: b.atmoIntensity ?? 0.5 },
        };
      }
    }
    return map;
  }, []);

  // Teleporte rápido a partir do Minimapa / Mapa
  const lastTeleportNonceRef = useRef(0);
  useEffect(() => {
    if (
      props.teleportCommand &&
      props.teleportCommand.nonce !== lastTeleportNonceRef.current
    ) {
      lastTeleportNonceRef.current = props.teleportCommand.nonce;
      playerRef.current.x = props.teleportCommand.x;
      playerRef.current.y = 0;
      playerRef.current.z = props.teleportCommand.z;
      playerRef.current.vy = 0;
      playerRef.current.yaw = props.teleportCommand.yaw;
      camOrbitYawRef.current = props.teleportCommand.yaw;
    }
  }, [props.teleportCommand]);

  // Salto de setor / aproximação do foguete
  const lastRocketJumpNonceRef = useRef(0);
  useEffect(() => {
    if (
      props.rocketJumpCommand &&
      props.rocketJumpCommand.nonce !== lastRocketJumpNonceRef.current
    ) {
      lastRocketJumpNonceRef.current = props.rocketJumpCommand.nonce;
      rocketPosRef.current.set(...props.rocketJumpCommand.pos);
      rocketYawRef.current = props.rocketJumpCommand.yaw;
      rocketSpeedRef.current = 0;
      rocketVyRef.current = 0;
      rocketBankRef.current = 0;
      rocketPitchRef.current = 0;
    }
  }, [props.rocketJumpCommand]);

  // Controle de Dobra / Cúpula / Pouso em Superfície
  const { viewMode, effectsReduced, onWarpFrame, onWarpComplete } = props;
  const prevViewModeRef = useRef<GameViewMode>(viewMode);
  useEffect(() => {
    const prev = prevViewModeRef.current;
    prevViewModeRef.current = viewMode;
    if (viewMode === "warp") {
      warpElapsedRef.current = 0;
      warpDoneRef.current = false;
      if (effectsReduced) {
        warpDoneRef.current = true;
        onWarpFrame(0);
        onWarpComplete();
      }
    } else if (viewMode === "solar") {
      if (prev !== "surface") {
        rocketPosRef.current.set(0, 7, 36);
        rocketYawRef.current = 0;
        rocketSpeedRef.current = 0;
        rocketVyRef.current = 0;
        cameraRef.current.position.set(0, 26, 76);
        cameraRef.current.lookAt(0, 0, 0);
      }
    } else if (viewMode === "surface") {
      playerRef.current.x = 0;
      playerRef.current.y = 0;
      playerRef.current.z = 2.8;
      playerRef.current.vy = 0;
      playerRef.current.yaw = 0;
      playerRef.current.isGrounded = true;
      playerRef.current.isJetpacking = false;
      camOrbitYawRef.current = 0;
      camOrbitPitchRef.current = 0.28;
      camZoomDistRef.current = 7.4;
      applyFov(cameraRef.current, 60);
    } else if (viewMode === "hall") {
      applyFov(cameraRef.current, 62);
      if (playerRef.current.z < -20.5) {
        playerRef.current.x = 0;
        playerRef.current.z = -18.5;
        playerRef.current.yaw = Math.PI;
        camOrbitYawRef.current = Math.PI;
      }
    }
  }, [viewMode, effectsReduced, onWarpFrame, onWarpComplete]);

  useEffect(() => {
    planetDragYawRef.current = 0.6;
    planetDragPitchRef.current = 0.28;
    planetZoomMultRef.current = 1.0;
  }, [props.selectedDestinationId]);

  // Comemoração visual ao coletar estrela
  const prevStarCountRef = useRef(props.collectedStars.size);
  useEffect(() => {
    if (props.collectedStars.size > prevStarCountRef.current) {
      playerRef.current.celebrateUntil = performance.now() + 1800;
    }
    prevStarCountRef.current = props.collectedStars.size;
  }, [props.collectedStars.size]);

  const smoothedCamTargetRef = useRef(new THREE.Vector3(0, 1.25, 3.8));
  const lastEmoteNonceRef = useRef(0);
  useEffect(() => {
    if (
      !props.emoteCommand ||
      props.emoteCommand.nonce === lastEmoteNonceRef.current
    ) {
      return;
    }
    lastEmoteNonceRef.current = props.emoteCommand.nonce;
    const nowMs = performance.now();
    if (props.emoteCommand.kind === "interact") {
      playerRef.current.interactUntil = nowMs + 650;
    } else if (props.emoteCommand.kind === "wave") {
      playerRef.current.emote = "wave";
      playerRef.current.emoteUntil = nowMs + 1800;
    } else {
      playerRef.current.celebrateUntil = nowMs + 1900;
    }
  }, [props.emoteCommand]);

  const tmpVec = useMemo(() => new THREE.Vector3(), []);
  const tmpCamTarget = useMemo(() => new THREE.Vector3(), []);
  const tmpDesiredCam = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const activeCam = cameraRef.current;
    const input = props.inputRef.current;

    // Medição de FPS
    fpsFramesRef.current += 1;
    fpsElapsedRef.current += delta;
    if (fpsElapsedRef.current >= 1) {
      props.onFpsSample(
        Math.round(fpsFramesRef.current / fpsElapsedRef.current)
      );
      fpsFramesRef.current = 0;
      fpsElapsedRef.current = 0;
    }

    const {
      dragYaw,
      dragPitch,
      wheelZoom: wheelDelta,
    } = props.onConsumePointerDeltas();

    // ============================================================
    // 1. TRANSIÇÃO DE DOBRA (WARP)
    // ============================================================
    if (props.viewMode === "warp") {
      if (props.effectsReduced) return;
      warpElapsedRef.current += dt;
      const t = Math.min(1, warpElapsedRef.current / 1.15);
      props.onWarpFrame(t);
      applyFov(activeCam, 62 + Math.sin(t * Math.PI * 0.72) * 58);
      activeCam.position.set(0, 2.5, -21 - t * 9);
      activeCam.lookAt(0, 2.5, -60);
      if (t >= 1 && !warpDoneRef.current) {
        warpDoneRef.current = true;
        applyFov(activeCam, 50);
        props.onWarpComplete();
      }
      return;
    }

    // ============================================================
    // 1.5. MODO SUPERFÍCIE PLANETÁRIA (ASTRONAUTA POUSADO NO PLANETA!)
    // ============================================================
    if (props.viewMode === "surface") {
      const p = playerRef.current;
      const gRatio = Math.max(
        0.28,
        Math.min(2.6, props.surfaceDestination?.gravityRatio ?? 1.0)
      );

      camOrbitYawRef.current -= dragYaw * 1.1;
      camOrbitPitchRef.current = THREE.MathUtils.clamp(
        camOrbitPitchRef.current + dragPitch * 0.9,
        0.04,
        1.15
      );
      if (Math.abs(wheelDelta) > 0.001) {
        camZoomDistRef.current = THREE.MathUtils.clamp(
          camZoomDistRef.current + wheelDelta * 0.005,
          4.2,
          15.5
        );
      }

      const rawForward =
        (input.forward ? 1 : 0) - (input.backward ? 1 : 0) - input.joyY;
      const rawStrafe =
        (input.right ? 1 : 0) - (input.left ? 1 : 0) + input.joyX;
      const inputMag = Math.min(1, Math.hypot(rawForward, rawStrafe));
      const sprinting = input.sprint && inputMag > 0.1;
      const moveSpeed = sprinting ? 9.2 : 5.6;

      if (inputMag > 0.05) {
        const camSin = Math.sin(camOrbitYawRef.current);
        const camCos = Math.cos(camOrbitYawRef.current);
        const dirX = -camSin * rawForward + camCos * rawStrafe;
        const dirZ = -camCos * rawForward - camSin * rawStrafe;
        const len = Math.hypot(dirX, dirZ) || 1;
        const nx = dirX / len;
        const nz = dirZ / len;

        let nextX = p.x + nx * moveSpeed * inputMag * dt;
        let nextZ = p.z + nz * moveSpeed * inputMag * dt;
        const distSurf = Math.hypot(nextX, nextZ);
        if (distSurf > 14.2) {
          nextX *= 14.2 / distSurf;
          nextZ *= 14.2 / distSurf;
        }
        const safeSurf = resolveCircleObstacles(
          nextX,
          nextZ,
          SURFACE_OBSTACLES,
          0.52
        );
        p.x = safeSurf.x;
        p.z = safeSurf.z;
        p.speed = moveSpeed * inputMag;
        const desiredYaw = Math.atan2(-nx, -nz);
        p.yaw += wrapAngleDelta(p.yaw, desiredYaw) * Math.min(1, dt * 14);
      } else {
        p.speed = 0;
      }
      p.isSprinting = sprinting;

      // Pulo realista proporcional à gravidade real do planeta!
      const justPressedJump = input.jump && !prevJumpPressedRef.current;
      prevJumpPressedRef.current = input.jump;
      const planetGrav = 15.8 * gRatio;

      if (justPressedJump && p.isGrounded) {
        p.vy = 7.8;
        p.isGrounded = false;
        props.onJumpTriggered();
      }
      if (input.jump && !p.isGrounded && p.vy < 6.5 && p.y < 8.5) {
        p.vy += (planetGrav + 11.5) * dt;
        p.isJetpacking = true;
      } else {
        p.isJetpacking = false;
      }

      p.vy -= planetGrav * dt;
      p.y += p.vy * dt;
      if (p.y <= 0) {
        p.y = 0;
        p.vy = 0;
        p.isGrounded = true;
        p.isJetpacking = false;
      } else if (p.y > 9.5) {
        p.y = 9.5;
        if (p.vy > 0) p.vy = 0;
      }

      // Câmera aberta na superfície planetária
      if (props.cameraMode === "first-person") {
        applyFov(activeCam, sprinting ? 74 : 68);
        tmpDesiredCam.set(p.x, p.y + 1.55, p.z);
        activeCam.position.lerp(tmpDesiredCam, Math.min(1, dt * 18));
        const lookX =
          p.x -
          Math.sin(camOrbitYawRef.current) *
            Math.cos(camOrbitPitchRef.current) *
            10;
        const lookY =
          p.y + 1.55 - Math.sin(camOrbitPitchRef.current - 0.15) * 8;
        const lookZ =
          p.z -
          Math.cos(camOrbitYawRef.current) *
            Math.cos(camOrbitPitchRef.current) *
            10;
        activeCam.lookAt(lookX, lookY, lookZ);
      } else if (props.cameraMode === "top-down") {
        applyFov(activeCam, 54);
        tmpDesiredCam.set(p.x, 22, p.z + 11);
        activeCam.position.lerp(tmpDesiredCam, Math.min(1, dt * 7));
        activeCam.lookAt(p.x, 0.8, p.z);
      } else {
        applyFov(activeCam, sprinting ? 65 : 60);
        const dist = camZoomDistRef.current;
        const hDist = Math.cos(camOrbitPitchRef.current) * dist;
        const vDist = Math.sin(camOrbitPitchRef.current) * dist + 1.9;
        tmpDesiredCam.set(
          p.x + Math.sin(camOrbitYawRef.current) * hDist,
          p.y + vDist,
          p.z + Math.cos(camOrbitYawRef.current) * hDist
        );
        activeCam.position.lerp(tmpDesiredCam, Math.min(1, dt * 10));
        tmpCamTarget.set(p.x, p.y + 1.35, p.z);
        activeCam.lookAt(tmpCamTarget);
      }

      // Verifica coleta das 3 Amostras Científicas na superfície planetária!
      for (let idx = 0; idx < SURFACE_SAMPLE_POSITIONS.length; idx++) {
        if (props.collectedSurfaceSamples.has(idx)) continue;
        const pos = SURFACE_SAMPLE_POSITIONS[idx];
        const sd = Math.hypot(p.x - pos[0], p.z - pos[2]);
        if (sd < 1.75) {
          props.onCollectSurfaceSample(idx);
        }
      }

      // Envia pose para amigos online na mesma superfície (~10x/s)
      telemetryAccumRef.current += dt;
      if (telemetryAccumRef.current > 0.1) {
        telemetryAccumRef.current = 0;
        props.onTelemetrySample({
          x: p.x,
          y: p.y,
          z: p.z,
          yaw: p.yaw,
          wing: "central",
          sector: "sistema-solar",
          rocketSpeed: p.speed,
        });
      }

      return;
    }

    // ============================================================
    // 2. UNIVERSO 3D (SISTEMA SOLAR + EXOPLANETAS + OUTRAS GALÁXIAS!)
    // ============================================================
    if (props.viewMode === "solar") {
      // Atualiza órbitas dos planetas (efeméride real JPL no modo Orrery; pausa quando focado)
      const isOrrery = props.solarMode === "orrery" && orreryAngles !== null;
      const pauseOrbits =
        isOrrery ||
        props.effectsReduced ||
        Boolean(props.selectedDestinationId);
      for (const body of CUPOLA_BODIES) {
        const effOrbit = getEffectiveOrbitRadius(body, props.realScaleMode);
        if (effOrbit > 0) {
          if (isOrrery && typeof orreryAngles[body.id] === "number") {
            orbitAnglesRef.current[body.id] = orreryAngles[body.id] as number;
          } else if (!pauseOrbits) {
            orbitAnglesRef.current[body.id] += body.orbitalSpeed * dt * 0.28;
          }
          const a = orbitAnglesRef.current[body.id];
          const x = Math.cos(a) * effOrbit;
          const z = Math.sin(a) * effOrbit;
          bodyWorldPosRef.current[body.id].set(x, 0, z);
          const grp = bodyGroupsRef.current[body.id];
          if (grp) grp.position.set(x, 0, z);

          const atmoMat = atmoMatsRef.current[body.id];
          if (atmoMat) {
            tmpVec.set(-x, 0, -z).normalize();
            atmoMat.uniforms.uSunDir.value.copy(tmpVec);
          }
        }
        const spin = bodySpinsRef.current[body.id];
        if (spin && !props.effectsReduced) {
          // O planeta continua girando naturalmente no próprio eixo — o mouse orbita a CÂMERA ao redor dele!
          spin.rotation.y += body.rotationSpeed * dt * 0.65;
        }
      }

      if (moonPivotRef.current && !props.effectsReduced) {
        moonPivotRef.current.rotation.y += dt * 0.85;
      }
      if (beltRef.current && !props.effectsReduced) {
        beltRef.current.rotation.y += dt * 0.045;
      }
      if (cometRef.current && !props.effectsReduced) {
        const t = state.clock.elapsedTime * 0.22;
        const cx = Math.cos(t) * 56;
        const cz = Math.sin(t) * 34 - 16;
        const cy = 14 + Math.sin(t * 2) * 4;
        cometRef.current.position.set(cx, cy, cz);
        cometRef.current.lookAt(
          Math.cos(t + 0.05) * 56,
          cy,
          Math.sin(t + 0.05) * 34 - 16
        );
      }
      if (coronaMeshRef.current) {
        coronaMeshRef.current.quaternion.copy(activeCam.quaternion);
      }
      if (sunMatRef.current) {
        sunMatRef.current.uniforms.uTime.value += props.effectsReduced ? 0 : dt;
        sunMatRef.current.uniforms.uActivity.value = props.solarAlert.intensity;
      }
      if (coronaMatRef.current) {
        coronaMatRef.current.uniforms.uTime.value += props.effectsReduced
          ? 0
          : dt;
        coronaMatRef.current.uniforms.uActivity.value =
          props.solarAlert.intensity;
      }
      if (earthMatRef.current) {
        earthMatRef.current.uniforms.uTime.value += props.effectsReduced
          ? 0
          : dt;
        tmpVec
          .copy(bodyWorldPosRef.current.terra)
          .multiplyScalar(-1)
          .normalize();
        earthMatRef.current.uniforms.uSunDir.value.copy(tmpVec);
      }

      const selectedDest = props.selectedDestinationId
        ? getCosmicDestinationById(props.selectedDestinationId)
        : null;

      if (selectedDest) {
        applyFov(activeCam, 50);
        // Arrastar orbita a CÂMERA 360° ao redor do planeta (vendo lado dia/noite, luas e espaço ao redor!)
        planetDragYawRef.current -= dragYaw * 1.15;
        planetDragPitchRef.current = THREE.MathUtils.clamp(
          planetDragPitchRef.current + dragPitch * 0.9,
          -1.05,
          1.05
        );
        if (Math.abs(wheelDelta) > 0.001) {
          planetZoomMultRef.current = THREE.MathUtils.clamp(
            planetZoomMultRef.current + wheelDelta * 0.0008,
            0.55,
            2.4
          );
        }

        const solarBody = CUPOLA_BODIES.find((b) => b.id === selectedDest.id);
        const targetPos = solarBody
          ? bodyWorldPosRef.current[solarBody.id]
          : tmpCamTarget.set(...selectedDest.spacePos);

        const baseDist = solarBody
          ? solarBody.id === "sol"
            ? 15.2
            : solarBody.id === "saturno"
              ? 12.6
              : solarBody.id === "terra"
                ? 7.2
                : solarBody.radiusVisual * 3.8 + 1.8
          : selectedDest.sector === "galaxias"
            ? selectedDest.visualRadius * 2.55
            : selectedDest.visualRadius * 3.6 + 2.4;

        const orbitDist = baseDist * planetZoomMultRef.current;
        const hDist = Math.cos(planetDragPitchRef.current) * orbitDist;
        const vDist = Math.sin(planetDragPitchRef.current) * orbitDist;

        tmpDesiredCam.set(
          targetPos.x + Math.sin(planetDragYawRef.current) * hDist,
          targetPos.y + vDist,
          targetPos.z + Math.cos(planetDragYawRef.current) * hDist
        );
        activeCam.position.lerp(tmpDesiredCam, Math.min(1, dt * 6.0));
        activeCam.lookAt(targetPos);
      } else if (props.rocketFlightMode) {
        // MODO JOGO: PILOTAR O SPACE SHUTTLE NASA PELO UNIVERSO TODO (COM PILOTO AUTOMÁTICO!)
        const autoDest = props.autopilotTargetId
          ? getCosmicDestinationById(props.autopilotTargetId)
          : null;

        let steer =
          (input.left ? 1 : 0) - (input.right ? 1 : 0) - input.joyX * 0.9;
        let thrustInput =
          (input.forward ? 1 : 0) - (input.backward ? 1 : 0) - input.joyY;
        let verticalInput = (input.jump ? 1 : 0) - (input.descend ? 1 : 0);

        if (
          autoDest &&
          !input.forward &&
          !input.backward &&
          !input.left &&
          !input.right
        ) {
          const solarPos =
            autoDest.sector === "sistema-solar"
              ? bodyWorldPosRef.current[autoDest.id as CupolaBodyId]
              : null;
          const tx = solarPos ? solarPos.x : autoDest.spacePos[0];
          const ty = (solarPos ? solarPos.y : autoDest.spacePos[1]) + 1.2;
          const tz = solarPos ? solarPos.z : autoDest.spacePos[2];
          const dx = tx - rocketPosRef.current.x;
          const dy = ty - rocketPosRef.current.y;
          const dz = tz - rocketPosRef.current.z;
          const distToTarget = Math.hypot(dx, dy, dz);
          const arriveDist =
            autoDest.sector === "galaxias"
              ? autoDest.visualRadius + 14
              : autoDest.visualRadius + 5.8;

          if (distToTarget <= arriveDist) {
            rocketSpeedRef.current = THREE.MathUtils.lerp(
              rocketSpeedRef.current,
              0,
              dt * 8
            );
            props.onAutopilotArrived(autoDest.id);
          } else {
            const desiredYaw = Math.atan2(-dx, -dz);
            const diffYaw = wrapAngleDelta(rocketYawRef.current, desiredYaw);
            steer = THREE.MathUtils.clamp(diffYaw * 2.2, -1.2, 1.2);
            thrustInput = distToTarget > arriveDist + 14 ? 1.25 : 0.72;
            verticalInput = THREE.MathUtils.clamp(dy * 0.16, -1, 1);
          }
        }

        rocketYawRef.current += steer * dt * 2.2 - dragYaw * 0.48;
        rocketBankRef.current = THREE.MathUtils.lerp(
          rocketBankRef.current,
          THREE.MathUtils.clamp(steer * 0.5, -0.58, 0.58),
          dt * 7.0
        );
        rocketPitchRef.current = THREE.MathUtils.lerp(
          rocketPitchRef.current,
          verticalInput * 0.28,
          dt * 6.0
        );

        const tier =
          ROCKET_THROTTLE_TIERS[clampThrottleTier(props.throttleTier ?? 1)];
        const nearBodyAssist =
          lastSpaceDestRef.current !== null && !input.sprint && !autoDest;
        const baseMaxSpd = autoDest
          ? 52 * Math.max(1.25, tier.speedMult)
          : input.sprint
            ? 56 * tier.speedMult
            : nearBodyAssist
              ? 17 * Math.min(1.3, tier.speedMult)
              : 30 * tier.speedMult;
        const maxSpd = Math.min(baseMaxSpd, 210);
        const targetSpd = thrustInput * maxSpd;
        // Inércia espacial suave: acelera rápido e desliza suavemente sem travar seco!
        rocketSpeedRef.current = THREE.MathUtils.lerp(
          rocketSpeedRef.current,
          targetSpd,
          dt * (Math.abs(thrustInput) > 0.05 ? 4.2 : 2.1)
        );
        rocketVyRef.current = THREE.MathUtils.lerp(
          rocketVyRef.current,
          verticalInput * (input.sprint ? 26 : 16),
          dt * 5.0
        );

        const fwdX = -Math.sin(rocketYawRef.current);
        const fwdZ = -Math.cos(rocketYawRef.current);
        rocketPosRef.current.x += fwdX * rocketSpeedRef.current * dt;
        rocketPosRef.current.z += fwdZ * rocketSpeedRef.current * dt;
        rocketPosRef.current.y = THREE.MathUtils.clamp(
          rocketPosRef.current.y + rocketVyRef.current * dt,
          -28,
          52
        );

        // Fronteira ampla de voo cobrindo Sistema Solar + Exoplanetas + todas as 12 Galáxias!
        const distOrigin = Math.hypot(
          rocketPosRef.current.x,
          rocketPosRef.current.z
        );
        if (distOrigin > 320) {
          rocketPosRef.current.x *= 320 / distOrigin;
          rocketPosRef.current.z *= 320 / distOrigin;
        }
        if (distOrigin < 6.4 && Math.abs(rocketPosRef.current.y) < 6.4) {
          rocketPosRef.current.x *= 6.4 / (distOrigin || 1);
          rocketPosRef.current.z *= 6.4 / (distOrigin || 1);
        }

        if (rocketGroupRef.current) {
          rocketGroupRef.current.position.copy(rocketPosRef.current);
          rocketGroupRef.current.rotation.set(
            rocketPitchRef.current,
            rocketYawRef.current,
            rocketBankRef.current
          );
        }
        if (rocketFlameRef.current) {
          const boostScale =
            Math.abs(rocketSpeedRef.current) > 1
              ? (input.sprint ? 1.85 : 1.1) +
                Math.sin(state.clock.elapsedTime * 38) * 0.28
              : 0.35;
          rocketFlameRef.current.scale.set(
            input.sprint ? 1.35 : 1,
            boostScale,
            input.sprint ? 1.35 : 1
          );
        }

        const spdAbs = Math.abs(rocketSpeedRef.current);
        const targetFov = props.rocketCockpitView
          ? spdAbs > 90
            ? 74
            : 62
          : spdAbs > 90
            ? 72
            : input.sprint && thrustInput > 0
              ? 66
              : 56;
        applyFov(activeCam, targetFov);
        if (props.rocketCockpitView) {
          tmpDesiredCam.set(
            rocketPosRef.current.x + fwdX * 1.45,
            rocketPosRef.current.y + 0.55,
            rocketPosRef.current.z + fwdZ * 1.45
          );
          tmpCamTarget.set(
            rocketPosRef.current.x + fwdX * 26,
            rocketPosRef.current.y + 0.25 + rocketPitchRef.current * 14,
            rocketPosRef.current.z + fwdZ * 26
          );
          activeCam.position.lerp(tmpDesiredCam, Math.min(1, dt * 10));
          activeCam.lookAt(tmpCamTarget);
        } else {
          tmpDesiredCam.set(
            rocketPosRef.current.x - fwdX * 11.2,
            rocketPosRef.current.y + 4.4,
            rocketPosRef.current.z - fwdZ * 11.2
          );
          activeCam.position.lerp(tmpDesiredCam, Math.min(1, dt * 6.5));
          tmpCamTarget.set(
            rocketPosRef.current.x + fwdX * 7,
            rocketPosRef.current.y + 0.6,
            rocketPosRef.current.z + fwdZ * 7
          );
          activeCam.lookAt(tmpCamTarget);
        }

        // Radar de proximidade em TODOS os 19 destinos (Sistema Solar, Exoplanetas e Galáxias!)
        let closestDestId: string | null = null;
        let closestDist = Infinity;
        for (const dest of ALL_COSMIC_DESTINATIONS) {
          const solarPos =
            dest.sector === "sistema-solar"
              ? bodyWorldPosRef.current[dest.id as CupolaBodyId]
              : null;
          const dx =
            rocketPosRef.current.x - (solarPos ? solarPos.x : dest.spacePos[0]);
          const dy =
            rocketPosRef.current.y - (solarPos ? solarPos.y : dest.spacePos[1]);
          const dz =
            rocketPosRef.current.z - (solarPos ? solarPos.z : dest.spacePos[2]);
          const d = Math.hypot(dx, dy, dz);
          const trigger =
            dest.sector === "galaxias"
              ? dest.visualRadius + 18
              : dest.visualRadius + 7.5;
          if (d < trigger && d < closestDist) {
            closestDist = d;
            closestDestId = dest.id;
          }
        }
        if (closestDestId !== lastSpaceDestRef.current) {
          lastSpaceDestRef.current = closestDestId;
          props.onNearbyDestinationChange(closestDestId);
        }

        for (const star of COSMIC_STARS) {
          if (star.location !== "space" || props.collectedStars.has(star.id)) {
            continue;
          }
          const sd = Math.hypot(
            rocketPosRef.current.x - star.pos[0],
            rocketPosRef.current.y - star.pos[1],
            rocketPosRef.current.z - star.pos[2]
          );
          if (sd < 3.6) {
            props.onCollectStar(star.id);
          }
        }

        telemetryAccumRef.current += dt;
        if (telemetryAccumRef.current > 0.12) {
          telemetryAccumRef.current = 0;
          const detectedSector: CosmicSectorId =
            distOrigin > 120
              ? "galaxias"
              : distOrigin > 64
                ? "exoplanetas"
                : "sistema-solar";
          props.onTelemetrySample({
            x: rocketPosRef.current.x,
            y: rocketPosRef.current.y,
            z: rocketPosRef.current.z,
            yaw: rocketYawRef.current,
            wing: "norte",
            sector: detectedSector,
            rocketSpeed: Math.abs(rocketSpeedRef.current),
          });
        }
      } else {
        // Visão panorâmica orbital / Orrery com câmera 360° arrastável + zoom!
        applyFov(activeCam, 50);
        overviewYawRef.current -= dragYaw * 0.9;
        overviewPitchRef.current = THREE.MathUtils.clamp(
          overviewPitchRef.current + dragPitch * 0.75,
          0.08,
          1.32
        );
        if (Math.abs(wheelDelta) > 0.001) {
          overviewDistRef.current = THREE.MathUtils.clamp(
            overviewDistRef.current + wheelDelta * 0.04,
            26,
            190
          );
        }
        const driftYaw =
          props.effectsReduced || props.solarMode === "orrery"
            ? 0
            : Math.sin(state.clock.elapsedTime * 0.08) * 0.08;
        const yaw = overviewYawRef.current + driftYaw;
        const pitch = overviewPitchRef.current;
        const dist = overviewDistRef.current;
        tmpDesiredCam.set(
          Math.sin(yaw) * Math.cos(pitch) * dist,
          Math.sin(pitch) * dist,
          Math.cos(yaw) * Math.cos(pitch) * dist
        );
        activeCam.position.lerp(tmpDesiredCam, Math.min(1, dt * 6.5));
        activeCam.lookAt(0, 0, 0);
        if (lastSpaceDestRef.current !== null) {
          lastSpaceDestRef.current = null;
          props.onNearbyDestinationChange(null);
        }
      }

      // Projeta etiquetas HTML clicáveis APENAS para alvo/selecionado, mais próximo e até 5 do setor atual (Estágio M3!)
      const activeSector = props.activeSpaceSector ?? "sistema-solar";
      const candidates = ALL_COSMIC_DESTINATIONS.map((dest) => {
        const solarPos =
          dest.sector === "sistema-solar"
            ? bodyWorldPosRef.current[dest.id as CupolaBodyId]
            : null;
        const wx = solarPos ? solarPos.x : dest.spacePos[0];
        const wy =
          (solarPos ? solarPos.y : dest.spacePos[1]) + dest.visualRadius + 1.1;
        const wz = solarPos ? solarPos.z : dest.spacePos[2];
        const camDist = activeCam.position.distanceTo(tmpVec.set(wx, wy, wz));
        return { dest, wx, wy, wz, camDist };
      });
      const allowedIds = new Set<string>();
      if (props.selectedDestinationId)
        allowedIds.add(props.selectedDestinationId);
      if (props.autopilotTargetId) allowedIds.add(props.autopilotTargetId);
      if (lastSpaceDestRef.current) allowedIds.add(lastSpaceDestRef.current);

      const sectorTop = candidates
        .filter((c) => c.dest.sector === activeSector)
        .sort((a, b) => a.camDist - b.camDist)
        .slice(0, 5);
      for (const item of sectorTop) {
        allowedIds.add(item.dest.id);
      }

      for (const { dest, wx, wy, wz, camDist } of candidates) {
        const maxLabelDist = dest.sector === "galaxias" ? 320 : 125;
        if (!allowedIds.has(dest.id) || camDist > maxLabelDist) {
          props.onProjectMarker(dest.id, 0, 0, false);
          continue;
        }

        tmpVec.set(wx, wy, wz).project(activeCam);
        if (
          tmpVec.z > 1 ||
          tmpVec.x < -1.05 ||
          tmpVec.x > 1.05 ||
          tmpVec.y < -1.05 ||
          tmpVec.y > 1.05
        ) {
          props.onProjectMarker(dest.id, 0, 0, false);
        } else {
          props.onProjectMarker(
            dest.id,
            (tmpVec.x * 0.5 + 0.5) * size.width,
            (-tmpVec.y * 0.5 + 0.5) * size.height,
            true
          );
        }
      }
      return;
    }

    // ============================================================
    // 3. MODO NAVE-OBSERVATÓRIO (TOUR 3D GUIADO OU JOGO LIVRE!)
    // ============================================================
    const p = playerRef.current;

    // APRESENTAÇÃO 3D VIVA: Comandante Astro caminha, acena, pula com Jetpack e guia a câmera!
    if (props.guidedTourStep !== null) {
      const stop =
        GUIDED_TOUR_STOPS[props.guidedTourStep] ?? GUIDED_TOUR_STOPS[0];
      const dx = stop.astroPos[0] - p.x;
      const dz = stop.astroPos[2] - p.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.28) {
        const moveStep = Math.min(dist, 9.5 * dt);
        p.x += (dx / dist) * moveStep;
        p.z += (dz / dist) * moveStep;
        p.speed = 6.2;
        p.isSprinting = dist > 5;
        const walkYaw = Math.atan2(-dx, -dz);
        p.yaw += wrapAngleDelta(p.yaw, walkYaw) * Math.min(1, dt * 10);
      } else {
        p.speed = 0;
        p.isSprinting = false;
        p.yaw += wrapAngleDelta(p.yaw, stop.astroYaw) * Math.min(1, dt * 8);
      }

      if (stop.astroCelebrate && dist <= 0.6) {
        p.celebrateUntil = performance.now() + 400;
      }

      if (stop.astroJump && dist <= 0.6) {
        const jumpWave = Math.max(0, Math.sin(state.clock.elapsedTime * 2.6));
        p.y = jumpWave * 1.35;
        p.isGrounded = p.y < 0.08;
        p.isJetpacking = jumpWave > 0.35;
      } else {
        p.y = THREE.MathUtils.lerp(p.y, 0, dt * 8);
        p.isGrounded = p.y < 0.08;
        p.isJetpacking = false;
      }

      applyFov(activeCam, 56);
      tmpDesiredCam.set(stop.camPos[0], stop.camPos[1], stop.camPos[2]);
      activeCam.position.lerp(tmpDesiredCam, Math.min(1, dt * 4.2));
      tmpCamTarget.set(stop.camLookAt[0], stop.camLookAt[1], stop.camLookAt[2]);
      activeCam.lookAt(tmpCamTarget);
      return;
    }

    // Órbita da câmera com mouse drag + zoom com scroll
    camOrbitYawRef.current -= dragYaw * 1.1;
    camOrbitPitchRef.current = THREE.MathUtils.clamp(
      camOrbitPitchRef.current + dragPitch * 0.9,
      -0.15,
      1.15
    );
    if (Math.abs(wheelDelta) > 0.001) {
      camZoomDistRef.current = THREE.MathUtils.clamp(
        camZoomDistRef.current + wheelDelta * 0.005,
        3.6,
        13.5
      );
    }

    // Vetor de entrada relativo à orientação atual da câmera!
    const rawForward =
      (input.forward ? 1 : 0) - (input.backward ? 1 : 0) - input.joyY;
    const rawStrafe = (input.right ? 1 : 0) - (input.left ? 1 : 0) + input.joyX;

    const inputMag = Math.min(1, Math.hypot(rawForward, rawStrafe));
    const sprinting = input.sprint && inputMag > 0.1;
    const moveSpeed = sprinting
      ? OBSERVATORY_BOUNDS.sprintSpeed
      : OBSERVATORY_BOUNDS.walkSpeed;

    if (inputMag > 0.05) {
      const camSin = Math.sin(camOrbitYawRef.current);
      const camCos = Math.cos(camOrbitYawRef.current);
      // Frente da câmera no plano XZ: (-sin, -cos); Direita: (cos, -sin)
      const dirX = -camSin * rawForward + camCos * rawStrafe;
      const dirZ = -camCos * rawForward - camSin * rawStrafe;
      const len = Math.hypot(dirX, dirZ) || 1;
      const nx = dirX / len;
      const nz = dirZ / len;

      const prevX = p.x;
      const prevZ = p.z;
      const safePos = clampAndResolveObservatory(
        p.x + nx * moveSpeed * inputMag * dt,
        p.z + nz * moveSpeed * inputMag * dt,
        0.48
      );
      p.x = safePos.x;
      p.z = safePos.z;
      // Velocidade real deslocada: elimina deslizamento de pés contra paredes/obstáculos
      p.speed = Math.hypot(p.x - prevX, p.z - prevZ) / Math.max(dt, 0.001);

      // Personagem gira suavemente para a direção da caminhada!
      const desiredYaw = Math.atan2(-nx, -nz);
      p.yaw += wrapAngleDelta(p.yaw, desiredYaw) * Math.min(1, dt * 14);
    } else {
      p.speed = 0;
    }
    p.isSprinting = sprinting;
    p.viewMode = "hall";

    // Física de Pulo + Jetpack + Gravidade Zero (respeita teto real da ala!)
    const localMaxY = getObservatoryCeilingHeight(p.x, p.z);
    const justPressedJump = input.jump && !prevJumpPressedRef.current;
    prevJumpPressedRef.current = input.jump;

    const grav = props.exhibitState.zeroG
      ? OBSERVATORY_BOUNDS.zeroGGravity
      : OBSERVATORY_BOUNDS.gravity;

    if (justPressedJump && p.isGrounded) {
      p.vy = props.exhibitState.zeroG
        ? OBSERVATORY_BOUNDS.zeroGJumpVelocity
        : OBSERVATORY_BOUNDS.jumpVelocity;
      p.isGrounded = false;
      props.onJumpTriggered();
    }

    if (props.exhibitState.zeroG && input.descend && !p.isGrounded) {
      p.vy = Math.max(-5.2, p.vy - OBSERVATORY_BOUNDS.jetpackThrust * dt);
      p.isJetpacking = false;
    } else if (input.jump && !p.isGrounded && p.vy < 4.5 && p.y < localMaxY) {
      p.vy += OBSERVATORY_BOUNDS.jetpackThrust * dt;
      p.isJetpacking = true;
    } else {
      p.isJetpacking = false;
    }

    p.vy -= grav * dt;
    p.y += p.vy * dt;

    if (p.y <= 0) {
      p.y = 0;
      p.vy = 0;
      p.isGrounded = true;
      p.isJetpacking = false;
    } else if (p.y > localMaxY) {
      p.y = localMaxY;
      if (p.vy > 0) p.vy = 0;
    }

    // Posicionamento da Câmera conforme o modo escolhido (3ª Pessoa / 1ª Pessoa / Mapa Aéreo)
    if (props.cameraMode === "first-person") {
      applyFov(activeCam, sprinting ? 74 : 68);
      tmpDesiredCam.set(p.x, p.y + 1.55, p.z);
      activeCam.position.lerp(tmpDesiredCam, Math.min(1, dt * 18));
      const lookX =
        p.x -
        Math.sin(camOrbitYawRef.current) *
          Math.cos(camOrbitPitchRef.current) *
          8;
      const lookY = p.y + 1.55 - Math.sin(camOrbitPitchRef.current - 0.15) * 6;
      const lookZ =
        p.z -
        Math.cos(camOrbitYawRef.current) *
          Math.cos(camOrbitPitchRef.current) *
          8;
      activeCam.lookAt(lookX, lookY, lookZ);
    } else if (props.cameraMode === "top-down") {
      applyFov(activeCam, 52);
      tmpDesiredCam.set(p.x, 16.5, p.z + 8.5);
      activeCam.position.lerp(tmpDesiredCam, Math.min(1, dt * 7));
      activeCam.lookAt(p.x, 0.8, p.z);
    } else {
      // 3ª PESSOA ESTILO JOGO (spring-follow suave + anti-clipping de parede e teto)
      applyFov(activeCam, sprinting ? 65 : 60);
      const dist = camZoomDistRef.current;
      const hDist = Math.cos(camOrbitPitchRef.current) * dist;
      const vDist = Math.sin(camOrbitPitchRef.current) * dist + 1.65;
      const rawCamX = p.x + Math.sin(camOrbitYawRef.current) * hDist;
      const rawCamZ = p.z + Math.cos(camOrbitYawRef.current) * hDist;
      const safeCam = clampObservatoryCameraPosition(
        rawCamX,
        p.y + vDist,
        rawCamZ,
        p.x,
        p.z
      );
      tmpDesiredCam.set(safeCam.x, safeCam.y, safeCam.z);
      const camAlpha = 1 - Math.exp(-10.5 * dt);
      const tgtAlpha = 1 - Math.exp(-12.0 * dt);
      activeCam.position.lerp(tmpDesiredCam, camAlpha);
      tmpCamTarget.set(p.x, p.y + 1.25, p.z);
      smoothedCamTargetRef.current.lerp(tmpCamTarget, tgtAlpha);
      activeCam.lookAt(smoothedCamTargetRef.current);
    }

    // Verifica coleta das 8 Estrelas Douradas dentro da Nave!
    for (const star of COSMIC_STARS) {
      if (star.location !== "ship" || props.collectedStars.has(star.id)) {
        continue;
      }
      const d = Math.hypot(
        p.x - star.pos[0],
        p.y + 0.9 - star.pos[1],
        p.z - star.pos[2]
      );
      if (d < 1.65) {
        props.onCollectStar(star.id);
      }
    }

    // Dispara dobra automaticamente ao entrar direto no Portal Norte!
    const distWarp = Math.hypot(
      p.x - OBSERVATORY_BOUNDS.warpGatePos[0],
      p.z - OBSERVATORY_BOUNDS.warpGatePos[1]
    );
    if (distWarp < 1.65) {
      props.onRequestWarp();
      return;
    }

    // Atualiza interativo mais próximo e alvo do olhar da cabeça
    const nearest = findNearestInteractable(p.x, p.z);
    if (nearest?.kind === "station") {
      p.lookTargetPos = nearest.station.pos;
    } else if (nearest?.kind === "toy") {
      p.lookTargetPos = nearest.toy.pos;
    } else if (
      props.alienActive &&
      Math.hypot(p.x - ALIEN_VISITOR_POS[0], p.z - ALIEN_VISITOR_POS[1]) < 5.0
    ) {
      p.lookTargetPos = ALIEN_VISITOR_POS;
    } else {
      p.lookTargetPos = null;
    }
    const key = nearest
      ? nearest.kind === "station"
        ? `s:${nearest.station.id}`
        : nearest.kind === "toy"
          ? `t:${nearest.toy.id}`
          : "warp"
      : "none";
    if (key !== lastNearbyKeyRef.current) {
      lastNearbyKeyRef.current = key;
      props.onNearbyChange(nearest);
    }

    // Verifica proximidade com o Visitante Alienígena Zorg (Easter Egg!)
    const nearAlien =
      props.alienActive &&
      Math.hypot(p.x - ALIEN_VISITOR_POS[0], p.z - ALIEN_VISITOR_POS[1]) < 2.6;
    if (nearAlien !== lastNearAlienRef.current) {
      lastNearAlienRef.current = nearAlien;
      props.onAlienNearbyChange?.(nearAlien);
    }

    // Envia telemetria pro Minimapa Radar (~10x/seg, zero overhead!)
    telemetryAccumRef.current += dt;
    if (telemetryAccumRef.current > 0.1) {
      telemetryAccumRef.current = 0;
      props.onTelemetrySample({
        x: p.x,
        y: p.y,
        z: p.z,
        yaw: p.yaw,
        wing: detectCurrentWing(p.x, p.z),
        sector: "sistema-solar",
        rocketSpeed: p.speed,
      });
    }
  });

  const perf =
    props.performanceProfile ??
    computePerformanceProfile({
      isMobileViewport: false,
      forceLiteMode: props.liteMode,
      prefersReducedMotion: props.effectsReduced,
    });
  const segments = perf.planetSegments;
  const effectiveLite = props.liteMode || perf.tier === "low";

  return (
    <>
      <color
        attach="background"
        args={[
          props.viewMode === "surface" && props.surfaceDestination
            ? props.surfaceDestination.surfaceTheme.skyHex
            : "#040812",
        ]}
      />

      {/* AMBIENTE HDRI DE ESTÚDIO GLOBAL (frames=1: assado uma única vez no boot, 0 custo por frame!):
          garante reflexos PBR reais no titânio da nave, visor do astronauta e modelos ouro/prata da NASA! */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="ring"
          intensity={2.6}
          color="#F8FAFC"
          scale={24}
          position={[0, 20, 4]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#73BFFF"
          scale={[26, 12, 1]}
          position={[22, 8, -16]}
          rotation={[0, -Math.PI / 3, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.7}
          color="#DCEBFF"
          scale={[24, 12, 1]}
          position={[-22, 10, 14]}
          rotation={[0, (2 * Math.PI) / 3, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#FDE68A"
          scale={[16, 8, 1]}
          position={[0, -14, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>

      <SceneInspectorRaycaster
        enabled={Boolean(props.inspectorEnabled)}
        onHover={props.onInspectorHover}
      />

      {/* MUNDO 1: OBSERVATÓRIO EM CRUZ (montado SOMENTE quando na nave — enorme ganho de GPU/RAM!) */}
      {(props.viewMode === "hall" || props.viewMode === "warp") && (
        <SpaceObservatoryWorldScene
          visible
          activeWing={
            props.guidedTourStep !== null
              ? (GUIDED_TOUR_STOPS[props.guidedTourStep]?.wing ?? "central")
              : props.activeWing
          }
          liteMode={effectiveLite}
          cameraMode={props.cameraMode}
          playerRef={playerRef}
          nearby={props.nearby}
          collectedStars={props.collectedStars}
          exhibitState={props.exhibitState}
          quizCelebrationNonce={props.quizCelebrationNonce}
          solarAlert={props.solarAlert}
          asteroidCount={props.asteroidCount}
          flareCount={props.flareCount}
          alienActive={props.alienActive}
          onInteractAlien={props.onInteractAlien}
          onDiscoverEasterEgg={props.onDiscoverEasterEgg}
          atlas={atlas}
          planetTextures={planetTextures}
          effectsReduced={props.effectsReduced}
        />
      )}

      {/* MUNDO 3: SUPERFÍCIE PLANETÁRIA POUSÁVEL (montada sob demanda p/ raycast 100% limpo!) */}
      {props.viewMode === "surface" && (
        <PlanetSurfaceScene
          visible
          destination={props.surfaceDestination}
          toonGradient={atlas.toonGradient}
          liteMode={effectiveLite}
          effectsReduced={props.effectsReduced}
          collectedSurfaceSamples={props.collectedSurfaceSamples}
          onCollectSurfaceSample={props.onCollectSurfaceSample}
          onInspectPlanet={props.onInspectSurfacePlanet}
          onTakeOff={props.onTakeOffFromSurface}
        />
      )}

      <PlayableAstronautScene
        playerRef={playerRef}
        toonGradient={atlas.toonGradient}
        visible={
          (props.viewMode === "hall" || props.viewMode === "surface") &&
          props.cameraMode !== "first-person"
        }
        zeroG={props.viewMode === "hall" ? props.exhibitState.zeroG : false}
        effectsReduced={props.effectsReduced}
      />

      {/* AMIGOS ONLINE EM TEMPO REAL (NA NAVE, NA SUPERFÍCIE OU VOANDO NO ESPAÇO!) */}
      <RemotePlayersScene
        peers={props.remotePeers}
        posesRef={props.remotePosesRef}
        currentViewMode={props.viewMode}
        toonGradient={atlas.toonGradient}
      />

      {/* MUNDO 2: UNIVERSO 3D (montado SOMENTE no espaço — reduz draw calls em ~60%!) */}
      {props.viewMode === "solar" && (
        <group visible>
          <ambientLight intensity={0.62} color="#B4CCF0" />
          <directionalLight
            position={[-40, 28, 36]}
            intensity={0.58}
            color="#73BFFF"
          />
          <pointLight
            position={[0, 0, 0]}
            intensity={5.8}
            distance={280}
            decay={0.11}
            color="#FFF5DF"
          />
          <SoftStarDome
            count={effectiveLite ? 380 : 820}
            radius={240}
            spriteMap={atlas.starSpriteMap}
          />

          {/* Skybox GLSL de espaço profundo (Via Láctea, poeira escura, núcleo quente e estrelas) */}
          <mesh scale={[-1, 1, 1]}>
            <sphereGeometry args={[480, 32, 24]} />
            <shaderMaterial
              vertexShader={SPACE_BACKDROP_VERTEX_SHADER}
              fragmentShader={SPACE_BACKDROP_FRAGMENT_SHADER}
              side={THREE.BackSide}
              depthWrite={false}
            />
          </mesh>

          {/* Poeira cósmica / linhas de velocidade ao redor do foguete */}
          {props.rocketFlightMode && !props.selectedDestinationId && (
            <SpaceSpeedDust
              rocketPosRef={rocketPosRef}
              rocketYawRef={rocketYawRef}
              rocketSpeedRef={rocketSpeedRef}
              count={effectiveLite ? 60 : 140}
              effectsReduced={props.effectsReduced}
            />
          )}

          {/* Cinturão de asteroides e Kuiper iluminados */}
          <instancedMesh
            ref={beltRef}
            args={[undefined, undefined, asteroidCount]}
          >
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color="#9C95B8"
              roughness={0.85}
              metalness={0.12}
            />
          </instancedMesh>
          <instancedMesh
            ref={kuiperRef}
            args={[undefined, undefined, kuiperCount]}
          >
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color="#7DD3FC"
              roughness={0.78}
              metalness={0.15}
            />
          </instancedMesh>

          {/* 5 sondas reais da NASA em miniatura detalhada PBR (antena HGA + bus Kapton ouro + painéis) */}
          {NASA_SPACE_PROBES.map((probe) => {
            const pPos = computeProbeWorldPosition(probe, props.realScaleMode);
            return (
              <group
                key={probe.id}
                position={pPos}
                onClick={(e) => {
                  e.stopPropagation();
                  props.onSelectProbe?.(probe);
                }}
              >
                {/* Antena parabólica de alto ganho (HGA) */}
                <mesh rotation={[Math.PI, 0, 0]} position={[0, 0.12, 0]}>
                  <coneGeometry args={[0.42, 0.16, 20, 1, true]} />
                  <meshStandardMaterial
                    color="#E2ECF8"
                    roughness={0.26}
                    metalness={0.62}
                    side={THREE.DoubleSide}
                  />
                </mesh>
                {/* Bus térmico revestido em folha Kapton dourada */}
                <mesh position={[0, -0.14, 0]}>
                  <cylinderGeometry args={[0.19, 0.21, 0.28, 10]} />
                  <meshStandardMaterial
                    color="#F5B84B"
                    roughness={0.24}
                    metalness={0.85}
                  />
                </mesh>
                {/* Painéis solares laterais */}
                {([-0.52, 0.52] as const).map((sx) => (
                  <mesh key={sx} position={[sx, -0.12, 0]}>
                    <boxGeometry args={[0.62, 0.03, 0.22]} />
                    <meshStandardMaterial
                      color="#1D4ED8"
                      roughness={0.22}
                      metalness={0.72}
                    />
                  </mesh>
                ))}
                {/* Haste de magnetômetro */}
                <mesh position={[0, -0.44, 0]}>
                  <cylinderGeometry args={[0.018, 0.018, 0.42, 8]} />
                  <meshStandardMaterial
                    color="#9AAAC0"
                    roughness={0.3}
                    metalness={0.8}
                  />
                </mesh>
                {/* Anel marcador discreto de telemetria */}
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[0.74, 0.8, 28]} />
                  <meshBasicMaterial
                    color="#42D9E8"
                    transparent
                    opacity={0.62}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              </group>
            );
          })}

          <group ref={cometRef} position={[42, 16, -24]}>
            <mesh>
              <sphereGeometry args={[0.48, 16, 16]} />
              <meshBasicMaterial color="#FFFDF5" />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.98, 14, 12]} />
              <meshBasicMaterial
                color="#7DD3FC"
                transparent
                opacity={0.28}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
            <mesh position={[0, 0, -4.6]} rotation={[-Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.72, 9.2, 12, 1, true]} />
              <meshBasicMaterial
                color="#38BDF8"
                transparent
                opacity={0.34}
                side={THREE.DoubleSide}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
            <mesh
              position={[0.45, 0.1, -3.6]}
              rotation={[-Math.PI / 2, 0.12, 0]}
            >
              <coneGeometry args={[0.56, 7.2, 10, 1, true]} />
              <meshBasicMaterial
                color="#FDE68A"
                transparent
                opacity={0.18}
                side={THREE.DoubleSide}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          </group>

          {/* Órbitas (acompanham automaticamente Escala Visual ↔ Escala Real UA!) */}
          {CUPOLA_BODIES.filter((b) => b.orbitRadiusVisual > 0).map((body) => {
            const geom = orbitGeoms[body.id];
            if (!geom) return null;
            const isFocused = props.selectedDestinationId === body.id;
            const effOrbit = getEffectiveOrbitRadius(body, props.realScaleMode);
            const orbitScale = effOrbit / body.orbitRadiusVisual;
            return (
              <lineLoop
                key={body.id}
                geometry={geom}
                scale={[orbitScale, 1, orbitScale]}
              >
                <lineBasicMaterial
                  color={isFocused ? "#42D9E8" : "#3B5E8C"}
                  transparent
                  opacity={
                    isFocused ? 0.92 : props.selectedDestinationId ? 0.14 : 0.38
                  }
                />
              </lineLoop>
            );
          })}

          {/* Sol + 8 Planetas + Lua */}
          {CUPOLA_BODIES.map((body) => {
            if (body.id === "sol") {
              return (
                <group
                  key="sol"
                  ref={(el) => {
                    bodyGroupsRef.current.sol = el;
                  }}
                >
                  <mesh
                    ref={(el) => {
                      bodySpinsRef.current.sol = el;
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      props.onSelectDestination("sol");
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
                        props.onSelectDestination(body.id);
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
                          bumpMap={planetTextures[body.textureUrl]}
                          bumpScale={
                            body.id === "mercurio" || body.id === "marte"
                              ? 0.08
                              : 0.025
                          }
                          roughness={
                            body.id === "jupiter" ||
                            body.id === "saturno" ||
                            body.id === "urano" ||
                            body.id === "netuno"
                              ? 0.68
                              : 0.82
                          }
                          metalness={0.05}
                        />
                      )}
                    </mesh>

                    {body.id === "saturno" && (
                      <mesh
                        geometry={saturnRingGeom}
                        rotation={[-Math.PI / 2, 0, 0]}
                      >
                        <meshBasicMaterial
                          map={
                            planetTextures["/textures/saturn_ring_alpha.png"]
                          }
                          transparent
                          alphaTest={0.05}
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
                          color="#A8ECF5"
                          transparent
                          opacity={0.35}
                          side={THREE.DoubleSide}
                        />
                      </mesh>
                    )}
                  </group>

                  {atmoU && !props.liteMode && (
                    <mesh scale={1.12}>
                      <sphereGeometry args={[body.radiusVisual, 24, 24]} />
                      <shaderMaterial
                        ref={(el) => {
                          atmoMatsRef.current[body.id] = el;
                        }}
                        vertexShader={PLANET_ATMO_VERTEX_SHADER}
                        fragmentShader={PLANET_ATMO_FRAGMENT_SHADER}
                        uniforms={atmoU}
                        transparent
                        depthWrite={false}
                        blending={THREE.AdditiveBlending}
                        side={THREE.BackSide}
                      />
                    </mesh>
                  )}
                </group>

                {body.id === "terra" && (
                  <group>
                    <lineLoop geometry={moonOrbitGeom}>
                      <lineBasicMaterial
                        color="#98A3C7"
                        transparent
                        opacity={0.45}
                      />
                    </lineLoop>
                    <group ref={moonPivotRef}>
                      <mesh position={[2.6, 0, 0]}>
                        <sphereGeometry args={[0.36, 24, 24]} />
                        <meshStandardMaterial
                          map={planetTextures["/textures/mercury.jpg"]}
                          bumpMap={planetTextures["/textures/mercury.jpg"]}
                          bumpScale={0.06}
                          roughness={0.9}
                        />
                      </mesh>
                    </group>
                  </group>
                )}
              </group>
            );
          })}

          {/* Foguete Pilotável 3D no Universo Completo! */}
          <PilotableRocketMesh
            rocketRef={rocketGroupRef}
            flameRef={rocketFlameRef}
            toonGradient={atlas.toonGradient}
            visible={
              props.rocketFlightMode &&
              !props.selectedDestinationId &&
              !props.rocketCockpitView
            }
          />

          {/* SETORES 2 (EXOPLANETAS) E 3 (OUTRAS GALÁXIAS) + RASTRO DO FOGUETE! */}
          <DeepUniverseSectorsScene
            visible
            selectedDestinationId={props.selectedDestinationId}
            toonGradient={atlas.toonGradient}
            liteMode={effectiveLite}
            effectsReduced={props.effectsReduced}
            rocketFlightMode={props.rocketFlightMode}
            rocketPosRef={rocketPosRef}
            rocketYawRef={rocketYawRef}
            rocketSpeedRef={rocketSpeedRef}
            onSelectDestination={(id) => props.onSelectDestination(id)}
          />

          {/* 2 Estrelas Douradas Colecionáveis no Espaço */}
          <SpaceCollectibleStars
            collectedStars={props.collectedStars}
            toonGradient={atlas.toonGradient}
            effectsReduced={props.effectsReduced}
          />
        </group>
      )}
    </>
  );
}

export const CosmosGameScene = memo(function CosmosGameScene(
  props: CosmosGameSceneProps
) {
  const perf =
    props.performanceProfile ??
    computePerformanceProfile({
      isMobileViewport: false,
      forceLiteMode: props.liteMode,
      prefersReducedMotion: props.effectsReduced,
    });
  return (
    <Canvas
      dpr={perf.dpr}
      frameloop={props.paused ? "never" : "always"}
      camera={{ position: [0, 3.6, 8.0], fov: 60, near: 0.1, far: 960 }}
      gl={{
        antialias: perf.antialias,
        powerPreference: perf.powerPreference,
        outputColorSpace: THREE.SRGBColorSpace,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
      }}
      onCreated={({ gl }) => {
        // Detecta renderização WebGL por software (ex.: Brave com aceleração gráfica desligada / SwiftShader)
        try {
          const ctx = gl.getContext();
          const dbg = ctx.getExtension("WEBGL_debug_renderer_info");
          const renderer = dbg
            ? String(ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) ?? "")
            : String(ctx.getParameter(ctx.RENDERER) ?? "");
          if (/swiftshader|llvmpipe|software|basic render/i.test(renderer)) {
            props.onSoftwareWebglDetected?.(renderer);
          }
        } catch {
          // ignora bloqueio de extensão de debug
        }
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          props.onWebglError();
        });
      }}
    >
      <CosmosGameStage {...props} />
    </Canvas>
  );
});

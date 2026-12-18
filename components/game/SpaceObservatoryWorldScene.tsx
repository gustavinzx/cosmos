"use client";

import {
  Edges,
  Environment,
  Lightformer,
  Outlines,
  Stars,
  useGLTF,
} from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type MutableRefObject,
  type ReactNode,
} from "react";
import * as THREE from "three";
import type { PlayerKinematicState } from "@/components/game/PlayableAstronautScene";
import {
  DeepSpaceExteriorVista,
  InteriorSpaceFurniture,
  TwelveSpaceExhibits3D,
  type TwelveSpaceExhibitsProps,
} from "@/components/game/SpaceExteriorAndExhibitsScene";
import { StylizedAstronautScene } from "@/components/nave/StylizedAstronautScene";
import {
  computeWingDoorOpening,
  COSMIC_STARS,
  OBSERVATORY_STATIONS,
  WING_DOORS,
  type NearbyInteractable,
} from "@/lib/game/world-layout";
import type { SolarAlertState } from "@/lib/nave/ship-graph";
import {
  createShipToonAtlas,
  createSpacePosterTexture,
  createStationPlaqueTexture,
  createTelemetryScreenTexture,
} from "@/lib/nave/ship-materials";

const INK = "#09071A";

class GlbSafeBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function NormalizedNasaGlb({
  url,
  targetHeight,
  position = [0, 0, 0],
  spinSpeed = 0.35,
  bobAmp = 0.04,
  effectsReduced = false,
}: {
  url: string;
  targetHeight: number;
  position?: [number, number, number];
  spinSpeed?: number;
  bobAmp?: number;
  effectsReduced?: boolean;
}) {
  const { scene } = useGLTF(url);
  const ref = useRef<THREE.Group>(null);

  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = targetHeight / maxDim;
    return {
      object: clone,
      scale,
      offset: [-center.x * scale, -box.min.y * scale, -center.z * scale] as [
        number,
        number,
        number,
      ],
    };
  }, [scene, targetHeight]);

  useFrame((state, delta) => {
    if (!ref.current || effectsReduced) return;
    ref.current.rotation.y += spinSpeed * Math.min(delta, 0.05);
    if (bobAmp > 0) {
      ref.current.position.y =
        position[1] + Math.sin(state.clock.elapsedTime * 1.9) * bobAmp;
    }
  });

  return (
    <group ref={ref} position={position}>
      <group position={normalized.offset} scale={normalized.scale}>
        <primitive object={normalized.object} />
      </group>
    </group>
  );
}

function StudioToonLights() {
  return (
    <Environment resolution={128} frames={1}>
      <Lightformer
        form="ring"
        intensity={3.6}
        color="#FFF9EB"
        scale={14}
        position={[0, 12, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={2.4}
        color="#66C2FF"
        scale={[14, 6, 1]}
        position={[-14, 4, 0]}
        rotation={[0, Math.PI / 2, 0]}
      />
      <Lightformer
        form="rect"
        intensity={2.4}
        color="#FF9A68"
        scale={[14, 6, 1]}
        position={[14, 4, 0]}
        rotation={[0, -Math.PI / 2, 0]}
      />
    </Environment>
  );
}

/**
 * Estrela Dourada Colecionável 3D estilo videogame cartoon (gira e flutua!).
 */
function CollectibleStarMesh({
  position,
  collected,
  toonGradient,
  effectsReduced,
}: {
  position: [number, number, number];
  collected: boolean;
  toonGradient: THREE.DataTexture;
  effectsReduced: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (!ref.current || collected || effectsReduced) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.y += Math.min(delta, 0.05) * 2.2;
    ref.current.position.y =
      position[1] + Math.sin(t * 3.1 + position[0]) * 0.16;
    if (ringRef.current) {
      ringRef.current.rotation.z -= Math.min(delta, 0.05) * 1.5;
    }
  });

  if (collected) return null;

  return (
    <group ref={ref} position={position}>
      {/* Núcleo estrela octaédrica dupla estilo Mario Galaxy / Kurzgesagt */}
      <mesh>
        <octahedronGeometry args={[0.38, 0]} />
        <meshToonMaterial
          color="#FFD43B"
          emissive="#FFB830"
          emissiveIntensity={0.45}
          gradientMap={toonGradient}
        />
        <Outlines thickness={0.025} color={INK} />
      </mesh>
      <mesh rotation={[0, Math.PI / 4, Math.PI / 4]} scale={0.78}>
        <octahedronGeometry args={[0.38, 0]} />
        <meshToonMaterial
          color="#FFF3B0"
          emissive="#FFB830"
          emissiveIntensity={0.35}
          gradientMap={toonGradient}
        />
        <Outlines thickness={0.022} color={INK} />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.56, 0.032, 8, 28]} />
        <meshBasicMaterial color="#FFFDF5" />
      </mesh>
    </group>
  );
}

/**
 * Portal de Dobra gigante na Ala Norte (vórtice giratório para o Sistema Solar!).
 */
function NorthWarpGate({
  toonGradient,
  effectsReduced,
}: {
  toonGradient: THREE.DataTexture;
  effectsReduced: boolean;
}) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (effectsReduced) return;
    const dt = Math.min(delta, 0.05);
    if (outerRingRef.current) outerRingRef.current.rotation.z += dt * 0.7;
    if (innerRingRef.current) innerRingRef.current.rotation.z -= dt * 1.3;
  });

  return (
    <group position={[0, 0, -24.2]}>
      {/* Base do portal */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[3.4, 3.8, 0.24, 24]} />
        <meshToonMaterial color="#FFB830" gradientMap={toonGradient} />
        <Outlines thickness={0.028} color={INK} />
      </mesh>
      {/* Anel externo dourado */}
      <mesh ref={outerRingRef} position={[0, 2.75, 0]}>
        <torusGeometry args={[2.55, 0.24, 14, 36]} />
        <meshToonMaterial color="#FFB830" gradientMap={toonGradient} />
        <Outlines thickness={0.032} color={INK} />
      </mesh>
      {/* Anel interno ciano */}
      <mesh ref={innerRingRef} position={[0, 2.75, 0]}>
        <torusGeometry args={[2.05, 0.13, 12, 32]} />
        <meshBasicMaterial color="#38BDF8" />
        <Outlines thickness={0.022} color={INK} />
      </mesh>
      {/* Disco vórtice energético */}
      <mesh position={[0, 2.75, 0]}>
        <circleGeometry args={[1.92, 32]} />
        <meshBasicMaterial
          color="#6D4AFF"
          transparent
          opacity={0.48}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 2.75, 0.04]}>
        <circleGeometry args={[1.15, 24]} />
        <meshBasicMaterial
          color="#7DD3FC"
          transparent
          opacity={0.42}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/**
 * Estação individual com pedestal estilizado, anel luminoso de interação,
 * placa HQ e modelo 3D oficial da NASA!
 */
function StationShowcase({
  station,
  isNearby,
  atlas,
  planetTextures,
  plaqueTex,
  diegeticScreens,
  quizCelebrationNonce,
  effectsReduced,
}: {
  station: (typeof OBSERVATORY_STATIONS)[number];
  isNearby: boolean;
  atlas: ReturnType<typeof createShipToonAtlas>;
  planetTextures: Record<string, THREE.Texture>;
  plaqueTex: THREE.CanvasTexture;
  diegeticScreens: {
    bridge: THREE.CanvasTexture;
    radar: THREE.CanvasTexture;
    solar: THREE.CanvasTexture;
  };
  quizCelebrationNonce: number;
  effectsReduced: boolean;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const [sx, sz] = station.pos;

  useFrame((state) => {
    if (!ringRef.current || effectsReduced) return;
    const pulse = isNearby
      ? 1.08 + Math.sin(state.clock.elapsedTime * 7) * 0.08
      : 1;
    ringRef.current.scale.set(pulse, pulse, 1);
  });

  const fallbackOrb = (
    <mesh position={[0, 1.65, 0]}>
      <octahedronGeometry args={[0.35, 0]} />
      <meshToonMaterial
        color={station.accentHex}
        gradientMap={atlas.toonGradient}
      />
      <Outlines thickness={0.02} color={INK} />
    </mesh>
  );

  // Orientação da placa virada para o centro da ala
  const plaqueRotY =
    station.wing === "leste"
      ? station.pos[1] < 0
        ? 0
        : station.pos[1] > 0
          ? Math.PI
          : -Math.PI / 2
      : station.wing === "oeste"
        ? station.pos[1] < 0
          ? 0
          : station.pos[1] > 0
            ? Math.PI
            : Math.PI / 2
        : station.wing === "sul"
          ? station.pos[0] < 0
            ? Math.PI / 2
            : station.pos[0] > 0
              ? -Math.PI / 2
              : Math.PI
          : 0;

  return (
    <group position={[sx, 0, sz]}>
      {/* Anel luminoso no chão (acende e pulsa quando o astronauta está perto!) */}
      <mesh
        ref={ringRef}
        position={[0, 0.035, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry
          args={[
            station.id === "missoes" ? 2.2 : 1.15,
            station.id === "missoes" ? 2.48 : 1.38,
            32,
          ]}
        />
        <meshBasicMaterial
          color={isNearby ? "#FFFDF5" : station.accentHex}
          transparent
          opacity={isNearby ? 0.95 : 0.55}
        />
      </mesh>

      {/* Pedestal principal cartoon */}
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry
          args={[
            station.id === "ponte" || station.id === "missoes" ? 1.35 : 0.78,
            station.id === "ponte" || station.id === "missoes" ? 1.55 : 0.94,
            1.1,
            24,
          ]}
        />
        <meshToonMaterial color="#EAE3D4" gradientMap={atlas.toonGradient} />
        <Outlines thickness={0.024} color={INK} />
      </mesh>
      <mesh position={[0, 1.13, 0]}>
        <cylinderGeometry
          args={[
            station.id === "ponte" || station.id === "missoes" ? 1.42 : 0.84,
            station.id === "ponte" || station.id === "missoes" ? 1.42 : 0.84,
            0.09,
            24,
          ]}
        />
        <meshToonMaterial
          color={station.accentHex}
          gradientMap={atlas.toonGradient}
        />
        <Outlines thickness={0.018} color={INK} />
      </mesh>

      {/* Placa suspensa estilo cartaz HQ */}
      <mesh position={[0, 3.25, 0]} rotation={[0, plaqueRotY, 0]}>
        <planeGeometry args={[2.5, 0.64]} />
        <meshBasicMaterial map={plaqueTex} side={THREE.DoubleSide} />
        <Edges threshold={25} color={INK} />
      </mesh>

      {/* Exposição 3D oficial da NASA específica de cada estação */}
      {station.id === "ponte" && (
        <group position={[0, 1.25, 0]}>
          {[1.15, 1.55].map((r, i) => (
            <mesh key={r} position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[r, 0.016, 8, 48]} />
              <meshBasicMaterial color={i === 0 ? "#FFB830" : "#38BDF8"} />
            </mesh>
          ))}
          <GlbSafeBoundary fallback={fallbackOrb}>
            <Suspense fallback={fallbackOrb}>
              <NormalizedNasaGlb
                url="/models/nasa-voyager.glb"
                targetHeight={1.15}
                position={[0, 0.25, 0]}
                spinSpeed={0.35}
                effectsReduced={effectsReduced}
              />
            </Suspense>
          </GlbSafeBoundary>
        </group>
      )}

      {station.id === "hoje" && (
        <group>
          <GlbSafeBoundary fallback={fallbackOrb}>
            <Suspense fallback={fallbackOrb}>
              <NormalizedNasaGlb
                url="/models/nasa-bennu.glb"
                targetHeight={0.95}
                position={[0, 1.38, 0]}
                spinSpeed={0.38}
                effectsReduced={effectsReduced}
              />
            </Suspense>
          </GlbSafeBoundary>
          {/* Telas HQ ao fundo da estação Hoje */}
          <mesh position={[-1.4, 2.2, -1.7]}>
            <planeGeometry args={[1.65, 1.02]} />
            <meshBasicMaterial map={diegeticScreens.solar} />
            <Edges threshold={25} color={INK} />
          </mesh>
          <mesh position={[1.4, 2.2, -1.7]}>
            <planeGeometry args={[1.65, 1.02]} />
            <meshBasicMaterial map={diegeticScreens.radar} />
            <Edges threshold={25} color={INK} />
          </mesh>
        </group>
      )}

      {station.id === "universo" && (
        <GlbSafeBoundary fallback={fallbackOrb}>
          <Suspense fallback={fallbackOrb}>
            <NormalizedNasaGlb
              url="/models/nasa-juno.glb"
              targetHeight={1.08}
              position={[0, 1.34, 0]}
              spinSpeed={0.42}
              effectsReduced={effectsReduced}
            />
          </Suspense>
        </GlbSafeBoundary>
      )}

      {station.id === "orrery" && (
        <group>
          {[0.65, 0.95].map((r, i) => (
            <mesh
              key={r}
              position={[0, 1.68, 0]}
              rotation={[Math.PI / 2 + i * 0.28, 0, 0]}
            >
              <torusGeometry args={[r, 0.018, 8, 40]} />
              <meshBasicMaterial color={i === 0 ? "#FFB830" : "#38BDF8"} />
            </mesh>
          ))}
          <GlbSafeBoundary fallback={fallbackOrb}>
            <Suspense fallback={fallbackOrb}>
              <NormalizedNasaGlb
                url="/models/nasa-cassini.glb"
                targetHeight={1.05}
                position={[0, 1.32, 0]}
                spinSpeed={0.34}
                effectsReduced={effectsReduced}
              />
            </Suspense>
          </GlbSafeBoundary>
        </group>
      )}

      {station.id === "missoes" && (
        <group>
          {/* Hangar Principal: 4 modelos oficiais NASA 3D lado a lado! */}
          <GlbSafeBoundary fallback={fallbackOrb}>
            <Suspense fallback={fallbackOrb}>
              <NormalizedNasaGlb
                url="/models/nasa-jwst.glb"
                targetHeight={1.25}
                position={[0, 1.58, 0]}
                spinSpeed={0.28}
                effectsReduced={effectsReduced}
              />
              <NormalizedNasaGlb
                url="/models/nasa-iss.glb"
                targetHeight={1.1}
                position={[-0.4, 1.48, -2.4]}
                spinSpeed={0.34}
                effectsReduced={effectsReduced}
              />
              <NormalizedNasaGlb
                url="/models/nasa-apollo-lm.glb"
                targetHeight={0.88}
                position={[0.1, 1.24, 2.0]}
                spinSpeed={0.26}
                effectsReduced={effectsReduced}
              />
              <NormalizedNasaGlb
                url="/models/nasa-saturn-v.glb"
                targetHeight={1.85}
                position={[-0.4, 1.15, 3.25]}
                spinSpeed={0.2}
                bobAmp={0}
                effectsReduced={effectsReduced}
              />
            </Suspense>
          </GlbSafeBoundary>
        </group>
      )}

      {station.id === "vizinhanca" && (
        <GlbSafeBoundary fallback={fallbackOrb}>
          <Suspense fallback={fallbackOrb}>
            <NormalizedNasaGlb
              url="/models/nasa-hubble.glb"
              targetHeight={1.1}
              position={[0, 1.34, 0]}
              spinSpeed={0.32}
              effectsReduced={effectsReduced}
            />
          </Suspense>
        </GlbSafeBoundary>
      )}

      {station.id === "galaxias" && (
        <GlbSafeBoundary fallback={fallbackOrb}>
          <Suspense fallback={fallbackOrb}>
            <NormalizedNasaGlb
              url="/models/nasa-supernova.glb"
              targetHeight={1.08}
              position={[0, 1.38, 0]}
              spinSpeed={0.28}
              effectsReduced={effectsReduced}
            />
          </Suspense>
        </GlbSafeBoundary>
      )}

      {station.id === "exoplanetas" && (
        <group>
          <mesh position={[0, 1.72, 0]}>
            <sphereGeometry args={[0.38, 24, 24]} />
            <meshToonMaterial
              map={planetTextures["/textures/neptune.jpg"]}
              gradientMap={atlas.toonGradient}
            />
            <Outlines thickness={0.022} color={INK} />
          </mesh>
          <GlbSafeBoundary fallback={null}>
            <Suspense fallback={null}>
              <NormalizedNasaGlb
                url="/models/nasa-tess.glb"
                targetHeight={0.62}
                position={[0.68, 1.56, 0.25]}
                spinSpeed={0.5}
                effectsReduced={effectsReduced}
              />
            </Suspense>
          </GlbSafeBoundary>
        </group>
      )}

      {station.id === "quiz" && (
        <StylizedAstronautScene
          position={[0, 1.24, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={0.82}
          toonGradient={atlas.toonGradient}
          celebrateNonce={quizCelebrationNonce}
          effectsReduced={effectsReduced}
        />
      )}

      {station.id === "sobre" && (
        <GlbSafeBoundary fallback={fallbackOrb}>
          <Suspense fallback={fallbackOrb}>
            <NormalizedNasaGlb
              url="/models/nasa-astronaut.glb"
              targetHeight={1.32}
              position={[0, 1.2, 0]}
              spinSpeed={0.26}
              bobAmp={0.015}
              effectsReduced={effectsReduced}
            />
          </Suspense>
        </GlbSafeBoundary>
      )}
    </group>
  );
}

export type SpaceExhibitRuntimeState = Omit<
  TwelveSpaceExhibitsProps,
  "nearby" | "toonGradient" | "effectsReduced"
>;

export interface SpaceObservatoryWorldSceneProps {
  visible: boolean;
  playerRef: MutableRefObject<PlayerKinematicState>;
  nearby: NearbyInteractable;
  collectedStars: ReadonlySet<string>;
  exhibitState: SpaceExhibitRuntimeState;
  quizCelebrationNonce: number;
  solarAlert: SolarAlertState;
  asteroidCount: number;
  flareCount: number;
  atlas: ReturnType<typeof createShipToonAtlas>;
  planetTextures: Record<string, THREE.Texture>;
  effectsReduced: boolean;
}

export function SpaceObservatoryWorldScene({
  visible,
  playerRef,
  nearby,
  collectedStars,
  exhibitState,
  quizCelebrationNonce,
  solarAlert,
  asteroidCount,
  flareCount,
  atlas,
  planetTextures,
  effectsReduced,
}: SpaceObservatoryWorldSceneProps) {
  const doorLeftRefs = useRef<Record<string, THREE.Mesh | null>>({});
  const doorRightRefs = useRef<Record<string, THREE.Mesh | null>>({});

  const plaques = useMemo(() => {
    const map: Record<string, THREE.CanvasTexture> = {};
    for (const s of OBSERVATORY_STATIONS) {
      map[s.id] = createStationPlaqueTexture(
        s.code,
        s.label,
        s.wing.toUpperCase(),
        s.accentHex
      );
    }
    for (const d of WING_DOORS) {
      map[d.id] = createStationPlaqueTexture(
        d.wing.toUpperCase(),
        d.label,
        "COMPORTA AUTOMÁTICA",
        d.accentHex
      );
    }
    return map;
  }, []);

  const posters = useMemo(
    () => ({
      mars: createSpacePosterTexture("mars"),
      voyager: createSpacePosterTexture("voyager"),
      jwst: createSpacePosterTexture("jwst"),
      cupula: createSpacePosterTexture("cupula"),
    }),
    []
  );

  const beaconColor =
    solarAlert.severity === "storm"
      ? "#F87171"
      : solarAlert.severity === "elevated"
        ? "#FACC15"
        : "#4ADE80";

  const diegeticScreens = useMemo(
    () => ({
      bridge: createTelemetryScreenTexture(
        "bridge",
        "Observatório Cosmos · 4 Alas",
        "12 Modelos NASA 3D",
        "Explore, Pule & Colete Estrelas!",
        "#38BDF8"
      ),
      radar: createTelemetryScreenTexture(
        "radar",
        "Radar NeoWs · Asteroide Bennu",
        `${asteroidCount > 0 ? asteroidCount : "--"} objetos próximos`,
        "Pressione [E] para tabela completa",
        "#FF7A4D"
      ),
      solar: createTelemetryScreenTexture(
        "solar",
        "Monitor Solar · DONKI / NOAA",
        solarAlert.label,
        `${flareCount} erupções registradas`,
        beaconColor
      ),
    }),
    [asteroidCount, flareCount, solarAlert.label, beaconColor]
  );

  useEffect(() => {
    return () => {
      Object.values(plaques).forEach((t) => t.dispose());
      Object.values(posters).forEach((t) => t.dispose());
    };
  }, [plaques, posters]);

  useEffect(() => {
    return () => {
      diegeticScreens.bridge.dispose();
      diegeticScreens.radar.dispose();
      diegeticScreens.solar.dispose();
    };
  }, [diegeticScreens]);

  // Animação suave das 4 comportas deslizantes conforme o astronauta se aproxima
  useFrame((_, delta) => {
    if (!visible) return;
    const dt = Math.min(delta, 0.05);
    const px = playerRef.current.x;
    const pz = playerRef.current.z;

    for (const door of WING_DOORS) {
      const target = computeWingDoorOpening(door, px, pz);
      const l = doorLeftRefs.current[door.id];
      const r = doorRightRefs.current[door.id];
      const slide = target * 2.1;
      if (l) {
        l.position.x = THREE.MathUtils.lerp(l.position.x, -1.1 - slide, dt * 7);
      }
      if (r) {
        r.position.x = THREE.MathUtils.lerp(r.position.x, 1.1 + slide, dt * 7);
      }
    }
  });

  return (
    <group visible={visible}>
      <StudioToonLights />
      <Stars
        radius={160}
        depth={70}
        count={1600}
        factor={3.6}
        saturation={0.25}
        fade
        speed={0}
      />

      {/* Iluminação clara e alegre estilo animação */}
      <hemisphereLight args={["#FFFDF5", "#384B82", 1.45]} />
      <directionalLight
        position={[10, 18, 12]}
        intensity={1.35}
        color="#FFF9EB"
      />
      <pointLight
        position={[0, 7.5, 0]}
        intensity={4.5}
        distance={32}
        decay={1.2}
        color="#FFF5DC"
      />
      <pointLight
        position={[20, 4.8, 0]}
        intensity={3.5}
        distance={26}
        decay={1.2}
        color="#FFE4C4"
      />
      <pointLight
        position={[-20, 4.8, 0]}
        intensity={3.5}
        distance={26}
        decay={1.2}
        color="#D8F3FF"
      />
      <pointLight
        position={[0, 4.8, 19]}
        intensity={3.5}
        distance={26}
        decay={1.2}
        color="#E9FFD8"
      />
      <pointLight
        position={[0, 4.8, -19]}
        intensity={3.8}
        distance={26}
        decay={1.2}
        color="#FFE599"
      />

      {/* ============================================================
          PRAÇA CENTRAL CIRCULAR + CÚPULA DE VIDRO PANORÂMICA NO TETO
         ============================================================ */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[11.6, 48]} />
        <meshToonMaterial
          map={atlas.floorMap}
          gradientMap={atlas.toonGradient}
        />
      </mesh>

      {/* Anéis coloridos embutidos no piso da Praça Central */}
      {[3.8, 7.2, 10.7].map((r, idx) => (
        <mesh key={r} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r - 0.14, r + 0.14, 48]} />
          <meshBasicMaterial
            color={["#FFB830", "#38BDF8", "#FF7A4D"][idx]}
            transparent
            opacity={0.78}
          />
        </mesh>
      ))}

      {/* 4 Faixas-guia coloridas saindo do centro para as 4 Alas */}
      <mesh position={[0, 0.022, -13]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.55, 22]} />
        <meshBasicMaterial color="#FFB830" />
      </mesh>
      <mesh position={[0, 0.022, 14]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.55, 24]} />
        <meshBasicMaterial color="#4ADE80" />
      </mesh>
      <mesh position={[14.5, 0.022, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[25, 0.55]} />
        <meshBasicMaterial color="#FF7A4D" />
      </mesh>
      <mesh position={[-14.5, 0.022, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[25, 0.55]} />
        <meshBasicMaterial color="#38BDF8" />
      </mesh>

      {/* Arcos da Cúpula de Vidro sobre a Praça Central */}
      {[0, Math.PI / 4, Math.PI / 2, (Math.PI * 3) / 4].map((rotY) => (
        <mesh key={rotY} position={[0, 4.4, 0]} rotation={[0, rotY, 0]}>
          <torusGeometry args={[11.4, 0.24, 10, 32, Math.PI]} />
          <meshToonMaterial color="#2C4D8C" gradientMap={atlas.toonGradient} />
          <Edges threshold={25} color={INK} />
        </mesh>
      ))}
      <mesh position={[0, 4.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[11.4, 0.34, 10, 48]} />
        <meshToonMaterial color="#EAE3D4" gradientMap={atlas.toonGradient} />
        <Edges threshold={25} color={INK} />
      </mesh>

      {/* Pilares panorâmicos nas diagonais da Praça Central */}
      {[
        Math.PI / 4,
        (3 * Math.PI) / 4,
        (5 * Math.PI) / 4,
        (7 * Math.PI) / 4,
      ].map((a) => (
        <group
          key={a}
          position={[Math.cos(a) * 11.1, 0, Math.sin(a) * 11.1]}
          rotation={[0, -a, 0]}
        >
          <mesh position={[0, 2.2, 0]}>
            <boxGeometry args={[0.65, 4.4, 2.4]} />
            <meshToonMaterial
              map={atlas.wallMap}
              gradientMap={atlas.toonGradient}
            />
            <Edges threshold={25} color={INK} />
          </mesh>
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[0.78, 1.1, 2.55]} />
            <meshToonMaterial
              color="#2C4D8C"
              gradientMap={atlas.toonGradient}
            />
            <Edges threshold={25} color={INK} />
          </mesh>
        </group>
      ))}

      {/* ============================================================
          4 ALAS TEMÁTICAS (PISOS, TETOS, PAREDES & JANELAS PANORÂMICAS)
         ============================================================ */}
      {/* ALA NORTE (z: -11 a -26) */}
      <group>
        <mesh position={[0, 0, -18.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[14.4, 15.6]} />
          <meshToonMaterial
            map={atlas.floorMap}
            gradientMap={atlas.toonGradient}
          />
        </mesh>
        <mesh position={[0, 4.8, -18.5]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[14.4, 15.6]} />
          <meshToonMaterial
            map={atlas.ceilingMap}
            gradientMap={atlas.toonGradient}
          />
        </mesh>
        {/* Parede fundo Norte */}
        <mesh position={[0, 2.4, -26.2]}>
          <boxGeometry args={[14.6, 4.8, 0.4]} />
          <meshToonMaterial
            map={atlas.ribMap}
            gradientMap={atlas.toonGradient}
          />
          <Edges threshold={25} color={INK} />
        </mesh>
        {/* Meia-parede panorâmica esquerda/direita da Ala Norte */}
        {([-7.1, 7.1] as const).map((wx) => (
          <group key={wx} position={[wx, 0, -18.5]}>
            <mesh position={[0, 0.65, 0]}>
              <boxGeometry args={[0.45, 1.3, 15.4]} />
              <meshToonMaterial
                map={atlas.wallMap}
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK} />
            </mesh>
            <mesh position={[0, 4.35, 0]}>
              <boxGeometry args={[0.45, 0.9, 15.4]} />
              <meshToonMaterial
                map={atlas.wallMap}
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK} />
            </mesh>
          </group>
        ))}
        <NorthWarpGate
          toonGradient={atlas.toonGradient}
          effectsReduced={effectsReduced}
        />
      </group>

      {/* ALA SUL (z: +11 a +28) */}
      <group>
        <mesh position={[0, 0, 19.6]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[15.2, 17.6]} />
          <meshToonMaterial
            map={atlas.floorMap}
            gradientMap={atlas.toonGradient}
          />
        </mesh>
        <mesh position={[0, 4.8, 19.6]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[15.2, 17.6]} />
          <meshToonMaterial
            map={atlas.ceilingMap}
            gradientMap={atlas.toonGradient}
          />
        </mesh>
        <mesh position={[0, 2.4, 28.2]}>
          <boxGeometry args={[15.4, 4.8, 0.4]} />
          <meshToonMaterial
            map={atlas.ribMap}
            gradientMap={atlas.toonGradient}
          />
          <Edges threshold={25} color={INK} />
        </mesh>
        {([-7.5, 7.5] as const).map((wx) => (
          <group key={wx} position={[wx, 0, 19.6]}>
            <mesh position={[0, 0.65, 0]}>
              <boxGeometry args={[0.45, 1.3, 17.4]} />
              <meshToonMaterial
                map={atlas.wallMap}
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK} />
            </mesh>
            <mesh position={[0, 4.35, 0]}>
              <boxGeometry args={[0.45, 0.9, 17.4]} />
              <meshToonMaterial
                map={atlas.wallMap}
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ALA LESTE (x: +11 a +30) */}
      <group>
        <mesh position={[20.4, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[19.6, 15.2]} />
          <meshToonMaterial
            map={atlas.floorMap}
            gradientMap={atlas.toonGradient}
          />
        </mesh>
        <mesh position={[20.4, 4.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[19.6, 15.2]} />
          <meshToonMaterial
            map={atlas.ceilingMap}
            gradientMap={atlas.toonGradient}
          />
        </mesh>
        <mesh position={[30.0, 0.65, 0]}>
          <boxGeometry args={[0.45, 1.3, 15.4]} />
          <meshToonMaterial
            map={atlas.wallMap}
            gradientMap={atlas.toonGradient}
          />
          <Edges threshold={25} color={INK} />
        </mesh>
        <mesh position={[30.0, 4.35, 0]}>
          <boxGeometry args={[0.45, 0.9, 15.4]} />
          <meshToonMaterial
            map={atlas.wallMap}
            gradientMap={atlas.toonGradient}
          />
          <Edges threshold={25} color={INK} />
        </mesh>
        {([-7.5, 7.5] as const).map((wz) => (
          <group key={wz} position={[20.4, 0, wz]}>
            <mesh position={[0, 0.65, 0]}>
              <boxGeometry args={[19.4, 1.3, 0.45]} />
              <meshToonMaterial
                map={atlas.wallMap}
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK} />
            </mesh>
            <mesh position={[0, 4.35, 0]}>
              <boxGeometry args={[19.4, 0.9, 0.45]} />
              <meshToonMaterial
                map={atlas.wallMap}
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ALA OESTE — HANGAR NASA 3D (x: -11 a -30) */}
      <group>
        <mesh position={[-20.4, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[19.6, 15.2]} />
          <meshToonMaterial
            map={atlas.floorMap}
            gradientMap={atlas.toonGradient}
          />
        </mesh>
        <mesh position={[-20.4, 4.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[19.6, 15.2]} />
          <meshToonMaterial
            map={atlas.ceilingMap}
            gradientMap={atlas.toonGradient}
          />
        </mesh>
        <mesh position={[-30.0, 0.65, 0]}>
          <boxGeometry args={[0.45, 1.3, 15.4]} />
          <meshToonMaterial
            map={atlas.wallMap}
            gradientMap={atlas.toonGradient}
          />
          <Edges threshold={25} color={INK} />
        </mesh>
        <mesh position={[-30.0, 4.35, 0]}>
          <boxGeometry args={[0.45, 0.9, 15.4]} />
          <meshToonMaterial
            map={atlas.wallMap}
            gradientMap={atlas.toonGradient}
          />
          <Edges threshold={25} color={INK} />
        </mesh>
        {([-7.5, 7.5] as const).map((wz) => (
          <group key={wz} position={[-20.4, 0, wz]}>
            <mesh position={[0, 0.65, 0]}>
              <boxGeometry args={[19.4, 1.3, 0.45]} />
              <meshToonMaterial
                map={atlas.wallMap}
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK} />
            </mesh>
            <mesh position={[0, 4.35, 0]}>
              <boxGeometry args={[19.4, 0.9, 0.45]} />
              <meshToonMaterial
                map={atlas.wallMap}
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 4 COMPORTAS DESLIZANTES CARTOON NAS ENTRADAS DAS ALAS */}
      {WING_DOORS.map((door) => {
        const rotY = door.axis === "x" ? Math.PI / 2 : 0;
        return (
          <group
            key={door.id}
            position={[door.pos[0], 0, door.pos[1]]}
            rotation={[0, rotY, 0]}
          >
            {/* Moldura colorida da comporta */}
            <mesh position={[-2.4, 2.0, 0]}>
              <boxGeometry args={[0.36, 4.0, 0.45]} />
              <meshToonMaterial
                color={door.accentHex}
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK} />
            </mesh>
            <mesh position={[2.4, 2.0, 0]}>
              <boxGeometry args={[0.36, 4.0, 0.45]} />
              <meshToonMaterial
                color={door.accentHex}
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK} />
            </mesh>
            <mesh position={[0, 3.85, 0]}>
              <boxGeometry args={[5.16, 0.36, 0.45]} />
              <meshToonMaterial
                color={door.accentHex}
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK} />
            </mesh>

            {/* Duas folhas deslizantes cartoon */}
            <mesh
              ref={(el) => {
                doorLeftRefs.current[door.id] = el;
              }}
              position={[-1.1, 1.85, 0]}
            >
              <boxGeometry args={[2.18, 3.65, 0.16]} />
              <meshToonMaterial
                map={atlas.doorMap}
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK} />
            </mesh>
            <mesh
              ref={(el) => {
                doorRightRefs.current[door.id] = el;
              }}
              position={[1.1, 1.85, 0]}
            >
              <boxGeometry args={[2.18, 3.65, 0.16]} />
              <meshToonMaterial
                map={atlas.doorMap}
                gradientMap={atlas.toonGradient}
              />
              <Edges threshold={25} color={INK} />
            </mesh>

            {/* Placa HQ em cima da porta (visível dos dois lados) */}
            <mesh position={[0, 4.42, 0.25]}>
              <planeGeometry args={[2.8, 0.68]} />
              <meshBasicMaterial map={plaques[door.id]} />
              <Edges threshold={25} color={INK} />
            </mesh>
            <mesh position={[0, 4.42, -0.25]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[2.8, 0.68]} />
              <meshBasicMaterial map={plaques[door.id]} />
              <Edges threshold={25} color={INK} />
            </mesh>
          </group>
        );
      })}

      {/* 4 PÔSTERES CIENTÍFICOS HQ NAS PAREDES DAS ALAS */}
      {(
        [
          { theme: "cupula", pos: [-6.7, 2.35, -14.2], rotY: Math.PI / 2 },
          { theme: "mars", pos: [29.6, 2.35, -4.6], rotY: -Math.PI / 2 },
          { theme: "jwst", pos: [-29.6, 2.35, -4.6], rotY: Math.PI / 2 },
          { theme: "voyager", pos: [-4.6, 2.35, 27.8], rotY: Math.PI },
        ] as const
      ).map((p) => (
        <mesh key={p.theme} position={p.pos} rotation={[0, p.rotY, 0]}>
          <planeGeometry args={[1.3, 1.72]} />
          <meshBasicMaterial map={posters[p.theme]} />
          <Edges threshold={25} color={INK} />
        </mesh>
      ))}

      {/* EXTERIOR ESPACIAL PROFUNDO: VIA LÁCTEA, SATURNO ANELADO, TERRA + LUA, BURACO NEGRO, COMETA E SATÉLITE */}
      <DeepSpaceExteriorVista
        planetTextures={planetTextures}
        toonGradient={atlas.toonGradient}
        effectsReduced={effectsReduced}
      />

      {/* MOBILIÁRIO ESPACIAL ACOLHEDOR + ANÉIS LUMINOSOS DA CÚPULA */}
      <InteriorSpaceFurniture toonGradient={atlas.toonGradient} />

      {/* TODAS AS 10 ESTAÇÕES INTERATIVAS COM OS 12 MODELOS OFICIAIS DA NASA */}
      {OBSERVATORY_STATIONS.map((station) => (
        <StationShowcase
          key={station.id}
          station={station}
          isNearby={
            nearby?.kind === "station" && nearby.station.id === station.id
          }
          atlas={atlas}
          planetTextures={planetTextures}
          plaqueTex={plaques[station.id]}
          diegeticScreens={diegeticScreens}
          quizCelebrationNonce={quizCelebrationNonce}
          effectsReduced={effectsReduced}
        />
      ))}

      {/* TODOS OS 12 EXPERIMENTOS & BRINQUEDOS INTERATIVOS SOBRE O ESPAÇO */}
      <TwelveSpaceExhibits3D
        {...exhibitState}
        nearby={nearby}
        toonGradient={atlas.toonGradient}
        effectsReduced={effectsReduced}
      />

      {/* 8 ESTRELAS DOURADAS COLECIONÁVEIS DENTRO DA NAVE */}
      {COSMIC_STARS.filter((s) => s.location === "ship").map((star) => (
        <CollectibleStarMesh
          key={star.id}
          position={star.pos}
          collected={collectedStars.has(star.id)}
          toonGradient={atlas.toonGradient}
          effectsReduced={effectsReduced}
        />
      ))}
    </group>
  );
}

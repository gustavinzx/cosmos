"use client";

import { useGLTF } from "@react-three/drei";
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
import { ShipWingArchitectureScene } from "@/components/game/ShipWingArchitectureScene";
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
  type GameCameraMode,
  type GameWingId,
  type NearbyInteractable,
} from "@/lib/game/world-layout";
import type { SolarAlertState } from "@/lib/nave/ship-graph";
import {
  createShipToonAtlas,
  createSpacePosterTexture,
  createStationPlaqueTexture,
  createTelemetryScreenTexture,
} from "@/lib/nave/ship-materials";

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
    <group
      ref={ref}
      position={position}
      userData={{
        cosmosInspector: {
          id: "collectible:star",
          name: "Estrela Dourada Colecionável",
          sourceFile: "components/game/SpaceObservatoryWorldScene.tsx",
          purpose:
            "Colecionável da nave: aproxime-se para coletar (+ progresso de exploração)",
          animated: true,
        },
      }}
    >
      <group position={normalized.offset} scale={normalized.scale}>
        <primitive object={normalized.object} />
      </group>
    </group>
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
  void toonGradient;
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
    <group
      ref={ref}
      position={position}
      userData={{
        cosmosInspector: {
          id: "collectible:star",
          name: "Estrela Dourada Colecionável",
          sourceFile: "components/game/SpaceObservatoryWorldScene.tsx",
          purpose:
            "Colecionável da nave: aproxime-se para coletar (+ progresso de exploração)",
          animated: true,
        },
      }}
    >
      {/* Astrolábio giroscópico dourado PBR (sem losangos toscos!) */}
      <mesh>
        <icosahedronGeometry args={[0.13, 1]} />
        <meshStandardMaterial
          color="#FDE68A"
          emissive="#F5B84B"
          emissiveIntensity={0.85}
          roughness={0.18}
          metalness={0.78}
        />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0.22, 0]}>
        <torusGeometry args={[0.24, 0.014, 10, 36]} />
        <meshStandardMaterial
          color="#F5B84B"
          roughness={0.22}
          metalness={0.85}
        />
      </mesh>
      <mesh rotation={[0.45, 0, Math.PI / 4]}>
        <torusGeometry args={[0.31, 0.009, 8, 36]} />
        <meshBasicMaterial color="#42D9E8" transparent opacity={0.82} />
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
  void toonGradient;
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (effectsReduced) return;
    const dt = Math.min(delta, 0.05);
    if (outerRingRef.current) outerRingRef.current.rotation.z += dt * 0.7;
    if (innerRingRef.current) innerRingRef.current.rotation.z -= dt * 1.3;
  });

  return (
    <group
      position={[0, 0, -22.6]}
      userData={{
        cosmosInspector: {
          id: "gate:north-warp",
          name: "Portal de Dobra (Sistema Solar)",
          sourceFile: "components/game/SpaceObservatoryWorldScene.tsx",
          purpose:
            "Teleporta para o espaço 3D / Sistema Solar ao atravessar ou apertar [E]",
          animated: true,
          linkedStationOrToy: "warp",
        },
      }}
    >
      {/* Base chanfrada em titânio escuro */}
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[3.2, 3.6, 0.2, 32]} />
        <meshStandardMaterial
          color="#0F182B"
          roughness={0.36}
          metalness={0.58}
        />
      </mesh>
      {/* Anel externo de contenção em titânio escovado */}
      <mesh ref={outerRingRef} position={[0, 2.75, 0]}>
        <torusGeometry args={[2.55, 0.16, 16, 48]} />
        <meshStandardMaterial
          color="#1E3050"
          roughness={0.32}
          metalness={0.68}
        />
      </mesh>
      {/* Anel magnético interno fino ciano */}
      <mesh ref={innerRingRef} position={[0, 2.75, 0]}>
        <torusGeometry args={[2.12, 0.045, 12, 48]} />
        <meshBasicMaterial color="#42D9E8" transparent opacity={0.9} />
      </mesh>
      {/* Campo translúcido de dobra */}
      <mesh position={[0, 2.75, 0]}>
        <circleGeometry args={[2.02, 40]} />
        <meshBasicMaterial
          color="#0B1F3F"
          transparent
          opacity={0.48}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 2.75, 0.04]}>
        <circleGeometry args={[1.18, 32]} />
        <meshBasicMaterial
          color="#56B4FF"
          transparent
          opacity={0.22}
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
  loadGlb,
  atlas,
  planetTextures,
  plaqueTex,
  diegeticScreens,
  quizCelebrationNonce,
  effectsReduced,
}: {
  station: (typeof OBSERVATORY_STATIONS)[number];
  isNearby: boolean;
  loadGlb: boolean;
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
    <group position={[0, 1.62, 0]}>
      <mesh>
        <sphereGeometry args={[0.26, 20, 16]} />
        <meshStandardMaterial
          color="#56B4FF"
          emissive="#42D9E8"
          emissiveIntensity={0.45}
          transparent
          opacity={0.78}
          roughness={0.2}
          metalness={0.5}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2.6, 0.25, 0]}>
        <torusGeometry args={[0.42, 0.015, 8, 36]} />
        <meshBasicMaterial color="#42D9E8" transparent opacity={0.68} />
      </mesh>
    </group>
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
    <group
      position={[sx, 0, sz]}
      userData={{
        cosmosInspector: {
          id: `station:${station.id}`,
          name: `Estação ${station.code} — ${station.label}`,
          sourceFile: "components/game/SpaceObservatoryWorldScene.tsx",
          purpose: `${station.subtitle} (aperte [E] para abrir)`,
          animated: station.id !== "quiz",
          linkedStationOrToy: station.id,
        },
      }}
    >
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

      {/* Arquétipo único de estação MK-III: pódios usinados redondos/chanfrados com topo em vidro acrílico iluminado */}
      {station.id === "ponte" ? (
        /* 1. Ponte: mesa de comando circular usinada com lente holográfica retroiluminada */
        <group>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[1.52, 1.68, 0.4, 48]} />
            <meshStandardMaterial
              color="#1A2944"
              roughness={0.32}
              metalness={0.62}
            />
          </mesh>
          <mesh position={[0, 0.64, 0]}>
            <cylinderGeometry args={[1.28, 1.42, 0.52, 48]} />
            <meshStandardMaterial
              color="#263B5E"
              roughness={0.28}
              metalness={0.66}
            />
          </mesh>
          <mesh position={[0, 0.96, 0]}>
            <cylinderGeometry args={[1.38, 1.34, 0.12, 48]} />
            <meshStandardMaterial
              color="#163258"
              emissive="#42D9E8"
              emissiveIntensity={0.24}
              roughness={0.18}
              metalness={0.42}
            />
          </mesh>
          <mesh position={[0, 1.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.32, 0.026, 12, 64]} />
            <meshBasicMaterial color="#42D9E8" />
          </mesh>
        </group>
      ) : station.id === "hoje" ? (
        /* 2. Hoje no Espaço: console curvo de telemetria solar com lente retroiluminada */
        <group>
          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[2.02, 0.56, 1.3]} />
            <meshStandardMaterial
              color="#1A2944"
              roughness={0.32}
              metalness={0.62}
            />
          </mesh>
          <mesh position={[0, 0.74, 0]}>
            <boxGeometry args={[1.78, 0.38, 1.04]} />
            <meshStandardMaterial
              color="#263B5E"
              roughness={0.28}
              metalness={0.64}
            />
          </mesh>
          <mesh position={[0, 0.98, 0]}>
            <boxGeometry args={[1.86, 0.1, 1.12]} />
            <meshStandardMaterial
              color="#163258"
              emissive="#56B4FF"
              emissiveIntensity={0.26}
              roughness={0.2}
              metalness={0.48}
            />
          </mesh>
          <mesh position={[0.88, 1.58, -0.42]}>
            <cylinderGeometry args={[0.032, 0.042, 1.12, 16]} />
            <meshStandardMaterial
              color="#6482AD"
              roughness={0.24}
              metalness={0.78}
            />
          </mesh>
          <mesh position={[0.88, 2.18, -0.42]}>
            <sphereGeometry args={[0.072, 16, 16]} />
            <meshBasicMaterial color="#F5B84B" />
          </mesh>
        </group>
      ) : station.id === "missoes" ? (
        /* 3. Hangar NASA 3D: 4 pódios circulares usinados de museu com lentes retroiluminadas */
        <group>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[1.56, 1.74, 0.44, 48]} />
            <meshStandardMaterial
              color="#1A2944"
              roughness={0.32}
              metalness={0.62}
            />
          </mesh>
          <mesh position={[0, 0.66, 0]}>
            <cylinderGeometry args={[1.32, 1.44, 0.44, 48]} />
            <meshStandardMaterial
              color="#263B5E"
              roughness={0.28}
              metalness={0.66}
            />
          </mesh>
          <mesh position={[0, 0.9, 0]}>
            <cylinderGeometry args={[1.28, 1.28, 0.06, 48]} />
            <meshStandardMaterial
              color="#163258"
              emissive="#42D9E8"
              emissiveIntensity={0.25}
              roughness={0.18}
              metalness={0.45}
            />
          </mesh>
          <mesh position={[0, 0.94, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.28, 0.028, 12, 64]} />
            <meshBasicMaterial color="#42D9E8" />
          </mesh>
          <mesh position={[-0.6, 0.34, -3.6]}>
            <cylinderGeometry args={[0.96, 1.1, 0.68, 40]} />
            <meshStandardMaterial
              color="#1E304F"
              roughness={0.3}
              metalness={0.64}
            />
          </mesh>
          <mesh position={[-0.6, 0.7, -3.6]}>
            <cylinderGeometry args={[0.92, 0.92, 0.05, 40]} />
            <meshStandardMaterial
              color="#163258"
              emissive="#56B4FF"
              emissiveIntensity={0.26}
              roughness={0.18}
              metalness={0.45}
            />
          </mesh>
          <mesh position={[-0.6, 0.73, -3.6]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.92, 0.024, 10, 48]} />
            <meshBasicMaterial color="#56B4FF" />
          </mesh>
          <mesh position={[2.2, 0.3, 2.8]}>
            <cylinderGeometry args={[0.88, 1.0, 0.6, 40]} />
            <meshStandardMaterial
              color="#1E304F"
              roughness={0.3}
              metalness={0.64}
            />
          </mesh>
          <mesh position={[2.2, 0.62, 2.8]}>
            <cylinderGeometry args={[0.84, 0.84, 0.05, 40]} />
            <meshStandardMaterial
              color="#2A2418"
              emissive="#F5B84B"
              emissiveIntensity={0.22}
              roughness={0.22}
              metalness={0.45}
            />
          </mesh>
          <mesh position={[2.2, 0.65, 2.8]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.84, 0.024, 10, 48]} />
            <meshBasicMaterial color="#F5B84B" />
          </mesh>
          <mesh position={[-0.6, 0.22, 3.6]}>
            <cylinderGeometry args={[0.98, 1.12, 0.44, 40]} />
            <meshStandardMaterial
              color="#1E304F"
              roughness={0.3}
              metalness={0.65}
            />
          </mesh>
          <mesh position={[-0.6, 0.47, 3.6]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.92, 0.024, 10, 48]} />
            <meshBasicMaterial color="#F5B84B" />
          </mesh>
          <mesh position={[-1.32, 1.95, 3.6]}>
            <boxGeometry args={[0.14, 2.9, 0.14]} />
            <meshStandardMaterial
              color="#52709C"
              roughness={0.28}
              metalness={0.76}
            />
          </mesh>
          <mesh position={[-0.98, 2.58, 3.6]}>
            <boxGeometry args={[0.56, 0.07, 0.09]} />
            <meshStandardMaterial
              color="#52709C"
              roughness={0.28}
              metalness={0.76}
            />
          </mesh>
        </group>
      ) : station.id === "quiz" ? (
        /* 4. Quiz: púlpito de simulação aeroespacial com arco metálico acetinado */
        <group>
          <mesh position={[0, 0.46, 0]}>
            <cylinderGeometry args={[0.86, 0.98, 0.92, 36]} />
            <meshStandardMaterial
              color="#1E304F"
              roughness={0.3}
              metalness={0.64}
            />
          </mesh>
          <mesh position={[0, 0.96, 0]}>
            <cylinderGeometry args={[0.92, 0.92, 0.08, 36]} />
            <meshStandardMaterial
              color="#2A2418"
              emissive="#F5B84B"
              emissiveIntensity={0.24}
              roughness={0.2}
              metalness={0.48}
            />
          </mesh>
          <mesh position={[0, 1.55, -0.52]}>
            <torusGeometry args={[0.88, 0.065, 12, 36, Math.PI]} />
            <meshStandardMaterial
              color="#52709C"
              roughness={0.25}
              metalness={0.78}
            />
          </mesh>
        </group>
      ) : (
        /* 5. Arquivo / Universo / Sobre: pódio cilíndrico usinado com lente acrílica luminosa */
        <group>
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.64, 0.9, 0.8, 36]} />
            <meshStandardMaterial
              color="#1A2944"
              roughness={0.32}
              metalness={0.62}
            />
          </mesh>
          <mesh position={[0, 0.9, 0]}>
            <cylinderGeometry args={[0.94, 0.74, 0.2, 36]} />
            <meshStandardMaterial
              color="#263B5E"
              roughness={0.28}
              metalness={0.66}
            />
          </mesh>
          <mesh position={[0, 1.03, 0]}>
            <cylinderGeometry args={[0.94, 0.94, 0.06, 36]} />
            <meshStandardMaterial
              color="#163258"
              emissive={station.accentHex}
              emissiveIntensity={0.22}
              roughness={0.18}
              metalness={0.45}
            />
          </mesh>
          <mesh position={[0, 1.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.88, 0.024, 10, 48]} />
            <meshBasicMaterial color={station.accentHex} />
          </mesh>
        </group>
      )}

      {/* Placa suspensa dupla face (posicionada limpa acima do modelo GLB) */}
      <group position={[0, 3.35, 0]} rotation={[0, plaqueRotY, 0]}>
        <mesh>
          <boxGeometry args={[2.56, 0.62, 0.04]} />
          <meshStandardMaterial
            color="#0A1324"
            roughness={0.35}
            metalness={0.6}
          />
        </mesh>
        <mesh position={[0, 0, 0.025]}>
          <planeGeometry args={[2.5, 0.56]} />
          <meshBasicMaterial map={plaqueTex} />
        </mesh>
        <mesh position={[0, 0, -0.025]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[2.5, 0.56]} />
          <meshBasicMaterial map={plaqueTex} />
        </mesh>
      </group>

      {/* Exposição 3D oficial da NASA (montada sob demanda por ala para 60 FPS estáveis!) */}
      {!loadGlb && station.id !== "quiz" && fallbackOrb}

      {loadGlb && station.id === "ponte" && (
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

      {loadGlb && station.id === "hoje" && (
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
          </mesh>
          <mesh position={[1.4, 2.2, -1.7]}>
            <planeGeometry args={[1.65, 1.02]} />
            <meshBasicMaterial map={diegeticScreens.radar} />
          </mesh>
        </group>
      )}

      {loadGlb && station.id === "universo" && (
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

      {loadGlb && station.id === "orrery" && (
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

      {loadGlb && station.id === "missoes" && (
        <group>
          {/* Hangar Principal MK-II: 4 modelos oficiais NASA 3D em semicírculo simétrico! */}
          <GlbSafeBoundary fallback={fallbackOrb}>
            <Suspense fallback={fallbackOrb}>
              <NormalizedNasaGlb
                url="/models/nasa-jwst.glb"
                targetHeight={1.65}
                position={[0, 1.42, 0]}
                spinSpeed={0.28}
                effectsReduced={effectsReduced}
              />
              <NormalizedNasaGlb
                url="/models/nasa-iss.glb"
                targetHeight={1.55}
                position={[-0.6, 1.32, -3.6]}
                spinSpeed={0.34}
                effectsReduced={effectsReduced}
              />
              <NormalizedNasaGlb
                url="/models/nasa-apollo-lm.glb"
                targetHeight={1.15}
                position={[2.2, 0.68, 2.8]}
                spinSpeed={0.26}
                bobAmp={0.015}
                effectsReduced={effectsReduced}
              />
              <NormalizedNasaGlb
                url="/models/nasa-saturn-v.glb"
                targetHeight={2.75}
                position={[-0.6, 0.52, 3.6]}
                spinSpeed={0.2}
                bobAmp={0}
                effectsReduced={effectsReduced}
              />
            </Suspense>
          </GlbSafeBoundary>
        </group>
      )}

      {loadGlb && station.id === "vizinhanca" && (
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

      {loadGlb && station.id === "galaxias" && (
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

      {loadGlb && station.id === "exoplanetas" && (
        <group>
          <mesh position={[0, 1.72, 0]}>
            <sphereGeometry args={[0.38, 28, 24]} />
            <meshStandardMaterial
              map={planetTextures["/textures/neptune.jpg"]}
              roughness={0.55}
              metalness={0.12}
            />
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
          position={[0, 1.2, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={0.82}
          toonGradient={atlas.toonGradient}
          celebrateNonce={quizCelebrationNonce}
          effectsReduced={effectsReduced}
        />
      )}

      {loadGlb && station.id === "sobre" && (
        <group>
          {/* Vitrine de museu iluminada emoldurando o traje NASA EMU */}
          <mesh position={[0, 1.98, 0]}>
            <cylinderGeometry args={[0.88, 0.88, 1.65, 24, 1, true]} />
            <meshBasicMaterial
              color="#56B4FF"
              transparent
              opacity={0.1}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 2.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.88, 0.03, 10, 32]} />
            <meshStandardMaterial
              color="#3B5278"
              roughness={0.3}
              metalness={0.75}
            />
          </mesh>
          <GlbSafeBoundary fallback={fallbackOrb}>
            <Suspense fallback={fallbackOrb}>
              <NormalizedNasaGlb
                url="/models/nasa-astronaut.glb"
                targetHeight={1.36}
                position={[0, 1.18, 0]}
                spinSpeed={0.26}
                bobAmp={0.015}
                effectsReduced={effectsReduced}
              />
            </Suspense>
          </GlbSafeBoundary>
        </group>
      )}
    </group>
  );
}

export type SpaceExhibitRuntimeState = Omit<
  TwelveSpaceExhibitsProps,
  "nearby" | "toonGradient" | "effectsReduced"
>;

export const ALIEN_VISITOR_POS: readonly [number, number] = [-4.2, -2.4];

/**
 * Visitante Alienígena Amigável ("Zorg") + Mini Disco Voador holográfico
 * Easter Egg secreto dentro da Ponte Central da Nave!
 */
function FriendlyAlienVisitor3D({
  toonGradient,
  effectsReduced,
  onInteract,
}: {
  toonGradient: THREE.DataTexture;
  effectsReduced: boolean;
  onInteract: () => void;
}) {
  void toonGradient;
  const alienRef = useRef<THREE.Group>(null);
  const ufoRef = useRef<THREE.Group>(null);
  const beamRingRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (effectsReduced) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    if (alienRef.current) {
      alienRef.current.position.y = 0.08 + Math.sin(t * 3.2) * 0.12;
      alienRef.current.rotation.y = Math.sin(t * 1.4) * 0.45 + 0.55;
    }
    if (ufoRef.current) {
      ufoRef.current.position.y = 2.55 + Math.sin(t * 2.4) * 0.14;
      ufoRef.current.rotation.y += dt * 1.4;
    }
    if (beamRingRef.current) {
      const pulse = 1 + Math.sin(t * 4.5) * 0.12;
      beamRingRef.current.scale.set(pulse, pulse, 1);
    }
  });

  return (
    <group
      position={[ALIEN_VISITOR_POS[0], 0, ALIEN_VISITOR_POS[1]]}
      userData={{
        cosmosInspector: {
          id: "npc:zorg",
          name: "Visitante Alienígena Zorg",
          sourceFile: "components/game/SpaceObservatoryWorldScene.tsx",
          purpose:
            "Easter egg interativo com desafios de ciência espacial (clique ou [E])",
          animated: true,
        },
      }}
      onClick={(e) => {
        e.stopPropagation();
        onInteract();
      }}
    >
      <mesh position={[0, 1.25, 0]}>
        <cylinderGeometry args={[0.45, 1.05, 2.5, 16, 1, true]} />
        <meshBasicMaterial
          color="#34D399"
          transparent
          opacity={0.14}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh
        ref={beamRingRef}
        position={[0, 0.05, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.92, 1.22, 28]} />
        <meshBasicMaterial color="#34D399" side={THREE.DoubleSide} />
      </mesh>

      <group ref={ufoRef} position={[0, 2.55, 0]}>
        <mesh>
          <cylinderGeometry args={[0.55, 0.92, 0.24, 22]} />
          <meshStandardMaterial
            color="#9AAAC0"
            roughness={0.28}
            metalness={0.78}
          />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <sphereGeometry
            args={[0.42, 18, 14, 0, Math.PI * 2, 0, Math.PI / 2]}
          />
          <meshBasicMaterial
            color="#42D9E8"
            transparent
            opacity={0.6}
            depthWrite={false}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.78, 0.04, 8, 24]} />
          <meshBasicMaterial color="#34D399" />
        </mesh>
      </group>

      <group ref={alienRef} position={[0, 0.08, 0]}>
        <mesh position={[0, 0.56, 0]}>
          <capsuleGeometry args={[0.24, 0.36, 8, 16]} />
          <meshStandardMaterial
            color="#34D399"
            roughness={0.42}
            metalness={0.15}
          />
        </mesh>
        <mesh position={[0, 0.44, 0]}>
          <cylinderGeometry args={[0.255, 0.255, 0.1, 16]} />
          <meshStandardMaterial
            color="#3B5278"
            roughness={0.32}
            metalness={0.6}
          />
        </mesh>
        <mesh position={[0, 1.12, 0]} scale={[1.15, 0.96, 1.0]}>
          <sphereGeometry args={[0.32, 20, 18]} />
          <meshStandardMaterial
            color="#34D399"
            roughness={0.42}
            metalness={0.15}
          />
        </mesh>
        {([-0.13, 0.13] as const).map((ex) => (
          <group key={ex} position={[ex, 1.13, 0.27]}>
            <mesh scale={[0.9, 1.2, 0.6]}>
              <sphereGeometry args={[0.095, 14, 14]} />
              <meshBasicMaterial color="#0A0F24" />
            </mesh>
            <mesh position={[0.025, 0.035, 0.05]}>
              <sphereGeometry args={[0.025, 8, 8]} />
              <meshBasicMaterial color="#F1F5FC" />
            </mesh>
          </group>
        ))}
        {([-0.14, 0.14] as const).map((ax) => (
          <group
            key={ax}
            position={[ax, 1.4, 0]}
            rotation={[0, 0, ax < 0 ? 0.32 : -0.32]}
          >
            <mesh position={[0, 0.14, 0]}>
              <cylinderGeometry args={[0.02, 0.025, 0.28, 8]} />
              <meshStandardMaterial color="#34D399" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.3, 0]}>
              <sphereGeometry args={[0.065, 12, 12]} />
              <meshBasicMaterial color="#F5B84B" />
            </mesh>
          </group>
        ))}
        <mesh position={[-0.34, 0.72, 0.06]} rotation={[0, 0, 0.75]}>
          <capsuleGeometry args={[0.065, 0.26, 6, 10]} />
          <meshStandardMaterial color="#34D399" roughness={0.42} />
        </mesh>
        <mesh position={[0.34, 0.86, 0.12]} rotation={[-0.35, 0, -2.2]}>
          <capsuleGeometry args={[0.065, 0.26, 6, 10]} />
          <meshStandardMaterial color="#34D399" roughness={0.42} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Props secretos leves (M7) na Praça Central:
 * Patinho de Borracha Zero-G, Sinalizador Alarme 1202 (Apollo 11) e Quadro Pálido Ponto Azul.
 */
function PlazaEasterEggProps3D({
  toonGradient,
  effectsReduced,
  onDiscoverEasterEgg,
}: {
  toonGradient: THREE.DataTexture;
  effectsReduced: boolean;
  onDiscoverEasterEgg?: (id: string) => void;
}) {
  void toonGradient;
  const duckRef = useRef<THREE.Group>(null);
  const beaconMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (duckRef.current && !effectsReduced) {
      duckRef.current.position.y = 1.08 + Math.sin(t * 2.1) * 0.05;
      duckRef.current.rotation.y = Math.sin(t * 0.9) * 0.35;
    }
    if (beaconMatRef.current) {
      beaconMatRef.current.emissiveIntensity = effectsReduced
        ? 1.1
        : 0.6 + Math.abs(Math.sin(t * 3.8)) * 1.4;
    }
  });

  const handlePick = (id: string) => (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    onDiscoverEasterEgg?.(id);
  };

  return (
    <group>
      {/* Vitrine 1: Indicador Zero-G encostado no pilar NE (r=7.8) */}
      <group
        position={[5.5, 0, -5.5]}
        rotation={[0, (-3 * Math.PI) / 4, 0]}
        userData={{
          cosmosInspector: {
            id: "easter:zero-g-rubber-duck",
            name: "Indicador Zero-G (Easter Egg)",
            sourceFile: "components/game/SpaceObservatoryWorldScene.tsx",
            purpose:
              "Referência aos indicadores de gravidade zero em voos tripulados (clique para descobrir)",
            animated: true,
          },
        }}
        onClick={handlePick("zero-g-rubber-duck")}
      >
        <mesh position={[0, 0.48, 0]}>
          <boxGeometry args={[0.72, 0.96, 0.52]} />
          <meshStandardMaterial
            color="#0D1628"
            roughness={0.38}
            metalness={0.58}
          />
        </mesh>
        <mesh position={[0, 0.98, 0]}>
          <boxGeometry args={[0.76, 0.05, 0.56]} />
          <meshStandardMaterial
            color="#1F3354"
            roughness={0.3}
            metalness={0.7}
          />
        </mesh>
        <group ref={duckRef} position={[0, 1.18, 0]}>
          <mesh>
            <sphereGeometry args={[0.14, 16, 14]} />
            <meshStandardMaterial
              color="#F5B84B"
              roughness={0.38}
              metalness={0.22}
            />
          </mesh>
        </group>
        <mesh position={[0, 1.25, 0]}>
          <boxGeometry args={[0.64, 0.5, 0.44]} />
          <meshBasicMaterial
            color="#56B4FF"
            transparent
            opacity={0.1}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Vitrine 2: Sinalizador Alarme 1202 (Apollo 11) no pilar SO (r=7.8) */}
      <group
        position={[-5.5, 0, 5.5]}
        rotation={[0, Math.PI / 4, 0]}
        userData={{
          cosmosInspector: {
            id: "easter:apollo-1202-alarm",
            name: "Sinalizador Alarme 1202 (Apollo 11)",
            sourceFile: "components/game/SpaceObservatoryWorldScene.tsx",
            purpose:
              "Homenagem ao alarme de sobrecarga do computador de bordo da Apollo 11 (clique para descobrir)",
            animated: true,
          },
        }}
        onClick={handlePick("apollo-1202-alarm")}
      >
        <mesh position={[0, 0.48, 0]}>
          <boxGeometry args={[0.68, 0.96, 0.5]} />
          <meshStandardMaterial
            color="#0D1628"
            roughness={0.38}
            metalness={0.58}
          />
        </mesh>
        <mesh position={[0, 1.1, 0]}>
          <sphereGeometry args={[0.11, 16, 12]} />
          <meshStandardMaterial
            ref={beaconMatRef}
            color="#F5B84B"
            emissive="#F5B84B"
            emissiveIntensity={0.85}
          />
        </mesh>
      </group>

      {/* Vitrine 3: Pálido Ponto Azul alinhado ao pilar SE (r=7.8) */}
      <group
        position={[5.5, 0, 5.5]}
        rotation={[0, (3 * Math.PI) / 4, 0]}
        userData={{
          cosmosInspector: {
            id: "easter:pale-blue-dot",
            name: "Quadro Pálido Ponto Azul",
            sourceFile: "components/game/SpaceObservatoryWorldScene.tsx",
            purpose:
              "Tributo à foto da Terra tirada pela Voyager 1 a ~40 UA em 1990 (clique para descobrir)",
            animated: false,
          },
        }}
        onClick={handlePick("pale-blue-dot")}
      >
        <mesh position={[0, 0.65, 0]}>
          <boxGeometry args={[0.88, 1.3, 0.14]} />
          <meshStandardMaterial
            color="#0D1628"
            roughness={0.38}
            metalness={0.6}
          />
        </mesh>
        <group position={[0, 1.56, 0]}>
          <mesh>
            <boxGeometry args={[0.96, 0.68, 0.06]} />
            <meshStandardMaterial
              color="#0A1324"
              roughness={0.32}
              metalness={0.65}
            />
          </mesh>
          <mesh position={[0, 0, 0.036]}>
            <planeGeometry args={[0.84, 0.56]} />
            <meshBasicMaterial color="#050912" />
          </mesh>
          <mesh position={[0.12, 0.04, 0.04]}>
            <planeGeometry args={[0.78, 0.03]} />
            <meshBasicMaterial color="#F5B84B" transparent opacity={0.28} />
          </mesh>
          <mesh position={[0.1, 0.04, 0.045]}>
            <sphereGeometry args={[0.022, 12, 12]} />
            <meshBasicMaterial color="#56B4FF" />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export interface SpaceObservatoryWorldSceneProps {
  visible: boolean;
  activeWing: GameWingId;
  liteMode: boolean;
  playerRef: MutableRefObject<PlayerKinematicState>;
  nearby: NearbyInteractable;
  collectedStars: ReadonlySet<string>;
  exhibitState: SpaceExhibitRuntimeState;
  quizCelebrationNonce: number;
  solarAlert: SolarAlertState;
  asteroidCount: number;
  flareCount: number;
  alienActive: boolean;
  onInteractAlien: () => void;
  onDiscoverEasterEgg?: (id: string) => void;
  atlas: ReturnType<typeof createShipToonAtlas>;
  planetTextures: Record<string, THREE.Texture>;
  effectsReduced: boolean;
  cameraMode?: GameCameraMode;
}

export function SpaceObservatoryWorldScene({
  visible,
  activeWing,
  liteMode,
  playerRef,
  nearby,
  collectedStars,
  exhibitState,
  quizCelebrationNonce,
  solarAlert,
  asteroidCount,
  flareCount,
  alienActive,
  onInteractAlien,
  onDiscoverEasterEgg,
  atlas,
  planetTextures,
  effectsReduced,
  cameraMode = "third-person",
}: SpaceObservatoryWorldSceneProps) {
  const hideCeilings = cameraMode === "top-down";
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
      {/* Névoa atmosférica profunda (recuada para não escurecer as alas!) */}
      {visible && <fog attach="fog" args={["#040812", 42, 118]} />}

      {/* Iluminação de estúdio espacial PBR equilibrada + reflexos do <Environment> global */}
      <ambientLight intensity={0.66} color="#B8D4F8" />
      <hemisphereLight args={["#E6F1FF", "#1E3256", 2.05]} />
      <directionalLight
        position={[24, 24, -18]}
        intensity={2.35}
        color="#F8FAFC"
      />
      <directionalLight
        position={[-22, 16, 18]}
        intensity={1.05}
        color="#8EC8FF"
      />
      {!liteMode && (
        <>
          <pointLight
            position={[0, 5.4, 0]}
            color="#E2F0FF"
            intensity={32}
            distance={36}
            decay={2}
          />
          <pointLight
            position={[-21, 5.0, 0]}
            color="#D6ECFF"
            intensity={30}
            distance={34}
            decay={2}
          />
        </>
      )}

      {/* ============================================================
          PONTE CENTRAL CIRCULAR/OCTOGONAL MK-III (bumpMap PBR real!)
         ============================================================ */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[9.9, 64]} />
        <meshStandardMaterial
          map={atlas.floorMap}
          bumpMap={atlas.floorBumpMap}
          bumpScale={0.018}
          roughness={0.32}
          metalness={0.44}
        />
      </mesh>
      {/* Borda circular interna encaixando suavemente nas 4 anteparas */}
      <mesh position={[0, -0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[8.6, 10.2, 48]} />
        <meshStandardMaterial
          color="#0F182B"
          roughness={0.42}
          metalness={0.52}
        />
      </mesh>

      {/* Anéis luminosos discretos embutidos no piso da Ponte */}
      {[3.8, 6.8, 9.0].map((r, idx) => (
        <mesh key={r} position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r - 0.028, r + 0.028, 64]} />
          <meshBasicMaterial
            color={idx === 2 ? "#F5B84B" : "#42D9E8"}
            transparent
            opacity={idx === 2 ? 0.34 : 0.38}
          />
        </mesh>
      ))}

      {/* Guias contínuas no piso levando às 4 Alas */}
      <mesh position={[0, 0.02, -11.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.08, 22.4]} />
        <meshBasicMaterial color="#F5B84B" transparent opacity={0.34} />
      </mesh>
      <mesh position={[0, 0.02, 12.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.08, 23.6]} />
        <meshBasicMaterial color="#34D399" transparent opacity={0.28} />
      </mesh>
      <mesh position={[13.4, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[24.4, 0.08]} />
        <meshBasicMaterial color="#56B4FF" transparent opacity={0.3} />
      </mesh>
      <mesh position={[-13.4, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[24.4, 0.08]} />
        <meshBasicMaterial color="#42D9E8" transparent opacity={0.32} />
      </mesh>

      {/* Cúpula Octogonal (8 arcos radiais + anel zenital) */}
      {[0, Math.PI / 4, Math.PI / 2, (Math.PI * 3) / 4].map((rotY) => (
        <mesh
          key={rotY}
          position={[0, 4.6, 0]}
          rotation={[0, rotY, 0]}
          visible={!hideCeilings}
        >
          <torusGeometry args={[9.6, 0.22, 10, 36, Math.PI]} />
          <meshStandardMaterial
            color="#1E2F4F"
            roughness={0.34}
            metalness={0.62}
          />
        </mesh>
      ))}
      <mesh
        position={[0, 4.6, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        visible={!hideCeilings}
      >
        <torusGeometry args={[9.6, 0.28, 12, 8]} />
        <meshStandardMaterial
          color="#162440"
          roughness={0.36}
          metalness={0.6}
        />
      </mesh>
      <mesh
        position={[0, 6.2, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        visible={!hideCeilings}
      >
        <torusGeometry args={[3.2, 0.14, 10, 8]} />
        <meshStandardMaterial
          color="#263B5E"
          roughness={0.32}
          metalness={0.68}
        />
      </mesh>

      {/* 4 Paredes Diagonais Panorâmicas SÓLIDAS fechando 100% os cantos NE/NW/SE/SW */}
      {[
        Math.PI / 4,
        (3 * Math.PI) / 4,
        (5 * Math.PI) / 4,
        (7 * Math.PI) / 4,
      ].map((a) => (
        <group
          key={a}
          position={[Math.cos(a) * 9.5, 0, Math.sin(a) * 9.5]}
          rotation={[0, -a, 0]}
        >
          {/* Rodapé blindado em titânio */}
          <mesh position={[0, 0.65, 0]}>
            <boxGeometry args={[0.48, 1.3, 8.8]} />
            <meshStandardMaterial
              map={atlas.wallMap}
              bumpMap={atlas.wallBumpMap}
              bumpScale={0.022}
              roughness={0.35}
              metalness={0.46}
            />
          </mesh>
          {/* Verga superior ligando ao anel da cúpula */}
          <mesh position={[0, 4.15, 0]}>
            <boxGeometry args={[0.48, 0.9, 8.8]} />
            <meshStandardMaterial
              map={atlas.wallMap}
              bumpMap={atlas.wallBumpMap}
              bumpScale={0.022}
              roughness={0.35}
              metalness={0.46}
            />
          </mesh>
          {/* Janela panorâmica pressurizada */}
          <mesh position={[0, 2.5, 0]}>
            <boxGeometry args={[0.1, 2.4, 8.4]} />
            <meshBasicMaterial
              color="#73BFFF"
              transparent
              opacity={0.08}
              depthWrite={false}
            />
          </mesh>
          {/* Montantes estruturais da janela */}
          {([-4.1, -1.6, 1.6, 4.1] as const).map((pz) => (
            <mesh key={pz} position={[0, 2.5, pz]}>
              <boxGeometry args={[0.56, 2.6, 0.38]} />
              <meshStandardMaterial
                color="#1A2A48"
                roughness={0.34}
                metalness={0.62}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* ============================================================
          4 ALAS MK-II (DIMENSÕES E PÉ-DIREITO DISTINTOS)
         ============================================================ */}
      {/* ALA NORTE — PROPULSÃO & PORTAL DE DOBRA (x: ±5.2, z: -9.4 .. -24.0, teto 4.6) */}
      <group>
        <mesh position={[0, 0, -16.7]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[10.6, 15.0]} />
          <meshStandardMaterial
            map={atlas.floorMap}
            roughness={0.44}
            metalness={0.38}
          />
        </mesh>
        <mesh
          position={[0, 4.6, -16.7]}
          rotation={[Math.PI / 2, 0, 0]}
          visible={!hideCeilings}
        >
          <planeGeometry args={[10.6, 15.0]} />
          <meshStandardMaterial
            map={atlas.ceilingMap}
            roughness={0.5}
            metalness={0.44}
          />
        </mesh>
        {/* Parede fundo Norte com janela panorâmica atrás do Portal de Dobra */}
        <group position={[0, 0, -24.0]}>
          <mesh position={[0, 0.65, 0]}>
            <boxGeometry args={[10.8, 1.3, 0.45]} />
            <meshStandardMaterial
              map={atlas.ribMap}
              roughness={0.42}
              metalness={0.5}
            />
          </mesh>
          <mesh position={[0, 4.15, 0]}>
            <boxGeometry args={[10.8, 0.9, 0.45]} />
            <meshStandardMaterial
              map={atlas.ribMap}
              roughness={0.42}
              metalness={0.5}
            />
          </mesh>
          <mesh position={[0, 2.5, 0]}>
            <boxGeometry args={[10.4, 2.4, 0.1]} />
            <meshBasicMaterial
              color="#73BFFF"
              transparent
              opacity={0.07}
              depthWrite={false}
            />
          </mesh>
          {([-5.1, -3.2, 3.2, 5.1] as const).map((px) => (
            <mesh key={px} position={[px, 2.5, 0]}>
              <boxGeometry args={[0.5, 2.5, 0.52]} />
              <meshStandardMaterial
                color="#121E36"
                roughness={0.36}
                metalness={0.6}
              />
            </mesh>
          ))}
        </group>
        {/* Paredes laterais Ala Norte */}
        {([-5.2, 5.2] as const).map((wx) => (
          <group key={wx} position={[wx, 0, -16.7]}>
            <mesh position={[0, 0.65, 0]}>
              <boxGeometry args={[0.45, 1.3, 14.8]} />
              <meshStandardMaterial
                map={atlas.wallMap}
                bumpMap={atlas.wallBumpMap}
                bumpScale={0.022}
                roughness={0.35}
                metalness={0.46}
              />
            </mesh>
            <mesh position={[0, 4.15, 0]}>
              <boxGeometry args={[0.45, 0.9, 14.8]} />
              <meshStandardMaterial
                map={atlas.wallMap}
                bumpMap={atlas.wallBumpMap}
                bumpScale={0.022}
                roughness={0.35}
                metalness={0.46}
              />
            </mesh>
            <mesh position={[0, 2.5, 0]}>
              <boxGeometry args={[0.1, 2.4, 14.4]} />
              <meshBasicMaterial
                color="#73BFFF"
                transparent
                opacity={0.08}
                depthWrite={false}
              />
            </mesh>
            {([-6.8, -2.2, 2.2, 6.8] as const).map((pz) => (
              <mesh key={pz} position={[0, 2.5, pz]}>
                <boxGeometry args={[0.54, 2.5, 0.46]} />
                <meshStandardMaterial
                  color="#1A2A48"
                  roughness={0.36}
                  metalness={0.58}
                />
              </mesh>
            ))}
          </group>
        ))}
        <NorthWarpGate
          toonGradient={atlas.toonGradient}
          effectsReduced={effectsReduced}
        />
      </group>

      {/* ALA SUL — OBSERVATÓRIO & QUIZ (x: ±6.0, z: +9.4 .. +26.2, teto 4.6) */}
      <group>
        <mesh position={[0, 0, 17.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12.2, 17.2]} />
          <meshStandardMaterial
            map={atlas.floorMap}
            roughness={0.44}
            metalness={0.38}
          />
        </mesh>
        <mesh
          position={[0, 4.6, 17.8]}
          rotation={[Math.PI / 2, 0, 0]}
          visible={!hideCeilings}
        >
          <planeGeometry args={[12.2, 17.2]} />
          <meshStandardMaterial
            map={atlas.ceilingMap}
            roughness={0.5}
            metalness={0.44}
          />
        </mesh>
        <group position={[0, 0, 26.2]}>
          <mesh position={[0, 0.65, 0]}>
            <boxGeometry args={[12.4, 1.3, 0.45]} />
            <meshStandardMaterial
              map={atlas.ribMap}
              roughness={0.42}
              metalness={0.5}
            />
          </mesh>
          <mesh position={[0, 4.15, 0]}>
            <boxGeometry args={[12.4, 0.9, 0.45]} />
            <meshStandardMaterial
              map={atlas.ribMap}
              roughness={0.42}
              metalness={0.5}
            />
          </mesh>
          <mesh position={[0, 2.5, 0]}>
            <boxGeometry args={[12.0, 2.4, 0.1]} />
            <meshBasicMaterial
              color="#73BFFF"
              transparent
              opacity={0.07}
              depthWrite={false}
            />
          </mesh>
          {([-5.8, -2.8, 2.8, 5.8] as const).map((px) => (
            <mesh key={px} position={[px, 2.5, 0]}>
              <boxGeometry args={[0.5, 2.5, 0.52]} />
              <meshStandardMaterial
                color="#121E36"
                roughness={0.36}
                metalness={0.6}
              />
            </mesh>
          ))}
        </group>
        {([-6.0, 6.0] as const).map((wx) => (
          <group key={wx} position={[wx, 0, 17.8]}>
            <mesh position={[0, 0.65, 0]}>
              <boxGeometry args={[0.45, 1.3, 17.0]} />
              <meshStandardMaterial
                map={atlas.wallMap}
                bumpMap={atlas.wallBumpMap}
                bumpScale={0.022}
                roughness={0.35}
                metalness={0.46}
              />
            </mesh>
            <mesh position={[0, 4.15, 0]}>
              <boxGeometry args={[0.45, 0.9, 17.0]} />
              <meshStandardMaterial
                map={atlas.wallMap}
                bumpMap={atlas.wallBumpMap}
                bumpScale={0.022}
                roughness={0.35}
                metalness={0.46}
              />
            </mesh>
            <mesh position={[0, 2.5, 0]}>
              <boxGeometry args={[0.1, 2.4, 16.6]} />
              <meshBasicMaterial
                color="#73BFFF"
                transparent
                opacity={0.08}
                depthWrite={false}
              />
            </mesh>
            {([-7.8, -2.6, 2.6, 7.8] as const).map((pz) => (
              <mesh key={pz} position={[0, 2.5, pz]}>
                <boxGeometry args={[0.54, 2.5, 0.46]} />
                <meshStandardMaterial
                  color="#1A2A48"
                  roughness={0.36}
                  metalness={0.58}
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* ALA LESTE — LAB CIÊNCIA & TERRA (x: +9.4 .. +27.6, z: ±6.0, teto 4.6) */}
      <group>
        <mesh position={[18.5, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[18.6, 12.2]} />
          <meshStandardMaterial
            map={atlas.floorMap}
            roughness={0.44}
            metalness={0.38}
          />
        </mesh>
        <mesh
          position={[18.5, 4.6, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          visible={!hideCeilings}
        >
          <planeGeometry args={[18.6, 12.2]} />
          <meshStandardMaterial
            map={atlas.ceilingMap}
            roughness={0.5}
            metalness={0.44}
          />
        </mesh>
        {/* Paredão panorâmico Leste emoldurando Terra & Lua */}
        <group position={[27.6, 0, 0]}>
          <mesh position={[0, 0.6, 0]}>
            <boxGeometry args={[0.45, 1.2, 12.4]} />
            <meshStandardMaterial
              map={atlas.wallMap}
              bumpMap={atlas.wallBumpMap}
              bumpScale={0.022}
              roughness={0.35}
              metalness={0.46}
            />
          </mesh>
          <mesh position={[0, 4.15, 0]}>
            <boxGeometry args={[0.45, 0.9, 12.4]} />
            <meshStandardMaterial
              map={atlas.wallMap}
              bumpMap={atlas.wallBumpMap}
              bumpScale={0.022}
              roughness={0.35}
              metalness={0.46}
            />
          </mesh>
          <mesh position={[0, 2.45, 0]}>
            <boxGeometry args={[0.1, 2.5, 12.0]} />
            <meshBasicMaterial
              color="#73BFFF"
              transparent
              opacity={0.07}
              depthWrite={false}
            />
          </mesh>
          {([-5.8, -2.8, 2.8, 5.8] as const).map((pz) => (
            <mesh key={pz} position={[0, 2.45, pz]}>
              <boxGeometry args={[0.56, 2.6, 0.48]} />
              <meshStandardMaterial
                color="#121E36"
                roughness={0.36}
                metalness={0.6}
              />
            </mesh>
          ))}
        </group>
        {([-6.0, 6.0] as const).map((wz) => (
          <group key={wz} position={[18.5, 0, wz]}>
            <mesh position={[0, 0.65, 0]}>
              <boxGeometry args={[18.4, 1.3, 0.45]} />
              <meshStandardMaterial
                map={atlas.wallMap}
                bumpMap={atlas.wallBumpMap}
                bumpScale={0.022}
                roughness={0.35}
                metalness={0.46}
              />
            </mesh>
            <mesh position={[0, 4.15, 0]}>
              <boxGeometry args={[18.4, 0.9, 0.45]} />
              <meshStandardMaterial
                map={atlas.wallMap}
                bumpMap={atlas.wallBumpMap}
                bumpScale={0.022}
                roughness={0.35}
                metalness={0.46}
              />
            </mesh>
            <mesh position={[0, 2.5, 0]}>
              <boxGeometry args={[18.0, 2.4, 0.1]} />
              <meshBasicMaterial
                color="#73BFFF"
                transparent
                opacity={0.08}
                depthWrite={false}
              />
            </mesh>
            {([-8.5, -2.8, 2.8, 8.5] as const).map((px) => (
              <mesh key={px} position={[px, 2.5, 0]}>
                <boxGeometry args={[0.46, 2.5, 0.54]} />
                <meshStandardMaterial
                  color="#1A2A48"
                  roughness={0.36}
                  metalness={0.58}
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* ALA OESTE — HANGAR NASA 3D ABOBADADO (x: -9.4 .. -28.0, z: ±6.4, teto 5.6!) */}
      <group>
        <mesh position={[-18.7, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[19.0, 13.0]} />
          <meshStandardMaterial
            map={atlas.floorMap}
            bumpMap={atlas.floorBumpMap}
            bumpScale={0.018}
            roughness={0.32}
            metalness={0.46}
          />
        </mesh>
        <mesh
          position={[-18.7, 5.6, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          visible={!hideCeilings}
        >
          <planeGeometry args={[19.0, 13.0]} />
          <meshStandardMaterial
            map={atlas.ceilingMap}
            roughness={0.5}
            metalness={0.46}
          />
        </mesh>
        {/* Parede panorâmica Oeste do Hangar com pé-direito de 5,6m */}
        <group position={[-28.0, 0, 0]}>
          <mesh position={[0, 0.65, 0]}>
            <boxGeometry args={[0.45, 1.3, 13.2]} />
            <meshStandardMaterial
              map={atlas.wallMap}
              roughness={0.42}
              metalness={0.5}
            />
          </mesh>
          <mesh position={[0, 5.05, 0]}>
            <boxGeometry args={[0.45, 1.1, 13.2]} />
            <meshStandardMaterial
              map={atlas.wallMap}
              roughness={0.42}
              metalness={0.5}
            />
          </mesh>
          <mesh position={[0, 2.9, 0]}>
            <boxGeometry args={[0.1, 3.2, 12.8]} />
            <meshBasicMaterial
              color="#73BFFF"
              transparent
              opacity={0.07}
              depthWrite={false}
            />
          </mesh>
          {([-6.2, -3.1, 3.1, 6.2] as const).map((pz) => (
            <mesh key={pz} position={[0, 2.9, pz]}>
              <boxGeometry args={[0.58, 3.3, 0.5]} />
              <meshStandardMaterial
                color="#121E36"
                roughness={0.34}
                metalness={0.62}
              />
            </mesh>
          ))}
        </group>
        {([-6.4, 6.4] as const).map((wz) => (
          <group key={wz} position={[-18.7, 0, wz]}>
            <mesh position={[0, 0.65, 0]}>
              <boxGeometry args={[18.8, 1.3, 0.45]} />
              <meshStandardMaterial
                map={atlas.wallMap}
                roughness={0.44}
                metalness={0.44}
              />
            </mesh>
            <mesh position={[0, 5.05, 0]}>
              <boxGeometry args={[18.8, 1.1, 0.45]} />
              <meshStandardMaterial
                map={atlas.wallMap}
                roughness={0.44}
                metalness={0.44}
              />
            </mesh>
            <mesh position={[0, 2.9, 0]}>
              <boxGeometry args={[18.4, 3.2, 0.1]} />
              <meshBasicMaterial
                color="#73BFFF"
                transparent
                opacity={0.08}
                depthWrite={false}
              />
            </mesh>
            {([-8.8, -3.0, 3.0, 8.8] as const).map((px) => (
              <mesh key={px} position={[px, 2.9, 0]}>
                <boxGeometry args={[0.5, 3.3, 0.58]} />
                <meshStandardMaterial
                  color="#1A2A48"
                  roughness={0.34}
                  metalness={0.6}
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* 4 ANTEPARAS ESTANQUES COM COMPORTAS DESLIZANTES SEM FRESTAS (±9.4) */}
      {WING_DOORS.map((door) => {
        const rotY = door.axis === "x" ? Math.PI / 2 : 0;
        const wingHeight = door.wing === "oeste" ? 5.6 : 4.6;
        const cheekWidth =
          door.wing === "norte" ? 3.2 : door.wing === "oeste" ? 4.4 : 4.0;
        const cheekOffset = 2.4 + cheekWidth / 2;
        const lintelHeight = Math.max(0.7, wingHeight - 3.85);
        return (
          <group
            key={door.id}
            position={[door.pos[0], 0, door.pos[1]]}
            rotation={[0, rotY, 0]}
          >
            {/* Bochechas laterais SÓLIDAS selando 100% a largura da ala até a comporta */}
            {([-1, 1] as const).map((side) => (
              <mesh
                key={side}
                position={[side * cheekOffset, wingHeight / 2, 0]}
              >
                <boxGeometry args={[cheekWidth, wingHeight, 0.42]} />
                <meshStandardMaterial
                  map={atlas.wallMap}
                  bumpMap={atlas.wallBumpMap}
                  bumpScale={0.022}
                  roughness={0.35}
                  metalness={0.48}
                />
              </mesh>
            ))}
            {/* Verga estanque fechando do vão da porta até o teto */}
            <mesh position={[0, 3.85 + lintelHeight / 2, 0]}>
              <boxGeometry args={[5.2, lintelHeight, 0.44]} />
              <meshStandardMaterial
                color="#0F182B"
                roughness={0.38}
                metalness={0.58}
              />
            </mesh>
            {/* Moldura chanfrada da comporta */}
            <mesh position={[-2.36, 1.95, 0]}>
              <boxGeometry args={[0.32, 3.9, 0.5]} />
              <meshStandardMaterial
                color="#1E2F4F"
                roughness={0.34}
                metalness={0.62}
              />
            </mesh>
            <mesh position={[2.36, 1.95, 0]}>
              <boxGeometry args={[0.32, 3.9, 0.5]} />
              <meshStandardMaterial
                color="#1E2F4F"
                roughness={0.34}
                metalness={0.62}
              />
            </mesh>
            <mesh position={[0, 3.82, 0]}>
              <boxGeometry args={[5.04, 0.28, 0.5]} />
              <meshStandardMaterial
                color="#1E2F4F"
                roughness={0.34}
                metalness={0.62}
              />
            </mesh>
            {/* Faixas luminosas de status na moldura */}
            {([-2.36, 2.36] as const).map((bx) => (
              <mesh key={bx} position={[bx, 2.2, 0.265]}>
                <boxGeometry args={[0.04, 1.6, 0.02]} />
                <meshBasicMaterial color={door.accentHex} />
              </mesh>
            ))}

            {/* Duas folhas deslizantes PBR (retraem para dentro das bochechas laterais!) */}
            <mesh
              ref={(el) => {
                doorLeftRefs.current[door.id] = el;
              }}
              position={[-1.1, 1.85, 0]}
            >
              <boxGeometry args={[2.18, 3.65, 0.16]} />
              <meshStandardMaterial
                map={atlas.doorMap}
                roughness={0.34}
                metalness={0.56}
              />
            </mesh>
            <mesh
              ref={(el) => {
                doorRightRefs.current[door.id] = el;
              }}
              position={[1.1, 1.85, 0]}
            >
              <boxGeometry args={[2.18, 3.65, 0.16]} />
              <meshStandardMaterial
                map={atlas.doorMap}
                roughness={0.34}
                metalness={0.56}
              />
            </mesh>

            {/* Placa limpa dupla face acima da comporta */}
            <mesh position={[0, 4.28, 0.28]}>
              <planeGeometry args={[2.76, 0.64]} />
              <meshBasicMaterial map={plaques[door.id]} />
            </mesh>
            <mesh position={[0, 4.28, -0.28]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[2.76, 0.64]} />
              <meshBasicMaterial map={plaques[door.id]} />
            </mesh>
          </group>
        );
      })}

      {/* 4 PÔSTERES CIENTÍFICOS NAS PAREDES DAS ALAS MK-II */}
      {(
        [
          { theme: "cupula", pos: [-4.9, 2.35, -13.2], rotY: Math.PI / 2 },
          { theme: "mars", pos: [27.2, 2.35, -4.4], rotY: -Math.PI / 2 },
          { theme: "jwst", pos: [-27.6, 2.55, -4.6], rotY: Math.PI / 2 },
          { theme: "voyager", pos: [-4.4, 2.35, 25.8], rotY: Math.PI },
        ] as const
      ).map((p) => (
        <mesh key={p.theme} position={p.pos} rotation={[0, p.rotY, 0]}>
          <planeGeometry args={[1.3, 1.72]} />
          <meshBasicMaterial map={posters[p.theme]} />
        </mesh>
      ))}

      {/* EXTERIOR ESPACIAL COERENTE: GLSL + SOL ALINHADO + TERRA/LUA + SATURNO + ESTRELAS SUAVES */}
      <DeepSpaceExteriorVista
        planetTextures={planetTextures}
        toonGradient={atlas.toonGradient}
        starSpriteMap={atlas.starSpriteMap}
        effectsReduced={effectsReduced}
        playerRef={playerRef}
        liteMode={liteMode}
      />

      {/* MOBILIÁRIO ESPACIAL ACOLHEDOR + ARQUITETURA DENSA POR ALA (M2) */}
      <InteriorSpaceFurniture toonGradient={atlas.toonGradient} />
      <ShipWingArchitectureScene
        atlas={atlas}
        liteMode={liteMode}
        hideCeilings={hideCeilings}
      />

      {/* TODAS AS 10 ESTAÇÕES INTERATIVAS (GLBs montados apenas na ala atual para 60 FPS!) */}
      {OBSERVATORY_STATIONS.map((station) => (
        <StationShowcase
          key={station.id}
          station={station}
          isNearby={
            nearby?.kind === "station" && nearby.station.id === station.id
          }
          loadGlb={station.wing === "central" || station.wing === activeWing}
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

      {/* EASTER EGG SECRETO: VISITANTE ALIENÍGENA ZORG + MINI DISCO VOADOR! */}
      {alienActive && (
        <FriendlyAlienVisitor3D
          toonGradient={atlas.toonGradient}
          effectsReduced={effectsReduced}
          onInteract={onInteractAlien}
        />
      )}

      {/* PROPS DE EASTER EGGS M7 (PATINHO ZERO-G, ALARME 1202, PÁLIDO PONTO AZUL) */}
      <PlazaEasterEggProps3D
        toonGradient={atlas.toonGradient}
        effectsReduced={effectsReduced}
        onDiscoverEasterEgg={onDiscoverEasterEgg}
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

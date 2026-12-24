"use client";

import { useGLTF, useTexture } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import * as THREE from "three";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import type {
  ExpeditionDefinition,
  ExpeditionLeg,
} from "@/lib/expeditions/engine";
import { getClientSolarDeviceProfile } from "@/lib/solar/device";

export interface ExpeditionFlightSceneProps {
  expedition: ExpeditionDefinition;
  leg: ExpeditionLeg;
  legIdx: number;
  legProgress: number;
  isPlaying: boolean;
  speedMultiplier: number;
  cameraMode: "cockpit" | "chase";
  solarShieldActive: boolean;
  reducedMotion: boolean;
  onWebglError?: () => void;
}

class SceneErrorBoundary extends Component<
  { fallback: ReactNode; onError?: () => void; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function deterministicRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function StarfieldDrift({
  count,
  isPlaying,
  speedMultiplier,
  reducedMotion,
}: {
  count: number;
  isPlaying: boolean;
  speedMultiplier: number;
  reducedMotion: boolean;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const safeCount = Math.max(120, Math.min(900, count));
    const arr = new Float32Array(safeCount * 3);
    for (let i = 0; i < safeCount; i++) {
      const r = 10 + deterministicRand(i + 1) * 38;
      const theta = deterministicRand(i + 1001) * Math.PI * 2;
      arr[i * 3] = Math.cos(theta) * r;
      arr[i * 3 + 1] = (deterministicRand(i + 2001) - 0.5) * 28;
      arr[i * 3 + 2] = -deterministicRand(i + 3001) * 90 + 18;
    }
    return arr;
  }, [count]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [positions]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((_, rawDelta) => {
    if (!pointsRef.current || reducedMotion) return;
    const dt = Math.min(rawDelta, 0.05);
    const speed = isPlaying ? 8 + speedMultiplier * 9 : 0.45;
    const attr = geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      arr[i + 2] += dt * speed;
      if (arr[i + 2] > 18) {
        arr[i + 2] = -72;
      }
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        color={COSMOS_COLORS.cream}
        size={0.14}
        transparent
        opacity={0.85}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function ProceduralCraftFallback() {
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.24, 0.34, 1.1, 16]} />
        <meshStandardMaterial
          color={COSMOS_COLORS.cream}
          metalness={0.35}
          roughness={0.4}
        />
      </mesh>
      <mesh position={[0, 0, -0.72]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.24, 0.42, 16]} />
        <meshStandardMaterial
          color={COSMOS_COLORS.coldData}
          metalness={0.4}
          roughness={0.35}
        />
      </mesh>
    </group>
  );
}

function NasaSpacecraftModel({ modelPath }: { modelPath: string }) {
  const gltf = useGLTF(modelPath);

  const normalized = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = 1.45 / maxDim;
    clone.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    clone.scale.setScalar(scale);
    return clone;
  }, [gltf.scene]);

  return <primitive object={normalized} />;
}

function SpacecraftRig({
  modelPath,
  cameraMode,
  isPlaying,
  speedMultiplier,
  solarShieldActive,
  reducedMotion,
}: {
  modelPath: string;
  cameraMode: "cockpit" | "chase";
  isPlaying: boolean;
  speedMultiplier: number;
  solarShieldActive: boolean;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const plumeRef = useRef<THREE.Mesh>(null);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (groupRef.current && !reducedMotion) {
      const t = state.clock.elapsedTime;
      const sway = isPlaying ? 0.09 : 0.03;
      groupRef.current.position.y =
        (cameraMode === "chase" ? -0.35 : -2.6) + Math.sin(t * 1.1) * sway;
      groupRef.current.rotation.z = Math.sin(t * 0.7) * 0.04;
      groupRef.current.rotation.x = Math.cos(t * 0.5) * 0.03;
    }
    if (plumeRef.current) {
      const targetLen = isPlaying ? 0.55 + speedMultiplier * 0.28 : 0.22;
      const flicker = reducedMotion
        ? 1
        : 0.88 + Math.sin(state.clock.elapsedTime * 28) * 0.12;
      plumeRef.current.scale.y +=
        (targetLen * flicker - plumeRef.current.scale.y) * Math.min(1, dt * 8);
    }
  });

  if (cameraMode === "cockpit") {
    return (
      <group>
        {/* Estrutura leve do canopy da cabine */}
        <mesh position={[-3.3, 0, -2.5]} rotation={[0, 0, -0.18]}>
          <boxGeometry args={[0.16, 4.4, 0.16]} />
          <meshStandardMaterial
            color={COSMOS_COLORS.surface}
            metalness={0.55}
            roughness={0.45}
          />
        </mesh>
        <mesh position={[3.3, 0, -2.5]} rotation={[0, 0, 0.18]}>
          <boxGeometry args={[0.16, 4.4, 0.16]} />
          <meshStandardMaterial
            color={COSMOS_COLORS.surface}
            metalness={0.55}
            roughness={0.45}
          />
        </mesh>
        <mesh position={[0, 1.95, -2.55]}>
          <boxGeometry args={[6.9, 0.14, 0.18]} />
          <meshStandardMaterial
            color={COSMOS_COLORS.surface}
            metalness={0.55}
            roughness={0.45}
          />
        </mesh>
        {/* Painel inferior discreto */}
        <mesh position={[0, -1.75, -2.4]} rotation={[0.42, 0, 0]}>
          <boxGeometry args={[7.2, 0.65, 0.3]} />
          <meshStandardMaterial
            color={COSMOS_COLORS.ink}
            metalness={0.4}
            roughness={0.65}
          />
        </mesh>
        {/* Arco luminoso sutil de horizonte/instrumento */}
        <mesh position={[0, -1.38, -2.35]}>
          <boxGeometry args={[2.6, 0.03, 0.03]} />
          <meshBasicMaterial
            color={
              solarShieldActive ? COSMOS_COLORS.sunGold : COSMOS_COLORS.coldData
            }
          />
        </mesh>
        {solarShieldActive && (
          <mesh position={[0, 0, -4.4]}>
            <ringGeometry args={[2.55, 2.68, 48]} />
            <meshBasicMaterial
              color={COSMOS_COLORS.sunGold}
              transparent
              opacity={0.35}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
      </group>
    );
  }

  return (
    <group ref={groupRef} position={[0, -0.35, 0.8]}>
      <SceneErrorBoundary fallback={<ProceduralCraftFallback />}>
        <Suspense fallback={<ProceduralCraftFallback />}>
          <NasaSpacecraftModel modelPath={modelPath} />
        </Suspense>
      </SceneErrorBoundary>

      {/* Pluma do propulsor */}
      <mesh
        ref={plumeRef}
        position={[0, -0.05, 1.1]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <coneGeometry args={[0.14, 0.9, 12]} />
        <meshBasicMaterial
          color={
            solarShieldActive ? COSMOS_COLORS.sunGold : COSMOS_COLORS.coldData
          }
          transparent
          opacity={isPlaying ? 0.82 : 0.3}
        />
      </mesh>

      {solarShieldActive && (
        <mesh position={[0, 0, -1.1]}>
          <sphereGeometry
            args={[1.25, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.48]}
          />
          <meshBasicMaterial
            color={COSMOS_COLORS.sunGold}
            transparent
            opacity={0.18}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}

function setSrgb(tex: THREE.Texture | THREE.Texture[]) {
  if (Array.isArray(tex)) {
    for (const item of tex) item.colorSpace = THREE.SRGBColorSpace;
  } else {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
}

function EarthriseBackdrop({
  legIdx,
  legProgress,
  reducedMotion,
}: {
  legIdx: number;
  legProgress: number;
  reducedMotion: boolean;
}) {
  const [earthMap, cloudMap, moonMap] = useTexture(
    [
      "/textures/earth.jpg",
      "/textures/earth_clouds.jpg",
      "/textures/mercury.jpg",
    ],
    setSrgb
  );
  const earthRef = useRef<THREE.Mesh>(null);
  const cloudRef = useRef<THREE.Mesh>(null);

  useFrame((_, rawDelta) => {
    if (reducedMotion) return;
    const dt = Math.min(rawDelta, 0.05);
    if (earthRef.current) earthRef.current.rotation.y += dt * 0.08;
    if (cloudRef.current) cloudRef.current.rotation.y += dt * 0.11;
  });

  const t = Math.min(1, (legIdx + legProgress) / 3);
  const earthY = -0.3 + t * 2.2;
  const earthZ = -18 + t * 3;
  const moonY = -9.6 + t * 1.4;

  return (
    <group>
      <group position={[2.4, earthY, earthZ]}>
        <mesh ref={earthRef}>
          <sphereGeometry args={[2.1, 32, 32]} />
          <meshStandardMaterial map={earthMap} roughness={0.75} />
        </mesh>
        <mesh ref={cloudRef}>
          <sphereGeometry args={[2.14, 24, 24]} />
          <meshStandardMaterial
            map={cloudMap}
            transparent
            opacity={0.32}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[2.26, 24, 24]} />
          <meshBasicMaterial
            color={COSMOS_COLORS.coldData}
            transparent
            opacity={0.14}
            side={THREE.BackSide}
          />
        </mesh>
      </group>
      {/* Horizonte lunar abaixo */}
      <mesh position={[-1.5, moonY, -13]}>
        <sphereGeometry args={[7.4, 32, 24]} />
        <meshStandardMaterial map={moonMap} roughness={0.95} />
      </mesh>
    </group>
  );
}

function MarsBackdrop({
  legIdx,
  legProgress,
  reducedMotion,
}: {
  legIdx: number;
  legProgress: number;
  reducedMotion: boolean;
}) {
  const marsMap = useTexture("/textures/mars.jpg", setSrgb);
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((_, rawDelta) => {
    if (reducedMotion || !meshRef.current) return;
    meshRef.current.rotation.y += Math.min(rawDelta, 0.05) * 0.07;
  });

  const t = Math.min(1, (legIdx + legProgress) / 3);
  const scale = 0.72 + t * 0.78;

  return (
    <group position={[1.8, 0.25, -20 + t * 7]} scale={scale}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[3.2, 36, 36]} />
        <meshStandardMaterial map={marsMap} roughness={0.88} />
      </mesh>
      <mesh>
        <sphereGeometry args={[3.38, 24, 24]} />
        <meshBasicMaterial
          color={COSMOS_COLORS.ignition}
          transparent
          opacity={0.16}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}

function EuropaBackdrop({
  legIdx,
  legProgress,
  reducedMotion,
}: {
  legIdx: number;
  legProgress: number;
  reducedMotion: boolean;
}) {
  const [jupiterMap, moonMap] = useTexture(
    ["/textures/jupiter.jpg", "/textures/mercury.jpg"],
    setSrgb
  );
  const jupRef = useRef<THREE.Mesh>(null);
  const eurRef = useRef<THREE.Mesh>(null);

  useFrame((_, rawDelta) => {
    if (reducedMotion) return;
    const dt = Math.min(rawDelta, 0.05);
    if (jupRef.current) jupRef.current.rotation.y += dt * 0.06;
    if (eurRef.current) eurRef.current.rotation.y += dt * 0.09;
  });

  const t = Math.min(1, (legIdx + legProgress) / 3);

  return (
    <group>
      <mesh ref={jupRef} position={[-6.8, 0.6, -26 + t * 5]}>
        <sphereGeometry args={[6.4, 36, 36]} />
        <meshStandardMaterial map={jupiterMap} roughness={0.82} />
      </mesh>
      <mesh ref={eurRef} position={[3.2, -0.35, -16 + t * 6.5]}>
        <sphereGeometry args={[1.55, 28, 28]} />
        <meshStandardMaterial
          map={moonMap}
          color={COSMOS_COLORS.cream}
          roughness={0.5}
        />
      </mesh>
    </group>
  );
}

function SaturnBackdrop({
  legIdx,
  legProgress,
  reducedMotion,
}: {
  legIdx: number;
  legProgress: number;
  reducedMotion: boolean;
}) {
  const [saturnMap, ringMap] = useTexture(
    ["/textures/saturn.jpg", "/textures/saturn_ring_alpha.png"],
    setSrgb
  );
  const saturnRef = useRef<THREE.Group>(null);

  useFrame((_, rawDelta) => {
    if (reducedMotion || !saturnRef.current) return;
    saturnRef.current.rotation.y += Math.min(rawDelta, 0.05) * 0.04;
  });

  const t = Math.min(1, (legIdx + legProgress) / 3);

  return (
    <group
      ref={saturnRef}
      position={[0.8, 0.35, -24 + t * 8.5]}
      rotation={[0.32, 0.25, -0.26]}
    >
      <mesh>
        <sphereGeometry args={[2.9, 36, 36]} />
        <meshStandardMaterial map={saturnMap} roughness={0.78} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.7, 6.7, 64]} />
        <meshBasicMaterial
          map={ringMap}
          transparent
          opacity={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function PaleBlueDotBackdrop({
  legIdx,
  legProgress,
}: {
  legIdx: number;
  legProgress: number;
}) {
  const t = Math.min(1, (legIdx + legProgress) / 3);
  const dotScale = Math.max(0.28, 0.9 - t * 0.58);

  return (
    <group>
      {/* Feixe diagonal solar da fotografia histórica da Voyager 1 */}
      <mesh position={[1.4, 0, -18]} rotation={[0, 0, -0.34]}>
        <planeGeometry args={[2.8, 22]} />
        <meshBasicMaterial
          color={COSMOS_COLORS.sunGold}
          transparent
          opacity={0.07}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <group position={[1.2, 0.25, -17.5]} scale={dotScale}>
        <mesh>
          <sphereGeometry args={[0.16, 16, 16]} />
          <meshBasicMaterial color={COSMOS_COLORS.coldData} />
        </mesh>
        <mesh>
          <ringGeometry args={[0.55, 0.62, 32]} />
          <meshBasicMaterial
            color={COSMOS_COLORS.coldData}
            transparent
            opacity={0.65}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
}

function CameraRig({
  cameraMode,
  isPlaying,
  reducedMotion,
}: {
  cameraMode: "cockpit" | "chase";
  isPlaying: boolean;
  reducedMotion: boolean;
}) {
  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const sway = reducedMotion ? 0 : isPlaying ? 0.22 : 0.07;

    const targetX =
      cameraMode === "cockpit"
        ? Math.sin(t * 0.45) * sway
        : Math.sin(t * 0.38) * (0.65 + sway);
    const targetY =
      cameraMode === "cockpit"
        ? Math.cos(t * 0.35) * sway * 0.6
        : 0.75 + Math.cos(t * 0.3) * sway * 0.7;
    const targetZ = cameraMode === "cockpit" ? 0.2 : 5.4;

    const cam = state.camera;
    cam.position.x += (targetX - cam.position.x) * Math.min(1, dt * 3);
    cam.position.y += (targetY - cam.position.y) * Math.min(1, dt * 3);
    cam.position.z += (targetZ - cam.position.z) * Math.min(1, dt * 3);
    cam.lookAt(0, 0, -14);
  });

  return null;
}

export function ExpeditionFlightScene(props: ExpeditionFlightSceneProps) {
  const [tabHidden, setTabHidden] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const profile = useMemo(() => getClientSolarDeviceProfile(), []);

  useEffect(() => {
    const handleVisibility = () => {
      setTabHidden(document.visibilityState === "hidden");
    };
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  if (contextLost || !profile.webglSupported) {
    return null;
  }

  return (
    <div
      className="relative h-[260px] w-full overflow-hidden rounded-xl border-2 border-cosmos-ink bg-cosmos-ink sm:h-[340px]"
      role="img"
      aria-label={`Cabine 3D: ${props.expedition.titlePt} — ${props.leg.titlePt}. ${props.leg.cinematicMomentPt}`}
    >
      <SceneErrorBoundary fallback={null} onError={props.onWebglError}>
        <Canvas
          dpr={profile.dpr}
          camera={{ position: [0, 0, 0.2], fov: 50, near: 0.1, far: 140 }}
          gl={{
            antialias: profile.antialias,
            powerPreference: "high-performance",
          }}
          frameloop={tabHidden ? "never" : "always"}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener("webglcontextlost", (event) => {
              event.preventDefault();
              setContextLost(true);
              props.onWebglError?.();
            });
          }}
        >
          <color attach="background" args={[COSMOS_COLORS.ink]} />
          <ambientLight intensity={0.7} />
          <directionalLight
            position={[10, 6, 8]}
            intensity={2.1}
            color={COSMOS_COLORS.cream}
          />
          <pointLight
            position={[-6, -4, 4]}
            intensity={0.75}
            color={COSMOS_COLORS.coldData}
          />

          <CameraRig
            cameraMode={props.cameraMode}
            isPlaying={props.isPlaying}
            reducedMotion={props.reducedMotion}
          />

          <StarfieldDrift
            count={profile.starCount || 600}
            isPlaying={props.isPlaying}
            speedMultiplier={props.speedMultiplier}
            reducedMotion={props.reducedMotion}
          />

          <Suspense fallback={null}>
            {props.leg.sceneTheme === "earthrise" && (
              <EarthriseBackdrop
                legIdx={props.legIdx}
                legProgress={props.legProgress}
                reducedMotion={props.reducedMotion}
              />
            )}
            {props.leg.sceneTheme === "mars" && (
              <MarsBackdrop
                legIdx={props.legIdx}
                legProgress={props.legProgress}
                reducedMotion={props.reducedMotion}
              />
            )}
            {props.leg.sceneTheme === "europa" && (
              <EuropaBackdrop
                legIdx={props.legIdx}
                legProgress={props.legProgress}
                reducedMotion={props.reducedMotion}
              />
            )}
            {props.leg.sceneTheme === "saturn" && (
              <SaturnBackdrop
                legIdx={props.legIdx}
                legProgress={props.legProgress}
                reducedMotion={props.reducedMotion}
              />
            )}
            {props.leg.sceneTheme === "pale-blue-dot" && (
              <PaleBlueDotBackdrop
                legIdx={props.legIdx}
                legProgress={props.legProgress}
              />
            )}
          </Suspense>

          <SpacecraftRig
            modelPath={props.expedition.spacecraftModelPath}
            cameraMode={props.cameraMode}
            isPlaying={props.isPlaying}
            speedMultiplier={props.speedMultiplier}
            solarShieldActive={props.solarShieldActive}
            reducedMotion={props.reducedMotion}
          />
        </Canvas>
      </SceneErrorBoundary>

      {/* HUD leve sobre a janela 3D */}
      <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase">
        <span className="rounded-md border border-cosmos-ink bg-cosmos-bg/80 px-2 py-1 text-cosmos-cold backdrop-blur-sm">
          {props.cameraMode === "cockpit"
            ? "Cabine 1ª pessoa"
            : "Câmera 3ª pessoa"}{" "}
          · {props.expedition.spacecraftLabelPt}
        </span>
        {props.solarShieldActive && (
          <span className="rounded-md border border-cosmos-ink bg-cosmos-gold/90 px-2 py-1 text-cosmos-ink">
            Escudo solar ativo
          </span>
        )}
      </div>
    </div>
  );
}

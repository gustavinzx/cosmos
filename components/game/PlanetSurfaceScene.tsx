"use client";

import { Environment, Lightformer, Stars } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RealNasaModel } from "@/components/game/RealNasaModelScene";
import type { CosmicDestinationSpec } from "@/lib/game/universe-destinations";
import { getWorldProfileById } from "@/lib/worlds";

export const SURFACE_SAMPLE_POSITIONS: ReadonlyArray<
  readonly [number, number, number]
> = [
  [-5.2, 0.85, 3.2],
  [4.6, 0.85, 5.4],
  [-2.0, 0.85, -8.2],
];

interface PlanetSurfaceSceneProps {
  visible: boolean;
  destination: CosmicDestinationSpec | null;
  toonGradient: THREE.DataTexture;
  liteMode: boolean;
  effectsReduced: boolean;
  collectedSurfaceSamples: ReadonlySet<number>;
  onCollectSurfaceSample: (index: number) => void;
  onInspectPlanet: () => void;
  onTakeOff: () => void;
}

function SurfaceSampleCrystal({
  position,
  index,
  accentHex,
  effectsReduced,
  onCollect,
}: {
  position: readonly [number, number, number];
  index: number;
  accentHex: string;
  effectsReduced: boolean;
  onCollect: (idx: number) => void;
}) {
  const crystalRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (effectsReduced) return;
    const t = state.clock.elapsedTime;
    if (crystalRef.current) {
      crystalRef.current.rotation.y += Math.min(delta, 0.05) * 2.1;
      crystalRef.current.position.y =
        position[1] + Math.sin(t * 2.8 + index * 1.7) * 0.16;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= Math.min(delta, 0.05) * 1.4;
    }
  });

  return (
    <group
      position={[position[0], 0, position[2]]}
      onClick={(e) => {
        e.stopPropagation();
        onCollect(index);
      }}
    >
      {/* Anel luminoso no solo */}
      <mesh
        ref={ringRef}
        position={[0, 0.08, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.68, 0.94, 24]} />
        <meshBasicMaterial color="#4ADE80" side={THREE.DoubleSide} />
      </mesh>
      {/* Feixe vertical guia para achar a amostra fácil */}
      <mesh position={[0, 2.2, 0]}>
        <cylinderGeometry args={[0.04, 0.14, 4.2, 10, 1, true]} />
        <meshBasicMaterial
          color="#4ADE80"
          transparent
          opacity={0.28}
          depthWrite={false}
        />
      </mesh>
      {/* Cristal científico coletável */}
      <group ref={crystalRef} position={[0, position[1], 0]}>
        <mesh>
          <octahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial
            color="#4ADE80"
            emissive="#22C55E"
            emissiveIntensity={0.75}
            roughness={0.2}
            metalness={0.25}
          />
        </mesh>
        <mesh rotation={[Math.PI / 4, 0, Math.PI / 4]} scale={0.7}>
          <octahedronGeometry args={[0.42, 0]} />
          <meshBasicMaterial color={accentHex} wireframe />
        </mesh>
      </group>
    </group>
  );
}

function hash2d(x: number, y: number): number {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

/**
 * Cria textura PBR procedural de alta resolução (512x512) para o solo planetário
 * com estratos rochosos, micro-crateras, poeira e detalhes de bioma.
 */
function createPlanetaryGroundTexture(
  groundHex: string,
  craterHex: string,
  rockHex: string,
  seedNum: number
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = groundHex;
  ctx.fillRect(0, 0, size, size);

  // Helper que desenha de forma 100% contínua (seamless wrapping em 9 quadrantes, ZERO costura!)
  const drawWrapped = (fn: (ox: number, oy: number) => void) => {
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        fn(ox, oy);
      }
    }
  };

  // Manchas suaves de relevo / poeira mineral (seamless)
  for (let i = 0; i < 48; i++) {
    const x = hash2d(i + seedNum, 1.3) * size;
    const y = hash2d(i + seedNum, 4.7) * size;
    const r = 28 + hash2d(i + seedNum, 9.1) * 72;
    ctx.globalAlpha = 0.2;
    drawWrapped((ox, oy) => {
      const cx = x + ox;
      const cy = y + oy;
      if (cx + r < 0 || cx - r > size || cy + r < 0 || cy - r > size) return;
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
      grad.addColorStop(0, i % 2 === 0 ? rockHex : craterHex);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Micro-crateras de impacto com borda iluminada (seamless)
  for (let i = 0; i < 36; i++) {
    const x = hash2d(i * 2 + seedNum, 2.1) * size;
    const y = hash2d(i * 2 + seedNum, 6.4) * size;
    const r = 6 + hash2d(i * 2 + seedNum, 8.9) * 24;
    drawWrapped((ox, oy) => {
      const cx = x + ox;
      const cy = y + oy;
      if (
        cx + r + 4 < 0 ||
        cx - r - 4 > size ||
        cy + r + 4 < 0 ||
        cy - r - 4 > size
      )
        return;
      ctx.globalAlpha = 0.34;
      ctx.fillStyle = craterHex;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.26;
      ctx.strokeStyle = rockHex;
      ctx.lineWidth = Math.max(1.5, r * 0.14);
      ctx.beginPath();
      ctx.arc(cx - r * 0.08, cy - r * 0.08, r * 1.02, 0, Math.PI * 2);
      ctx.stroke();
    });
  }

  // Granulação rochosa fina
  for (let i = 0; i < 600; i++) {
    const x = hash2d(i * 3 + seedNum, 3.3) * size;
    const y = hash2d(i * 3 + seedNum, 7.7) * size;
    const s = 1 + hash2d(i, 5.2) * 3.5;
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = i % 3 === 0 ? "#FFFDF5" : craterHex;
    ctx.fillRect(x, y, s, s);
  }

  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Cria geometria 3D de terreno planetário esculpido (colinas periféricas, crateras
 * suaves e platô central nivelado em y = 0 para caminhada e pouso precisos).
 */
function createSculptedTerrainGeometry(radius: number, seed: number) {
  const geom = new THREE.CircleGeometry(radius, 64);
  // Subdivide via Ring-style radial displacement using PlaneGeometry mapped to disc
  geom.dispose();

  const segs = 56;
  const plane = new THREE.PlaneGeometry(radius * 2, radius * 2, segs, segs);
  plane.rotateX(-Math.PI / 2);

  const pos = plane.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let z = pos.getZ(i);
    const dist = Math.hypot(x, z);
    if (dist > radius) {
      x *= radius / dist;
      z *= radius / dist;
      pos.setX(i, x);
      pos.setZ(i, z);
    }

    // Platô central plano (r < 9.5) para o astronauta, foguete e rover ficarem perfeitamente apoiados
    const edgeFactor = THREE.MathUtils.smoothstep(dist, 8.8, radius * 0.96);
    const ridge =
      (Math.sin(x * 0.34 + seed) * Math.cos(z * 0.31 - seed) * 0.95 +
        Math.sin((x + z) * 0.22 + seed * 2) * 0.65 +
        0.55) *
      edgeFactor;
    // Borda cai levemente na extremidade extrema formando um horizonte curvo natural
    const rimFalloff =
      THREE.MathUtils.smoothstep(dist, radius * 0.88, radius) * 1.4;
    pos.setY(i, ridge - rimFalloff);
  }

  plane.computeVertexNormals();
  return plane;
}

const BENNU_BOULDERS: ReadonlyArray<{
  pos: [number, number, number];
  size: number;
  scale: [number, number, number];
  rot: [number, number, number];
}> = [
  {
    pos: [-11.8, -0.35, -6.2],
    size: 2.2,
    scale: [1.35, 0.65, 1.1],
    rot: [0.2, 0.8, 0.15],
  },
  {
    pos: [-12.6, -0.4, 3.4],
    size: 2.5,
    scale: [1.25, 0.58, 1.3],
    rot: [0.3, 1.4, 0.2],
  },
  {
    pos: [12.0, -0.35, -7.4],
    size: 2.3,
    scale: [1.4, 0.62, 1.05],
    rot: [0.15, 2.2, 0.25],
  },
  {
    pos: [12.4, -0.3, 4.6],
    size: 2.0,
    scale: [1.3, 0.6, 1.2],
    rot: [0.25, 0.4, 0.2],
  },
  {
    pos: [-4.8, -0.45, -13.0],
    size: 2.8,
    scale: [1.5, 0.64, 1.15],
    rot: [0.1, 1.9, 0.12],
  },
  {
    pos: [5.4, -0.4, -12.6],
    size: 2.2,
    scale: [1.35, 0.6, 1.2],
    rot: [0.2, 2.8, 0.18],
  },
];

const CLOUD_PUFFS: ReadonlyArray<{
  pos: [number, number, number];
  r: number;
}> = [
  { pos: [-14, -2.0, -11], r: 5.2 },
  { pos: [15, -2.2, -9], r: 5.6 },
  { pos: [-14, -1.8, 11], r: 5.0 },
  { pos: [14, -2.1, 12], r: 5.4 },
  { pos: [0, -2.5, -17], r: 6.2 },
  { pos: [0, -2.4, 17], r: 5.8 },
];

/**
 * Superfície 3D jogável com modelos oficiais NASA (.glb):
 * - Terreno 3D esculpido e texturizado com PBR + bumpMap
 * - Módulo Lunar Apollo / Saturn V pousado (clicável para decolar!)
 * - Rover Opportunity, Helicóptero Ingenuity, Viking Lander e Base Station NASA reais
 * - Rochas espaciais 3D reais baseadas no asteroide Bennu da NASA
 */
export function PlanetSurfaceScene({
  visible,
  destination,
  liteMode,
  effectsReduced,
  collectedSurfaceSamples,
  onCollectSurfaceSample,
  onInspectPlanet,
  onTakeOff,
}: PlanetSurfaceSceneProps) {
  const holoOrbRef = useRef<THREE.Mesh>(null);
  const beaconRingRef = useRef<THREE.Mesh>(null);
  const ingenuityRef = useRef<THREE.Group>(null);
  const issFlyoverRef = useRef<THREE.Group>(null);
  const rocketSteamRef = useRef<THREE.Mesh>(null);

  const seed = useMemo(() => {
    if (!destination) return 1;
    let acc = 0;
    for (let i = 0; i < destination.id.length; i++) {
      acc += destination.id.charCodeAt(i) * (i + 1);
    }
    return (acc % 97) * 0.13 + 1;
  }, [destination]);

  const groundTex = useMemo(() => {
    if (!destination) return null;
    const t = destination.surfaceTheme;
    return createPlanetaryGroundTexture(
      t.groundHex,
      t.craterHex,
      t.rockHex,
      seed
    );
  }, [destination, seed]);

  useEffect(() => () => groundTex?.dispose(), [groundTex]);

  const terrainGeom = useMemo(
    () => createSculptedTerrainGeometry(18.5, seed),
    [seed]
  );
  useEffect(() => () => terrainGeom.dispose(), [terrainGeom]);

  useFrame((state, delta) => {
    if (!visible || effectsReduced) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    if (holoOrbRef.current) {
      holoOrbRef.current.rotation.y += dt * 1.1;
      holoOrbRef.current.position.y = 2.6 + Math.sin(t * 2.3) * 0.14;
    }
    if (beaconRingRef.current) {
      beaconRingRef.current.rotation.z += dt * 0.85;
    }
    if (ingenuityRef.current) {
      ingenuityRef.current.position.y = 2.0 + Math.sin(t * 3.0) * 0.35;
      ingenuityRef.current.rotation.y += dt * 0.45;
    }
    if (issFlyoverRef.current) {
      const orbitA = t * 0.16;
      issFlyoverRef.current.position.set(
        Math.cos(orbitA) * 24,
        15 + Math.sin(orbitA * 2) * 1.4,
        -18 + Math.sin(orbitA) * 8
      );
      issFlyoverRef.current.rotation.y = -orbitA + Math.PI / 2;
    }
    if (rocketSteamRef.current) {
      const s = 1 + Math.sin(t * 4.2) * 0.12;
      rocketSteamRef.current.scale.set(s, 1, s);
    }
  });

  if (!destination) return null;

  const theme = destination.surfaceTheme;
  const worldProfile = getWorldProfileById(destination.id);
  const terrainStyle = worldProfile?.environment.terrainStyle;
  const starColor = destination.hostStarColorHex ?? "#FFB830";
  const isMars = destination.id === "marte";
  const useSaturnV = destination.id === "terra" || Boolean(theme.isGasDeck);
  const useViking =
    destination.id === "venus" ||
    destination.id === "mercurio" ||
    destination.id === "kepler-186-f";
  const showMarsRover = isMars;
  const showIngenuity = isMars && !theme.isGasDeck && !liteMode;

  return (
    <group visible={visible}>
      {/* Iluminação de estúdio PBR (desligada no modo leve para máximo FPS em celulares modestos) */}
      {!liteMode && (
        <Environment resolution={128} frames={1}>
          <Lightformer
            form="ring"
            intensity={3.0}
            color="#FFF8E7"
            scale={18}
            position={[14, 18, -12]}
            rotation={[Math.PI / 3, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.9}
            color={theme.horizonHex}
            scale={[24, 8, 1]}
            position={[0, 5, -18]}
          />
          <Lightformer
            form="rect"
            intensity={1.5}
            color="#82CFFF"
            scale={[18, 8, 1]}
            position={[-16, 8, 10]}
            rotation={[0, Math.PI / 2, 0]}
          />
        </Environment>
      )}

      <ambientLight intensity={0.48} color="#DCE6FF" />
      <hemisphereLight
        args={[theme.horizonHex, theme.craterHex, 0.72]}
        position={[0, 26, 0]}
      />
      <directionalLight
        position={[20, 28, -16]}
        intensity={1.95}
        color="#FFF5DF"
      />
      <pointLight
        position={[0, 4.8, -5.2]}
        intensity={2.4}
        distance={16}
        color={theme.accentHex}
      />

      {/* Céu estrelado */}
      <Stars
        radius={140}
        depth={50}
        count={liteMode ? 800 : 1800}
        factor={3.6}
        saturation={0.25}
        fade
        speed={0}
      />

      {/* Estrela / Sol local no céu */}
      <group position={[28, 22, -48]}>
        <mesh>
          <sphereGeometry args={[4.4, 24, 24]} />
          <meshBasicMaterial color={starColor} />
        </mesh>
        <mesh scale={1.65}>
          <sphereGeometry args={[4.4, 20, 20]} />
          <meshBasicMaterial
            color={starColor}
            transparent
            opacity={0.22}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Anéis gigantes cruzando o céu em Saturno / Urano */}
      {theme.hasRingsInSky && (
        <mesh position={[0, 7, -34]} rotation={[1.22, 0.25, 0.18]}>
          <ringGeometry args={[28, 44, 64]} />
          <meshBasicMaterial
            color={theme.rockHex}
            transparent
            opacity={0.36}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Planeta Terra: Estação Espacial Internacional (ISS) passando no céu + árvores estilizadas! */}
      {destination.id === "terra" && (
        <group>
          {!liteMode && (
            <group ref={issFlyoverRef} position={[16, 15, -20]}>
              <RealNasaModel
                url="/models/nasa-iss.glb"
                targetSize={4.2}
                alignBottom={false}
                envIntensity={1.6}
              />
            </group>
          )}
          {[
            [-9.6, 0, -3.4],
            [-11.2, 0, 1.2],
            [10.2, 0, 2.8],
            [8.4, 0, 7.6],
          ].map((tp, idx) => (
            <group key={idx} position={tp as [number, number, number]}>
              <mesh position={[0, 0.85, 0]}>
                <cylinderGeometry args={[0.18, 0.26, 1.7, 10]} />
                <meshStandardMaterial color="#7C4A2D" roughness={0.9} />
              </mesh>
              <mesh position={[0, 2.15, 0]}>
                <coneGeometry args={[1.05, 2.1, 12]} />
                <meshStandardMaterial color="#16A34A" roughness={0.78} />
              </mesh>
              <mesh position={[0, 2.95, 0]}>
                <coneGeometry args={[0.78, 1.5, 12]} />
                <meshStandardMaterial color="#22C55E" roughness={0.78} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* TRAPPIST-1 e: Planetas irmãos gigantes visíveis no céu (fato real NASA!) */}
      {destination.id === "trappist-1-e" && (
        <group>
          <mesh position={[-18, 16, -38]}>
            <sphereGeometry args={[3.2, 24, 24]} />
            <meshStandardMaterial color="#F4C26B" roughness={0.75} />
          </mesh>
          <mesh position={[-6, 21, -44]}>
            <sphereGeometry args={[1.9, 20, 20]} />
            <meshStandardMaterial color="#7DD3FC" roughness={0.7} />
          </mesh>
        </group>
      )}

      {/* Halo atmosférico no horizonte */}
      <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[17.5, 38, 48]} />
        <meshBasicMaterial
          color={theme.horizonHex}
          transparent
          opacity={0.24}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* ============================================================
          SOLO PLANETÁRIO ESCULPIDO E TEXTURIZADO (CLIQUE PARA DETALHES!)
         ============================================================ */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onInspectPlanet();
        }}
      >
        {theme.isGasDeck ? (
          /* Plataforma orbital científica suspensa sobre as nuvens dos gigantes gasosos */
          <group>
            <mesh position={[0, -0.35, 0]}>
              <cylinderGeometry args={[16.2, 14.2, 0.7, 48]} />
              <meshStandardMaterial
                color="#252850"
                metalness={0.55}
                roughness={0.35}
              />
            </mesh>
            <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[14.8, 16.0, 56]} />
              <meshBasicMaterial color={theme.accentHex} />
            </mesh>
            <mesh position={[0, -3.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[58, 48]} />
              <meshStandardMaterial
                map={groundTex}
                color={theme.groundHex}
                roughness={0.9}
              />
            </mesh>
            {CLOUD_PUFFS.map((puff, i) => (
              <mesh key={i} position={puff.pos}>
                <sphereGeometry args={[puff.r, 20, 16]} />
                <meshStandardMaterial
                  color={i % 2 === 0 ? theme.rockHex : theme.groundHex}
                  roughness={0.92}
                />
              </mesh>
            ))}
          </group>
        ) : (
          /* Terreno planetário 3D esculpido com relevo, textura PBR + bumpMap + rochas NASA Bennu */
          <group>
            <mesh geometry={terrainGeom} receiveShadow>
              <meshStandardMaterial
                map={groundTex}
                bumpMap={groundTex}
                bumpScale={0.24}
                roughness={0.86}
                metalness={0.06}
              />
            </mesh>

            {/* Rochas espaciais 3D reais baseadas na malha escaneada NASA Bennu */}
            {BENNU_BOULDERS.map((b, idx) => (
              <group
                key={idx}
                position={b.pos}
                rotation={b.rot}
                scale={b.scale}
              >
                <RealNasaModel
                  url="/models/nasa-bennu.glb"
                  targetSize={b.size}
                  alignBottom
                  tintHex={theme.craterHex}
                  envIntensity={0.55}
                />
              </group>
            ))}
          </group>
        )}

        {/* Lagoa de água líquida com brilho especular (Terra, Proxima b, TRAPPIST-1 e) */}
        {theme.hasWater && !theme.isGasDeck && (
          <group position={[-6.8, 0.04, 4.6]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[3.4, 36]} />
              <meshStandardMaterial
                color="#29B6F6"
                emissive="#0284C7"
                emissiveIntensity={0.22}
                roughness={0.14}
                metalness={0.45}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
              <torusGeometry args={[3.45, 0.1, 10, 36]} />
              <meshStandardMaterial color="#BAE6FD" roughness={0.3} />
            </mesh>
          </group>
        )}

        {/* Fissura de lava incandescente (Vênus, 55 Cancri e) */}
        {theme.hasLava && !theme.isGasDeck && (
          <group position={[-6.4, 0.05, 4.2]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[2.9, 28]} />
              <meshBasicMaterial color="#FF5E2B" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
              <circleGeometry args={[1.65, 24]} />
              <meshBasicMaterial color="#FFD43B" />
            </mesh>
          </group>
        )}

        {/* Formações cristalinas de gelo (Urano, Netuno, TRAPPIST-1 e, HD 189733 b) */}
        {theme.hasIceCrystals && (
          <group>
            {[
              [-9.2, 1.0, -2.5],
              [9.4, 1.2, -1.8],
              [6.4, 0.9, 7.2],
            ].map((pos, idx) => (
              <mesh
                key={idx}
                position={pos as [number, number, number]}
                rotation={[0.15, idx * 0.9, -0.1]}
              >
                <coneGeometry args={[0.52, 2.2, 7]} />
                <meshPhysicalMaterial
                  color="#7DD3FC"
                  emissive="#0EA5E9"
                  emissiveIntensity={0.22}
                  roughness={0.15}
                  metalness={0.15}
                  transmission={0.35}
                />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* ============================================================
          ESTAÇÃO CIENTÍFICA NASA REAL + ROVER + INGENUITY (CLIQUE P/ DETALHES!)
         ============================================================ */}
      <group
        position={[0, 0, -5.2]}
        onClick={(e) => {
          e.stopPropagation();
          onInspectPlanet();
        }}
      >
        {/* Base Station NASA oficial + anel de telemetria + holograma do planeta */}
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[1.55, 1.85, 0.16, 28]} />
          <meshStandardMaterial
            color="#1E2547"
            metalness={0.6}
            roughness={0.32}
          />
        </mesh>
        <mesh
          ref={beaconRingRef}
          position={[0, 0.18, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[1.42, 0.06, 10, 36]} />
          <meshBasicMaterial color={theme.accentHex} />
        </mesh>

        {/* Sonda científica NASA Viking Lander ao lado do beacon holográfico */}
        <group position={[-2.6, 0, 0.2]} rotation={[0, 0.52, 0]}>
          <RealNasaModel
            url="/models/nasa-viking-lander.glb"
            targetSize={2.45}
            alignBottom
            envIntensity={1.45}
          />
        </group>

        {/* Esfera holográfica giratória do planeta */}
        <mesh ref={holoOrbRef} position={[0, 2.6, 0]}>
          <sphereGeometry args={[0.66, 28, 28]} />
          <meshStandardMaterial
            color={destination.bodyColorHex}
            emissive={destination.bodySecondaryHex}
            emissiveIntensity={0.45}
            roughness={0.35}
          />
        </mesh>
      </group>

      {/* Veículo de Exploração NASA Real: Rover Opportunity apenas em Marte; Viking Lander em rochosos extremos */}
      {(showMarsRover || useViking) && (
        <group
          position={[-4.6, 0, -1.6]}
          rotation={[0, 0.65, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onInspectPlanet();
          }}
        >
          <RealNasaModel
            url={
              showMarsRover
                ? "/models/nasa-mars-rover.glb"
                : "/models/nasa-viking-lander.glb"
            }
            targetSize={useViking ? 2.6 : 2.35}
            alignBottom
            envIntensity={1.5}
          />
        </group>
      )}

      {/* Helicóptero NASA Ingenuity pairando APENAS em Marte */}
      {showIngenuity && (
        <group
          ref={ingenuityRef}
          position={[2.4, 2.0, -4.6]}
          onClick={(e) => {
            e.stopPropagation();
            onInspectPlanet();
          }}
        >
          <RealNasaModel
            url="/models/nasa-ingenuity.glb"
            targetSize={1.35}
            alignBottom={false}
            envIntensity={1.55}
          />
        </group>
      )}

      {/* ===== BIOMAS EXCLUSIVOS S4 ===== */}
      {/* Planeta pai gigante no céu para luas (Terra vista da Lua, Júpiter de Io/Europa/Ganimedes, Saturno de Titã/Encélado, Netuno de Tritão) */}
      {worldProfile?.environment.parentPlanetInSkyHex && (
        <group position={[-22, 20, -44]}>
          <mesh>
            <sphereGeometry args={[7.5, 28, 28]} />
            <meshStandardMaterial
              color={worldProfile.environment.parentPlanetInSkyHex}
              roughness={0.78}
            />
          </mesh>
          {(destination.id === "tita" || destination.id === "encelado") && (
            <mesh rotation={[1.3, 0.25, 0.1]}>
              <ringGeometry args={[10.5, 16.0, 48]} />
              <meshBasicMaterial
                color="#EED6A3"
                transparent
                opacity={0.55}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>
      )}

      {/* Mercúrio: cratera polar permanentemente sombreada com depósito de gelo azul-branco */}
      {terrainStyle === "cratered-polar-ice" && (
        <group position={[-7.2, 0.04, 3.6]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.1, 3.2, 32]} />
            <meshStandardMaterial color="#374151" roughness={0.95} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <circleGeometry args={[2.1, 28]} />
            <meshStandardMaterial
              color="#CFEFFF"
              emissive="#7DD3FC"
              emissiveIntensity={0.28}
              roughness={0.22}
            />
          </mesh>
        </group>
      )}

      {/* Vênus: cúpula baixa de nuvens âmbar sulfúricas */}
      {terrainStyle === "volcanic-clouds" && (
        <group>
          {[
            [-14, 7.5, -18],
            [12, 8.2, -16],
            [0, 9.0, -24],
          ].map((pos, idx) => (
            <mesh key={idx} position={pos as [number, number, number]}>
              <sphereGeometry args={[7.5, 20, 14]} />
              <meshBasicMaterial
                color="#D97706"
                transparent
                opacity={0.26}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Terra e Ganimedes: cortinas sutis de aurora no céu */}
      {worldProfile?.environment.hasAurora && !liteMode && (
        <mesh position={[0, 17, -34]} rotation={[0.18, 0.12, -0.06]}>
          <planeGeometry args={[46, 8, 12, 2]} />
          <meshBasicMaterial
            color="#4ADE80"
            transparent
            opacity={0.2}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Lua: Refletor laser LRRR prismático e marcas circulares de pegadas */}
      {terrainStyle === "apollo-mare" && (
        <group>
          <group position={[-2.2, 0, 2.2]} rotation={[0, 0.4, 0]}>
            <mesh position={[0, 0.42, 0]}>
              <boxGeometry args={[0.9, 0.12, 0.7]} />
              <meshStandardMaterial
                color="#E5E7EB"
                metalness={0.85}
                roughness={0.18}
              />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
              <cylinderGeometry args={[0.06, 0.09, 0.4, 8]} />
              <meshStandardMaterial color="#9CA3AF" metalness={0.7} />
            </mesh>
          </group>
          {[0, 0.8, 1.6, 2.4].map((offset) => (
            <mesh
              key={offset}
              position={[1.5 + offset * 0.55, 0.03, 1.4 - offset * 0.35]}
              rotation={[-Math.PI / 2, 0, 0.4]}
            >
              <circleGeometry args={[0.18, 12]} />
              <meshBasicMaterial color="#4B5563" />
            </mesh>
          ))}
        </group>
      )}

      {/* Marte: silhueta vulcânica do Olympus Mons ao fundo */}
      {terrainStyle === "martian-canyon" && (
        <mesh position={[-14, 2.2, -32]}>
          <coneGeometry args={[20, 9.5, 24]} />
          <meshStandardMaterial color="#9A3B26" roughness={0.95} />
        </mesh>
      )}

      {/* Plumas criovulcânicas / gêiseres (Io, Encélado, Tritão) */}
      {worldProfile?.environment.hasPlumes && (
        <group>
          {[-8.5, 7.2].map((px, idx) => (
            <mesh key={idx} position={[px, 5.2, -11.5]}>
              <cylinderGeometry args={[1.4, 0.3, 10.5, 14, 1, true]} />
              <meshBasicMaterial
                color={
                  terrainStyle === "sulfur-volcanoes" ? "#FDE047" : "#E0F2FE"
                }
                transparent
                opacity={0.32}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Europa e Ganimedes: fendas tectônicas brilhantes no gelo */}
      {(terrainStyle === "cryo-ice-fractures" ||
        terrainStyle === "magnetosphere-ice") && (
        <group>
          {[-5.5, 3.2].map((fx, idx) => (
            <mesh
              key={idx}
              position={[fx, 0.03, 2.5 - idx * 3]}
              rotation={[-Math.PI / 2, 0, idx === 0 ? 0.42 : -0.55]}
            >
              <planeGeometry args={[14, 0.35]} />
              <meshBasicMaterial
                color={
                  terrainStyle === "cryo-ice-fractures" ? "#9A5B3C" : "#7DD3FC"
                }
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Titã: lagos escuros espelhados de metano líquido */}
      {terrainStyle === "methane-lakes" && (
        <mesh position={[-6.8, 0.04, 4.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[3.6, 32]} />
          <meshStandardMaterial
            color="#1E1612"
            roughness={0.08}
            metalness={0.82}
          />
        </mesh>
      )}

      {/* Plutão: coração estilizado de gelo de nitrogênio (Sputnik Planitia) */}
      {terrainStyle === "nitrogen-heart" && (
        <group position={[-6.5, 0.04, 3.5]} rotation={[-Math.PI / 2, 0, -0.35]}>
          <mesh position={[-0.95, 0.7, 0]}>
            <circleGeometry args={[1.65, 24]} />
            <meshStandardMaterial color="#F8F4EE" roughness={0.62} />
          </mesh>
          <mesh position={[0.95, 0.7, 0]}>
            <circleGeometry args={[1.65, 24]} />
            <meshStandardMaterial color="#F8F4EE" roughness={0.62} />
          </mesh>
          <mesh position={[0, -0.65, 0]} rotation={[0, 0, Math.PI / 4]}>
            <planeGeometry args={[2.5, 2.5]} />
            <meshStandardMaterial color="#F8F4EE" roughness={0.62} />
          </mesh>
        </group>
      )}

      {/* ============================================================
          3 AMOSTRAS CIENTÍFICAS COLECIONÁVEIS NA SUPERFÍCIE (MISSÃO DE CAMPO!)
         ============================================================ */}
      {SURFACE_SAMPLE_POSITIONS.map((pos, idx) =>
        collectedSurfaceSamples.has(idx) ? null : (
          <SurfaceSampleCrystal
            key={idx}
            index={idx}
            position={pos}
            accentHex={theme.accentHex}
            effectsReduced={effectsReduced}
            onCollect={onCollectSurfaceSample}
          />
        )
      )}

      {/* ============================================================
          NAVE NASA POUSADA (APOLLO LUNAR MODULE OU SATURN V — CLIQUE P/ DECOLAR!)
         ============================================================ */}
      <group
        position={[5.4, 0, -2.5]}
        rotation={[0, -0.55, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onTakeOff();
        }}
      >
        {/* Plataforma iluminada de pouso */}
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.1, 2.55, 36]} />
          <meshBasicMaterial color="#FFB830" />
        </mesh>
        <mesh
          ref={rocketSteamRef}
          position={[0, 0.08, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[1.65, 24]} />
          <meshBasicMaterial
            color="#7DD3FC"
            transparent
            opacity={0.3}
            depthWrite={false}
          />
        </mesh>

        <RealNasaModel
          url={
            useSaturnV
              ? "/models/nasa-saturn-v.glb"
              : "/models/nasa-apollo-lm.glb"
          }
          targetSize={useSaturnV ? 7.2 : 4.9}
          alignBottom
          envIntensity={1.6}
          fallback={
            <mesh position={[0, 2.4, 0]}>
              <capsuleGeometry args={[0.85, 2.2, 8, 16]} />
              <meshStandardMaterial color="#FFFDF5" roughness={0.4} />
            </mesh>
          }
        />
      </group>
    </group>
  );
}

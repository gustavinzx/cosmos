"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import {
  EXOPLANET_DESTINATIONS,
  GALAXY_DESTINATIONS,
  type CosmicDestinationSpec,
} from "@/lib/game/universe-destinations";
import {
  PLANET_ATMO_FRAGMENT_SHADER,
  PLANET_ATMO_VERTEX_SHADER,
} from "@/lib/shaders/earthShader";

interface DeepUniverseSectorsSceneProps {
  visible: boolean;
  selectedDestinationId: string | null;
  toonGradient: THREE.DataTexture;
  liteMode: boolean;
  effectsReduced: boolean;
  rocketFlightMode: boolean;
  rocketPosRef: MutableRefObject<THREE.Vector3>;
  rocketYawRef: MutableRefObject<number>;
  rocketSpeedRef: MutableRefObject<number>;
  onSelectDestination: (id: string) => void;
}

function deterministicRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Gera textura equiretangular 512x256 procedural exclusiva para cada exoplaneta
 * (bandas atmosféricas, continentes/oceanos, calotas polares, nuvens ou rios de magma).
 */
function createExoplanetTexturePair(
  dest: CosmicDestinationSpec,
  seedIdx: number
): {
  map: THREE.CanvasTexture | null;
  emissiveMap: THREE.CanvasTexture | null;
} {
  if (typeof document === "undefined") return { map: null, emissiveMap: null };

  const w = 512;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { map: null, emissiveMap: null };

  const isGas = Boolean(dest.surfaceTheme.isGasDeck);
  const hasLava = Boolean(dest.surfaceTheme.hasLava);
  const hasWater = Boolean(dest.surfaceTheme.hasWater);
  const seed = (seedIdx + 1) * 73.1;

  // Base cromática do planeta
  const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0, dest.surfaceTheme.rockHex);
  baseGrad.addColorStop(0.25, dest.bodyColorHex);
  baseGrad.addColorStop(0.5, dest.surfaceTheme.groundHex);
  baseGrad.addColorStop(0.75, dest.bodyColorHex);
  baseGrad.addColorStop(1, dest.surfaceTheme.rockHex);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  if (isGas) {
    // Bandas turbulentas de ventos supersônicos (HD 189733 b)
    for (let y = 0; y < h; y += 3) {
      const wave =
        Math.sin((y / h) * Math.PI * 9 + seed) * 0.5 +
        Math.cos((y / h) * Math.PI * 19 - seed) * 0.5;
      ctx.fillStyle =
        wave > 0 ? dest.bodySecondaryHex : dest.surfaceTheme.craterHex;
      ctx.globalAlpha = 0.18 + Math.abs(wave) * 0.24;
      ctx.fillRect(0, y, w, 4);
    }
    // Redemoinhos / tempestades ovais
    for (let i = 0; i < 18; i++) {
      const cx = deterministicRand(i + seed) * w;
      const cy = 32 + deterministicRand(i * 3 + seed) * (h - 64);
      const rx = 18 + deterministicRand(i * 5 + seed) * 42;
      const ry = 6 + deterministicRand(i * 7 + seed) * 14;
      ctx.globalAlpha = 0.32;
      ctx.fillStyle = i % 2 === 0 ? "#E0F2FE" : dest.bodySecondaryHex;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Continentes / mares / crateras rochosas orgânicas
    for (let i = 0; i < 48; i++) {
      const cx = deterministicRand(i * 2 + seed) * w;
      const cy = 20 + deterministicRand(i * 4 + seed) * (h - 40);
      const r = 14 + deterministicRand(i * 6 + seed) * 44;
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
      const col =
        hasWater && i % 3 === 0
          ? "#0284C7"
          : i % 2 === 0
            ? dest.bodySecondaryHex
            : dest.surfaceTheme.craterHex;
      g.addColorStop(0, col);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = hasWater && i % 3 === 0 ? 0.55 : 0.36;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Calotas polares geladas em planetas temperados
    if (hasWater || dest.surfaceTheme.hasIceCrystals) {
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = "#E0F2FE";
      ctx.fillRect(0, 0, w, 18);
      ctx.fillRect(0, h - 18, w, 18);
    }

    // Faixas sutis de nuvens
    if (hasWater) {
      for (let i = 0; i < 24; i++) {
        const cx = deterministicRand(i * 9 + seed) * w;
        const cy = 28 + deterministicRand(i * 11 + seed) * (h - 56);
        const rx = 24 + deterministicRand(i * 13 + seed) * 58;
        const ry = 4 + deterministicRand(i * 15 + seed) * 10;
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = "#FFFDF5";
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  let emissiveMap: THREE.CanvasTexture | null = null;
  if (hasLava) {
    // Rios brilhantes de magma em 55 Cancri e
    const emCanvas = document.createElement("canvas");
    emCanvas.width = w;
    emCanvas.height = h;
    const ectx = emCanvas.getContext("2d");
    if (ectx) {
      ectx.fillStyle = "#000000";
      ectx.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) {
        const sx = deterministicRand(i + seed) * w;
        const sy = 24 + deterministicRand(i * 3 + seed) * (h - 48);
        ectx.strokeStyle = i % 2 === 0 ? "#FF5E2B" : "#FFD43B";
        ectx.lineWidth = 2 + deterministicRand(i * 7 + seed) * 4;
        ectx.beginPath();
        ectx.moveTo(sx, sy);
        ectx.quadraticCurveTo(
          sx + (deterministicRand(i * 5) - 0.5) * 90,
          sy + (deterministicRand(i * 8) - 0.5) * 55,
          sx + (deterministicRand(i * 11) - 0.5) * 120,
          sy + (deterministicRand(i * 13) - 0.5) * 65
        );
        ectx.stroke();

        // Também desenha no albedo
        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = "#FF6B3D";
        ctx.lineWidth = ectx.lineWidth;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(
          sx + (deterministicRand(i * 5) - 0.5) * 90,
          sy + (deterministicRand(i * 8) - 0.5) * 55,
          sx + (deterministicRand(i * 11) - 0.5) * 120,
          sy + (deterministicRand(i * 13) - 0.5) * 65
        );
        ctx.stroke();
      }
      emissiveMap = new THREE.CanvasTexture(emCanvas);
      emissiveMap.colorSpace = THREE.SRGBColorSpace;
      emissiveMap.needsUpdate = true;
    }
  }

  ctx.globalAlpha = 1;
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return { map, emissiveMap };
}

function createSpiralGalaxyGeometry(
  count: number,
  radius: number,
  arms: number,
  colorA: string,
  colorB: string,
  seedOffset: number,
  irregular = false
): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const cA = new THREE.Color(colorA);
  const cB = new THREE.Color(colorB);
  const cCore = new THREE.Color("#FFFDF5");
  const tmp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const rNorm = Math.pow(deterministicRand(i + seedOffset), 0.72);
    const r = rNorm * radius;
    const armIdx = i % arms;
    const baseAngle = (armIdx / arms) * Math.PI * 2;
    const twist = irregular ? rNorm * 1.4 : rNorm * 3.8;
    const spread =
      (deterministicRand(i * 3 + seedOffset) - 0.5) *
      (irregular ? 2.4 : 0.75 + rNorm * 0.7);
    const angle = baseAngle + twist + spread;

    const ySpread =
      (deterministicRand(i * 5 + seedOffset) - 0.5) *
      (irregular ? 3.2 : (1 - rNorm * 0.65) * 2.1);

    positions[i * 3] = Math.cos(angle) * r;
    positions[i * 3 + 1] = ySpread;
    positions[i * 3 + 2] = Math.sin(angle) * r;

    if (rNorm < 0.22) {
      tmp.copy(cCore).lerp(cB, rNorm / 0.22);
    } else {
      tmp.copy(cB).lerp(cA, (rNorm - 0.22) / 0.78);
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geom;
}

function createStarSpriteTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, "rgba(255,253,245,1)");
  g.addColorStop(0.45, "rgba(255,253,245,0.8)");
  g.addColorStop(1, "rgba(255,253,245,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function DetailedExoplanetNode({
  exo,
  index,
  selected,
  liteMode,
  effectsReduced,
  onSelect,
}: {
  exo: CosmicDestinationSpec;
  index: number;
  selected: boolean;
  liteMode: boolean;
  effectsReduced: boolean;
  onSelect: () => void;
}) {
  const spinRef = useRef<THREE.Group>(null);
  const starColor = exo.hostStarColorHex ?? "#FF7A4D";

  const textures = useMemo(
    () => createExoplanetTexturePair(exo, index),
    [exo, index]
  );

  useEffect(() => {
    return () => {
      textures.map?.dispose();
      textures.emissiveMap?.dispose();
    };
  }, [textures]);

  const atmoUniforms = useMemo(
    () => ({
      uSunDir: {
        value: new THREE.Vector3(-0.78, 0.28, -0.56).normalize(),
      },
      uAtmoColor: { value: new THREE.Color(exo.surfaceTheme.accentHex) },
      uIntensity: { value: exo.surfaceTheme.isGasDeck ? 0.72 : 0.56 },
    }),
    [exo.surfaceTheme.accentHex, exo.surfaceTheme.isGasDeck]
  );

  useFrame((_, delta) => {
    if (!spinRef.current || effectsReduced) return;
    spinRef.current.rotation.y +=
      Math.min(delta, 0.05) * (0.28 + (index % 3) * 0.1);
  });

  return (
    <group position={exo.spacePos}>
      {/* Estrela hospedeira local iluminando o exoplaneta */}
      <group position={[-exo.visualRadius * 3.1, 1.2, -exo.visualRadius * 2.2]}>
        <mesh>
          <sphereGeometry args={[1.65, 24, 24]} />
          <meshBasicMaterial color={starColor} />
        </mesh>
        <mesh scale={1.65}>
          <sphereGeometry args={[1.65, 18, 18]} />
          <meshBasicMaterial
            color={starColor}
            transparent
            opacity={0.24}
            depthWrite={false}
          />
        </mesh>
        <pointLight
          intensity={3.6}
          distance={38}
          decay={0.7}
          color={starColor}
        />
      </group>

      {/* Exoplaneta PBR detalhado com relevo e atmosfera Fresnel */}
      <group ref={spinRef} rotation={[0.16, 0, 0.12]}>
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <sphereGeometry
            args={[exo.visualRadius, liteMode ? 28 : 48, liteMode ? 28 : 48]}
          />
          <meshStandardMaterial
            map={textures.map}
            bumpMap={textures.map}
            bumpScale={exo.surfaceTheme.isGasDeck ? 0.04 : 0.12}
            emissive={exo.surfaceTheme.hasLava ? "#FF5E2B" : "#000000"}
            emissiveMap={textures.emissiveMap}
            emissiveIntensity={exo.surfaceTheme.hasLava ? 1.35 : 0}
            roughness={exo.surfaceTheme.hasWater ? 0.45 : 0.78}
            metalness={0.08}
          />
        </mesh>

        {/* Halo atmosférico com shader Fresnel realista */}
        {!liteMode && (
          <mesh scale={1.12}>
            <sphereGeometry args={[exo.visualRadius, 28, 28]} />
            <shaderMaterial
              vertexShader={PLANET_ATMO_VERTEX_SHADER}
              fragmentShader={PLANET_ATMO_FRAGMENT_SHADER}
              uniforms={atmoUniforms}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.BackSide}
            />
          </mesh>
        )}
      </group>

      {selected && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[exo.visualRadius * 1.55, 0.08, 10, 48]} />
          <meshBasicMaterial color="#FFB830" />
        </mesh>
      )}
    </group>
  );
}

function SpiralGalaxyCluster({
  dest,
  index,
  selected,
  starMap,
  liteMode,
  effectsReduced,
  onSelect,
}: {
  dest: CosmicDestinationSpec;
  index: number;
  selected: boolean;
  starMap: THREE.Texture | null;
  liteMode: boolean;
  effectsReduced: boolean;
  onSelect: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const style = dest.galaxyStyle ?? "spiral";
  const isSombrero = style === "sombrero";
  const isIrregular = style === "irregular";
  const isBarred = style === "barred";
  const isElliptical = style === "elliptical";
  const isStarburst = style === "starburst";
  const isM87 = dest.id === "messier-87";

  const pointCount = liteMode ? 220 : 420;
  const geom = useMemo(
    () =>
      createSpiralGalaxyGeometry(
        pointCount,
        dest.visualRadius,
        isIrregular ? 2 : isSombrero ? 4 : isBarred ? 2 : isElliptical ? 5 : 3,
        dest.bodyColorHex,
        dest.bodySecondaryHex,
        (index + 1) * 997,
        isIrregular || isElliptical
      ),
    [
      pointCount,
      dest.visualRadius,
      isIrregular,
      isSombrero,
      isBarred,
      isElliptical,
      dest.bodyColorHex,
      dest.bodySecondaryHex,
      index,
    ]
  );

  useEffect(() => () => geom.dispose(), [geom]);

  useFrame((_, delta) => {
    if (!groupRef.current || effectsReduced) return;
    groupRef.current.rotation.y +=
      Math.min(delta, 0.05) * (isElliptical ? 0.05 : 0.14);
  });

  const tilt: [number, number, number] = isSombrero
    ? [0.16, 0.2, 0.08]
    : isIrregular
      ? [0.55, 0.1, -0.35]
      : isStarburst
        ? [0.32, 0.25 * index, -0.18]
        : [0.42, 0.18 * index, -0.24];

  return (
    <group position={dest.spacePos} rotation={tilt}>
      <group ref={groupRef}>
        <points geometry={geom}>
          <pointsMaterial
            size={liteMode ? 0.95 : 1.18}
            map={starMap}
            alphaTest={0.08}
            vertexColors
            transparent
            opacity={0.95}
            depthWrite={false}
            sizeAttenuation
          />
        </points>

        <mesh scale={isElliptical ? [1.35, 1.0, 1.15] : [1, 1, 1]}>
          <sphereGeometry args={[dest.visualRadius * 0.19, 18, 18]} />
          <meshBasicMaterial color="#FFFDF5" />
        </mesh>
        <mesh scale={isElliptical ? [2.9, 2.2, 2.5] : [1.75, 1.75, 1.75]}>
          <sphereGeometry args={[dest.visualRadius * 0.19, 16, 16]} />
          <meshBasicMaterial
            color={dest.bodySecondaryHex}
            transparent
            opacity={isElliptical ? 0.34 : 0.28}
            depthWrite={false}
          />
        </mesh>

        {/* Barra central brilhante em galáxias espirais barradas (Via Láctea, NGC 1300) */}
        {isBarred && (
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry
              args={[dest.visualRadius * 0.11, dest.visualRadius * 0.56, 6, 12]}
            />
            <meshBasicMaterial
              color={dest.bodySecondaryHex}
              transparent
              opacity={0.55}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Anel de poeira característico da Galáxia do Sombreiro (M104) */}
        {isSombrero && (
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[dest.visualRadius * 0.85, 0.55, 10, 44]} />
            <meshBasicMaterial
              color="#FFB830"
              transparent
              opacity={0.42}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Plumas/jatos bipolares em galáxias ativas (Centaurus A, M87) */}
        {(isStarburst || isM87) && (
          <>
            <mesh position={[0, dest.visualRadius * 0.65, 0]}>
              <coneGeometry
                args={[
                  dest.visualRadius * (isM87 ? 0.08 : 0.18),
                  dest.visualRadius * 1.15,
                  12,
                  1,
                  true,
                ]}
              />
              <meshBasicMaterial
                color={isM87 ? "#7DD3FC" : "#FF7A4D"}
                transparent
                opacity={isM87 ? 0.45 : 0.34}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
            <mesh
              position={[0, -dest.visualRadius * 0.65, 0]}
              rotation={[Math.PI, 0, 0]}
            >
              <coneGeometry
                args={[
                  dest.visualRadius * (isM87 ? 0.08 : 0.18),
                  dest.visualRadius * 1.15,
                  12,
                  1,
                  true,
                ]}
              />
              <meshBasicMaterial
                color={isM87 ? "#7DD3FC" : "#FF7A4D"}
                transparent
                opacity={isM87 ? 0.45 : 0.34}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          </>
        )}
      </group>

      {selected && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[dest.visualRadius * 1.05, 0.22, 10, 48]} />
          <meshBasicMaterial color="#FFB830" />
        </mesh>
      )}

      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <sphereGeometry args={[dest.visualRadius * 0.85, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

function SagittariusABlackHole({
  dest,
  selected,
  effectsReduced,
  onSelect,
}: {
  dest: CosmicDestinationSpec;
  selected: boolean;
  effectsReduced: boolean;
  onSelect: () => void;
}) {
  const diskRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!diskRef.current || effectsReduced) return;
    diskRef.current.rotation.y += Math.min(delta, 0.05) * 0.9;
  });

  return (
    <group position={dest.spacePos}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <sphereGeometry args={[4.1, 32, 32]} />
        <meshBasicMaterial color="#05030D" />
      </mesh>
      {/* Anel de fótons fino ao redor do horizonte de eventos */}
      <mesh scale={1.06}>
        <sphereGeometry args={[4.1, 28, 28]} />
        <meshBasicMaterial
          color="#FFB830"
          transparent
          opacity={0.28}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      <group ref={diskRef} rotation={[0.38, 0, 0.2]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[7.4, 1.05, 16, 56]} />
          <meshBasicMaterial color="#FF7A4D" transparent opacity={0.88} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[5.5, 0.52, 14, 48]} />
          <meshBasicMaterial color="#FFF3B0" />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[10.2, 0.35, 12, 56]} />
          <meshBasicMaterial color="#A78BFA" transparent opacity={0.55} />
        </mesh>
      </group>

      <mesh position={[0, 12, 0]}>
        <coneGeometry args={[1.6, 16, 16, 1, true]} />
        <meshBasicMaterial
          color="#A78BFA"
          transparent
          opacity={0.34}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, -12, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[1.6, 16, 16, 1, true]} />
        <meshBasicMaterial
          color="#A78BFA"
          transparent
          opacity={0.34}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {selected && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[12.5, 0.22, 10, 48]} />
          <meshBasicMaterial color="#FFB830" />
        </mesh>
      )}
    </group>
  );
}

/**
 * Rastro luminoso atrás da nave espacial em voo!
 */
function RocketExhaustTrail({
  visible,
  rocketPosRef,
  rocketYawRef,
  rocketSpeedRef,
  effectsReduced,
}: {
  visible: boolean;
  rocketPosRef: MutableRefObject<THREE.Vector3>;
  rocketYawRef: MutableRefObject<number>;
  rocketSpeedRef: MutableRefObject<number>;
  effectsReduced: boolean;
}) {
  const puffCount = 12;
  const puffRefs = useRef<Array<THREE.Mesh | null>>([]);
  const historyRef = useRef<THREE.Vector3[]>(
    Array.from({ length: puffCount }, () => new THREE.Vector3(0, -999, 0))
  );
  const sampleAccumRef = useRef(0);

  useFrame((_, delta) => {
    if (!visible || effectsReduced) return;
    sampleAccumRef.current += Math.min(delta, 0.05);
    const moving = Math.abs(rocketSpeedRef.current) > 1.5;

    if (sampleAccumRef.current >= 0.045) {
      sampleAccumRef.current = 0;
      const hist = historyRef.current;
      for (let i = hist.length - 1; i > 0; i--) {
        hist[i].copy(hist[i - 1]);
      }
      if (moving) {
        const fwdX = -Math.sin(rocketYawRef.current);
        const fwdZ = -Math.cos(rocketYawRef.current);
        hist[0].set(
          rocketPosRef.current.x - fwdX * 2.1,
          rocketPosRef.current.y - 0.1,
          rocketPosRef.current.z - fwdZ * 2.1
        );
      } else {
        hist[0].set(0, -999, 0);
      }
    }

    for (let i = 0; i < puffCount; i++) {
      const m = puffRefs.current[i];
      if (!m) continue;
      const p = historyRef.current[i];
      if (p.y < -500) {
        m.visible = false;
      } else {
        m.visible = true;
        m.position.copy(p);
        const frac = 1 - i / puffCount;
        m.scale.setScalar(0.18 + frac * 0.48);
      }
    }
  });

  return (
    <group visible={visible}>
      {Array.from({ length: puffCount }).map((_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            puffRefs.current[idx] = el;
          }}
          visible={false}
        >
          <sphereGeometry args={[0.55, 10, 10]} />
          <meshBasicMaterial
            color={idx < 4 ? "#FFB830" : "#38BDF8"}
            transparent
            opacity={Math.max(0.12, 0.72 - idx * 0.055)}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Setores 2 (Exoplanetas PBR com texturas procedurais e atmosfera Fresnel)
 * e 3 (Outras Galáxias + Buraco Negro Sagitário A*) + Rastro da Nave!
 */
export function DeepUniverseSectorsScene({
  visible,
  selectedDestinationId,
  liteMode,
  effectsReduced,
  rocketFlightMode,
  rocketPosRef,
  rocketYawRef,
  rocketSpeedRef,
  onSelectDestination,
}: DeepUniverseSectorsSceneProps) {
  const starMap = useMemo(() => createStarSpriteTexture(), []);
  useEffect(() => () => starMap?.dispose(), [starMap]);

  return (
    <group visible={visible}>
      {/* Fronteiras sutis entre os 3 setores espaciais */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.8, 0]}>
        <torusGeometry args={[66, 0.16, 8, 96]} />
        <meshBasicMaterial
          color="#38BDF8"
          transparent
          opacity={0.22}
          depthWrite={false}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.8, 0]}>
        <torusGeometry args={[124, 0.22, 8, 112]} />
        <meshBasicMaterial
          color="#C084FC"
          transparent
          opacity={0.2}
          depthWrite={false}
        />
      </mesh>

      {/* SETOR 2: 5 EXOPLANETAS REAIS NASA COM TEXTURAS PBR & ATMOSFERA FRESNEL */}
      {EXOPLANET_DESTINATIONS.map((exo, idx) => (
        <DetailedExoplanetNode
          key={exo.id}
          exo={exo}
          index={idx}
          selected={selectedDestinationId === exo.id}
          liteMode={liteMode}
          effectsReduced={effectsReduced}
          onSelect={() => onSelectDestination(exo.id)}
        />
      ))}

      {/* SETOR 3: 4 GALÁXIAS ESPIRAIS/SATÉLITE + BURACO NEGRO SAGITÁRIO A* */}
      {GALAXY_DESTINATIONS.map((gal, idx) =>
        gal.id === "sagitario-a" ? (
          <SagittariusABlackHole
            key={gal.id}
            dest={gal}
            selected={selectedDestinationId === gal.id}
            effectsReduced={effectsReduced}
            onSelect={() => onSelectDestination(gal.id)}
          />
        ) : (
          <SpiralGalaxyCluster
            key={gal.id}
            dest={gal}
            index={idx}
            selected={selectedDestinationId === gal.id}
            starMap={starMap}
            liteMode={liteMode}
            effectsReduced={effectsReduced}
            onSelect={() => onSelectDestination(gal.id)}
          />
        )
      )}

      {/* Rastro animado atrás da nave em voo */}
      <RocketExhaustTrail
        visible={rocketFlightMode && !selectedDestinationId}
        rocketPosRef={rocketPosRef}
        rocketYawRef={rocketYawRef}
        rocketSpeedRef={rocketSpeedRef}
        effectsReduced={effectsReduced}
      />
    </group>
  );
}

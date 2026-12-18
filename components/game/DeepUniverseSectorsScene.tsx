"use client";

import { Outlines } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import {
  EXOPLANET_DESTINATIONS,
  GALAXY_DESTINATIONS,
  type CosmicDestinationSpec,
} from "@/lib/game/universe-destinations";

const INK = "#09071A";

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
  const isSombrero = dest.id === "sombreiro-m104";
  const isLmc = dest.id === "nuvem-magalhaes";

  const pointCount = liteMode ? 320 : 720;
  const geom = useMemo(
    () =>
      createSpiralGalaxyGeometry(
        pointCount,
        dest.visualRadius,
        isLmc ? 2 : isSombrero ? 4 : 3,
        dest.bodyColorHex,
        dest.bodySecondaryHex,
        (index + 1) * 997,
        isLmc
      ),
    [
      pointCount,
      dest.visualRadius,
      isLmc,
      isSombrero,
      dest.bodyColorHex,
      dest.bodySecondaryHex,
      index,
    ]
  );

  useEffect(() => () => geom.dispose(), [geom]);

  useFrame((_, delta) => {
    if (!groupRef.current || effectsReduced) return;
    groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.14;
  });

  const tilt: [number, number, number] = isSombrero
    ? [0.16, 0.2, 0.08]
    : isLmc
      ? [0.55, 0.1, -0.35]
      : [0.42, 0.15 * index, -0.24];

  return (
    <group position={dest.spacePos} rotation={tilt}>
      <group ref={groupRef}>
        <points geometry={geom}>
          <pointsMaterial
            size={liteMode ? 0.95 : 1.15}
            map={starMap}
            alphaTest={0.08}
            vertexColors
            transparent
            opacity={0.95}
            depthWrite={false}
            sizeAttenuation
          />
        </points>

        {/* Bulbo luminoso central */}
        <mesh>
          <sphereGeometry args={[dest.visualRadius * 0.19, 18, 18]} />
          <meshBasicMaterial color="#FFFDF5" />
        </mesh>
        <mesh scale={1.75}>
          <sphereGeometry args={[dest.visualRadius * 0.19, 16, 16]} />
          <meshBasicMaterial
            color={dest.bodySecondaryHex}
            transparent
            opacity={0.28}
            depthWrite={false}
          />
        </mesh>

        {/* Faixa de poeira característica da Galáxia do Sombreiro */}
        {isSombrero && (
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[dest.visualRadius * 0.85, 0.55, 10, 40]} />
            <meshBasicMaterial
              color="#FFB830"
              transparent
              opacity={0.42}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>

      {/* Anel discreto de destaque quando selecionada */}
      {selected && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[dest.visualRadius * 1.05, 0.22, 10, 48]} />
          <meshBasicMaterial color="#FFB830" />
        </mesh>
      )}

      {/* Esfera clicável invisível */}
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
      {/* Horizonte de Eventos negro com contorno brilhante */}
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <sphereGeometry args={[4.1, 28, 28]} />
        <meshBasicMaterial color="#05030D" />
        <Outlines thickness={0.18} color="#FFB830" />
      </mesh>

      {/* Disco de acreção incandescente giratório */}
      <group ref={diskRef} rotation={[0.38, 0, 0.2]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[7.4, 1.05, 14, 48]} />
          <meshBasicMaterial color="#FF7A4D" transparent opacity={0.88} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[5.5, 0.52, 12, 42]} />
          <meshBasicMaterial color="#FFF3B0" />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[10.2, 0.35, 10, 48]} />
          <meshBasicMaterial color="#A78BFA" transparent opacity={0.55} />
        </mesh>
      </group>

      {/* Jatos relativísticos polares */}
      <mesh position={[0, 12, 0]}>
        <coneGeometry args={[1.6, 16, 12, 1, true]} />
        <meshBasicMaterial
          color="#A78BFA"
          transparent
          opacity={0.34}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, -12, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[1.6, 16, 12, 1, true]} />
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
 * Rastro estilizado de propulsão do foguete cartoon voando pelo espaço!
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
          rocketPosRef.current.x - fwdX * 1.45,
          rocketPosRef.current.y,
          rocketPosRef.current.z - fwdZ * 1.45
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
        m.scale.setScalar(0.18 + frac * 0.42);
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
 * Setores 2 (Exoplanetas reais NASA) e 3 (Outras Galáxias + Sagitário A*)
 * + Anéis de Fronteira Cósmica + Rastro do Foguete!
 */
export function DeepUniverseSectorsScene({
  visible,
  selectedDestinationId,
  toonGradient,
  liteMode,
  effectsReduced,
  rocketFlightMode,
  rocketPosRef,
  rocketYawRef,
  rocketSpeedRef,
  onSelectDestination,
}: DeepUniverseSectorsSceneProps) {
  const exoSpinRefs = useRef<Array<THREE.Group | null>>([]);
  const starMap = useMemo(() => createStarSpriteTexture(), []);
  useEffect(() => () => starMap?.dispose(), [starMap]);

  useFrame((_, delta) => {
    if (!visible || effectsReduced) return;
    const dt = Math.min(delta, 0.05);
    exoSpinRefs.current.forEach((grp, idx) => {
      if (grp) grp.rotation.y += dt * (0.35 + (idx % 3) * 0.14);
    });
  });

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

      {/* SETOR 2: 5 EXOPLANETAS REAIS NASA COM ESTRELAS HOSPEDEIRAS */}
      {EXOPLANET_DESTINATIONS.map((exo, idx) => {
        const starColor = exo.hostStarColorHex ?? "#FF7A4D";
        const isSelected = selectedDestinationId === exo.id;
        return (
          <group key={exo.id} position={exo.spacePos}>
            {/* Estrela hospedeira local iluminando o exoplaneta */}
            <group
              position={[-exo.visualRadius * 3.1, 1.2, -exo.visualRadius * 2.2]}
            >
              <mesh>
                <sphereGeometry args={[1.65, 20, 20]} />
                <meshBasicMaterial color={starColor} />
              </mesh>
              <mesh scale={1.5}>
                <sphereGeometry args={[1.65, 16, 16]} />
                <meshBasicMaterial
                  color={starColor}
                  transparent
                  opacity={0.26}
                  depthWrite={false}
                />
              </mesh>
              <pointLight
                intensity={2.8}
                distance={32}
                decay={0.8}
                color={starColor}
              />
            </group>

            {/* Planeta principal clicável */}
            <group
              ref={(el) => {
                exoSpinRefs.current[idx] = el;
              }}
            >
              <mesh
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectDestination(exo.id);
                }}
              >
                <sphereGeometry
                  args={[
                    exo.visualRadius,
                    liteMode ? 22 : 34,
                    liteMode ? 22 : 34,
                  ]}
                />
                <meshToonMaterial
                  color={exo.bodyColorHex}
                  emissive={
                    exo.surfaceTheme.hasLava ? "#FF5E2B" : exo.bodySecondaryHex
                  }
                  emissiveIntensity={exo.surfaceTheme.hasLava ? 0.42 : 0.14}
                  gradientMap={toonGradient}
                />
                <Outlines thickness={exo.visualRadius * 0.04} color={INK} />
              </mesh>

              {/* Faixa / banda atmosférica estilizada para diferenciar cada exoplaneta */}
              <mesh rotation={[0.35 + idx * 0.25, 0, 0.22]}>
                <torusGeometry
                  args={[
                    exo.visualRadius * 1.03,
                    exo.visualRadius * 0.1,
                    8,
                    32,
                  ]}
                />
                <meshToonMaterial
                  color={exo.bodySecondaryHex}
                  gradientMap={toonGradient}
                />
              </mesh>

              {/* Halo atmosférico suave */}
              {!liteMode && (
                <mesh scale={1.15}>
                  <sphereGeometry args={[exo.visualRadius, 20, 20]} />
                  <meshBasicMaterial
                    color={exo.surfaceTheme.accentHex}
                    transparent
                    opacity={0.14}
                    depthWrite={false}
                  />
                </mesh>
              )}
            </group>

            {/* Anel de alvo quando selecionado */}
            {isSelected && (
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[exo.visualRadius * 1.6, 0.1, 10, 36]} />
                <meshBasicMaterial color="#FFB830" />
              </mesh>
            )}
          </group>
        );
      })}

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

      {/* Rastro animado atrás do foguete em voo */}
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

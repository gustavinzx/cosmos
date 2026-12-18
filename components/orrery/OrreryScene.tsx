"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Html,
  Line,
  OrbitControls,
  Outlines,
  Stars,
  useTexture,
} from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  PLANETS,
  SUN_CONFIG,
  type PlanetData,
  type PlanetId,
} from "@/lib/solar/planets";
import {
  PLANET_MEAN_RADIUS_KM,
  SUN_MEAN_RADIUS_KM,
  computePlanetHeliocentricPosition,
  computePlanetOrbitPathAu,
  computeRealSceneRadius,
  eclipticAuToSceneCoords,
} from "@/lib/solar/ephemeris";

export interface OrrerySceneProps {
  dateMs: number;
  realDistanceScale: boolean;
  realSizeScale: boolean;
  followedPlanetId: PlanetId | null;
  highlightedPlanetId?: PlanetId | null;
  onSelectPlanet: (planetId: PlanetId) => void;
  reducedMotion: boolean;
  isActive: boolean;
  onWebglError: () => void;
}

function getDidacticRadius(
  planet: PlanetData,
  realDistanceScale: boolean
): number {
  if (realDistanceScale) {
    // Escala levemente aumentada para visibilidade no modo de distâncias lineares (até 120 u)
    return Math.max(0.32, planet.visualRadius * 0.95);
  }
  return planet.visualRadius * 0.82;
}

function configureSrgbTexture(tex: THREE.Texture) {
  tex.colorSpace = THREE.SRGBColorSpace;
}

function SunBody({
  realDistanceScale,
  realSizeScale,
}: {
  realDistanceScale: boolean;
  realSizeScale: boolean;
}) {
  const texture = useTexture(SUN_CONFIG.texture, configureSrgbTexture);

  const radius = realSizeScale
    ? Math.max(
        0.018,
        computeRealSceneRadius(SUN_MEAN_RADIUS_KM, realDistanceScale)
      )
    : realDistanceScale
      ? 1.15
      : 1.5;

  return (
    <group position={[0, 0, 0]}>
      <mesh>
        <sphereGeometry args={[radius, 32, 24]} />
        <meshBasicMaterial map={texture} color="#FFF3DF" />
        {!realSizeScale && (
          <Outlines thickness={radius * 0.04} color="#09071A" />
        )}
      </mesh>
      {/* Mira discreta para manter o Sol localizável quando o modo de tamanhos reais reduz o raio a ~0,018 u */}
      {realSizeScale ? (
        <group>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.38, 0.44, 32]} />
            <meshBasicMaterial
              color="#E5953A"
              transparent
              opacity={0.75}
              side={THREE.DoubleSide}
            />
          </mesh>
          <Html
            position={[0, -0.75, 0]}
            center
            style={{ pointerEvents: "none" }}
          >
            <span className="cosmos-toon-chip whitespace-nowrap bg-cosmos-surface px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-cosmos-gold">
              Sol
            </span>
          </Html>
        </group>
      ) : null}
    </group>
  );
}

function OrreryPlanetNode({
  planet,
  position,
  orbitPoints,
  realDistanceScale,
  realSizeScale,
  isFollowed,
  onSelect,
}: {
  planet: PlanetData;
  position: [number, number, number];
  orbitPoints: Array<[number, number, number]>;
  realDistanceScale: boolean;
  realSizeScale: boolean;
  isFollowed: boolean;
  onSelect: (id: PlanetId) => void;
}) {
  const texture = useTexture(planet.texture, configureSrgbTexture);
  const ringTexture = useTexture(
    planet.ring ? planet.ring.texture : "/textures/mercury.jpg",
    configureSrgbTexture
  );

  const radius = realSizeScale
    ? Math.max(
        0.002,
        computeRealSceneRadius(
          PLANET_MEAN_RADIUS_KM[planet.id],
          realDistanceScale
        )
      )
    : getDidacticRadius(planet, realDistanceScale);

  const hitRadius = Math.max(radius * 1.45, realDistanceScale ? 0.85 : 0.45);
  const reticleInner = realDistanceScale ? 0.55 : 0.28;
  const reticleOuter = realDistanceScale ? 0.66 : 0.34;
  const tiltRad = THREE.MathUtils.degToRad(planet.axialTiltDeg);

  const hideCrowdedInnerLabel =
    realDistanceScale &&
    !isFollowed &&
    (planet.id === "mercurio" ||
      planet.id === "venus" ||
      planet.id === "marte");

  return (
    <group>
      <Line
        points={orbitPoints}
        color={isFollowed ? "#FF7A4D" : "#5D56B8"}
        lineWidth={isFollowed ? 1.8 : 1.05}
        transparent
        opacity={isFollowed ? 0.96 : 0.6}
      />

      <group position={position}>
        <group rotation={[0, 0, tiltRad]}>
          <mesh>
            <sphereGeometry args={[radius, 28, 20]} />
            <meshStandardMaterial
              map={texture}
              roughness={0.82}
              metalness={0.04}
            />
            {!realSizeScale && (
              <Outlines
                thickness={Math.max(0.02, radius * 0.045)}
                color="#09071A"
              />
            )}
          </mesh>

          {planet.ring && !realSizeScale ? (
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry
                args={[
                  radius * (planet.ring.innerRadius / planet.visualRadius),
                  radius * (planet.ring.outerRadius / planet.visualRadius),
                  48,
                ]}
              />
              <meshStandardMaterial
                map={ringTexture}
                transparent
                opacity={0.85}
                side={THREE.DoubleSide}
                roughness={0.9}
              />
            </mesh>
          ) : null}
        </group>

        {/* Mira de localização quando o planeta está em escala física real */}
        {realSizeScale || isFollowed ? (
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[reticleInner, reticleOuter, 28]} />
            <meshBasicMaterial
              color={isFollowed ? "#E5953A" : "#8A95A5"}
              transparent
              opacity={isFollowed ? 0.95 : 0.65}
              side={THREE.DoubleSide}
            />
          </mesh>
        ) : null}

        {/* Área de clique acessível mesmo quando o planeta é subpixel */}
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            onSelect(planet.id);
          }}
          onPointerOver={() => {
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "auto";
          }}
        >
          <sphereGeometry args={[hitRadius, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {!hideCrowdedInnerLabel ? (
          <Html
            position={[0, Math.max(radius + 0.35, reticleOuter + 0.35), 0]}
            center
            style={{ pointerEvents: "none" }}
          >
            <span
              className={`whitespace-nowrap border px-1.5 py-0.5 font-mono text-[10px] tracking-wide ${
                isFollowed
                  ? "border-amber-500/70 bg-[#07090D]/95 text-amber-400"
                  : "border-[#232A36] bg-[#07090D]/80 text-[#CBD3DF]"
              }`}
            >
              {planet.name}
            </span>
          </Html>
        ) : null}
      </group>
    </group>
  );
}

function ScaleReferenceRings({
  realDistanceScale,
}: {
  realDistanceScale: boolean;
}) {
  const rings = useMemo(() => {
    const auValues = realDistanceScale ? [1, 5, 10, 20, 30] : [1, 5, 10, 30];
    return auValues.map((au) => {
      const [r] = eclipticAuToSceneCoords(au, 0, 0, realDistanceScale);
      const pts: Array<[number, number, number]> = [];
      const segs = 96;
      for (let i = 0; i <= segs; i += 1) {
        const theta = (i / segs) * Math.PI * 2;
        pts.push([Math.cos(theta) * r, 0, Math.sin(theta) * r]);
      }
      return { au, r, pts };
    });
  }, [realDistanceScale]);

  return (
    <group>
      {rings.map((ring) => (
        <group key={ring.au}>
          <Line
            points={ring.pts}
            color="#1F2633"
            lineWidth={0.7}
            dashed
            dashSize={0.5}
            gapSize={0.4}
            transparent
            opacity={0.45}
          />
          <Html
            position={[ring.r, 0, 0]}
            center
            style={{ pointerEvents: "none" }}
          >
            <span className="whitespace-nowrap font-mono text-[9px] text-[#6B7689]">
              {ring.au} UA
            </span>
          </Html>
        </group>
      ))}
    </group>
  );
}

function CameraTracker({
  followedPos,
  followedRadius,
  realDistanceScale,
  reducedMotion,
  controlsRef,
}: {
  followedPos: [number, number, number] | null;
  followedRadius: number;
  realDistanceScale: boolean;
  reducedMotion: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const prevTargetRef = useRef(new THREE.Vector3(0, 0, 0));
  const hasFollowedRef = useRef(false);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (!followedPos) {
      hasFollowedRef.current = false;
      const dist = realDistanceScale ? 72 : 34;
      camera.position.set(0, dist * 0.52, dist * 0.86);
      controls.target.set(0, 0, 0);
      prevTargetRef.current.set(0, 0, 0);
      controls.update();
    } else {
      const target = new THREE.Vector3(...followedPos);
      const offsetDist = Math.max(
        followedRadius * 5.2,
        realDistanceScale ? 4.8 : 2.8
      );
      if (!hasFollowedRef.current || reducedMotion) {
        camera.position.set(
          target.x + offsetDist * 0.65,
          target.y + offsetDist * 0.48,
          target.z + offsetDist * 0.85
        );
        controls.target.copy(target);
        prevTargetRef.current.copy(target);
        hasFollowedRef.current = true;
        controls.update();
      }
    }
  }, [followedPos === null, realDistanceScale]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls || !followedPos) return;

    const desiredTarget = new THREE.Vector3(...followedPos);
    const step = reducedMotion ? 1 : Math.min(1, delta * 5.5);

    const deltaMove = desiredTarget.clone().sub(prevTargetRef.current);
    camera.position.add(deltaMove.multiplyScalar(step));
    controls.target.lerp(desiredTarget, step);
    prevTargetRef.current.copy(controls.target);
    controls.update();
  });

  return null;
}

export function OrreryScene({
  dateMs,
  realDistanceScale,
  realSizeScale,
  followedPlanetId,
  highlightedPlanetId = null,
  onSelectPlanet,
  reducedMotion,
  isActive,
  onWebglError,
}: OrrerySceneProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const date = useMemo(() => new Date(dateMs), [dateMs]);

  const planetPositions = useMemo(() => {
    const map = new Map<PlanetId, [number, number, number]>();
    for (const planet of PLANETS) {
      const helio = computePlanetHeliocentricPosition(planet.id, date);
      map.set(
        planet.id,
        eclipticAuToSceneCoords(
          helio.xAu,
          helio.yAu,
          helio.zAu,
          realDistanceScale
        )
      );
    }
    return map;
  }, [date, realDistanceScale]);

  // As elipses orbitais variam de forma muito lenta (séculos); recalculamos por ano + modo de escala.
  const epochYear = date.getUTCFullYear();
  const orbitPaths = useMemo(() => {
    const refDate = new Date(Date.UTC(epochYear, 0, 1));
    const map = new Map<PlanetId, Array<[number, number, number]>>();
    for (const planet of PLANETS) {
      const auPoints = computePlanetOrbitPathAu(planet.id, refDate, 144);
      map.set(
        planet.id,
        auPoints.map(([x, y, z]) =>
          eclipticAuToSceneCoords(x, y, z, realDistanceScale)
        )
      );
    }
    return map;
  }, [epochYear, realDistanceScale]);

  const followedPos = followedPlanetId
    ? (planetPositions.get(followedPlanetId) ?? null)
    : null;
  const followedPlanet = followedPlanetId
    ? (PLANETS.find((p) => p.id === followedPlanetId) ?? null)
    : null;
  const followedRadius = followedPlanet
    ? realSizeScale
      ? 0.45
      : getDidacticRadius(followedPlanet, realDistanceScale)
    : 1;

  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={isActive ? "always" : "demand"}
      camera={{ position: [0, 18, 30], fov: 44, near: 0.01, far: 900 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      aria-label="Orrery 3D do Sistema Solar com posições heliocêntricas aproximadas calculadas via elementos keplerianos do NASA/JPL"
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (event) => {
          event.preventDefault();
          onWebglError();
        });
      }}
    >
      <color attach="background" args={["#121033"]} />
      <ambientLight intensity={0.55} color="#DDE6F2" />
      <pointLight
        position={[0, 0, 0]}
        intensity={2.8}
        decay={0}
        color="#FFF5E6"
      />
      <Stars
        radius={240}
        depth={90}
        count={1400}
        factor={2.6}
        saturation={0}
        fade
        speed={0}
      />

      <SunBody
        realDistanceScale={realDistanceScale}
        realSizeScale={realSizeScale}
      />

      <ScaleReferenceRings realDistanceScale={realDistanceScale} />

      {PLANETS.map((planet) => (
        <OrreryPlanetNode
          key={planet.id}
          planet={planet}
          position={planetPositions.get(planet.id) ?? [0, 0, 0]}
          orbitPoints={orbitPaths.get(planet.id) ?? []}
          realDistanceScale={realDistanceScale}
          realSizeScale={realSizeScale}
          isFollowed={
            followedPlanetId === planet.id || highlightedPlanetId === planet.id
          }
          onSelect={onSelectPlanet}
        />
      ))}

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.07}
        minDistance={0.5}
        maxDistance={realDistanceScale ? 260 : 95}
      />

      <CameraTracker
        followedPos={followedPos}
        followedRadius={followedRadius}
        realDistanceScale={realDistanceScale}
        reducedMotion={reducedMotion}
        controlsRef={controlsRef}
      />
    </Canvas>
  );
}

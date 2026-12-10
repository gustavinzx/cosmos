"use client";

import {
  Html,
  Line,
  OrbitControls,
  Stars,
  useTexture,
} from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  SpaceStudioEnvironment,
  StylizedAstronaut3D,
} from "@/components/three/SpaceCharacters";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import {
  EARTH_ATMO_FRAGMENT_SHADER,
  EARTH_ATMO_VERTEX_SHADER,
  EARTH_REAL_FRAGMENT_SHADER,
  EARTH_REAL_VERTEX_SHADER,
  PLANET_ATMO_FRAGMENT_SHADER,
  PLANET_ATMO_VERTEX_SHADER,
} from "@/lib/shaders/earthShader";
import {
  LAYER_INTERIOR_FRAGMENT_SHADER,
  LAYER_INTERIOR_VERTEX_SHADER,
} from "@/lib/shaders/planetLayerShader";
import {
  SUN_CORONA_FRAGMENT_SHADER,
  SUN_CORONA_VERTEX_SHADER,
  SUN_SURFACE_FRAGMENT_SHADER,
  SUN_SURFACE_VERTEX_SHADER,
} from "@/lib/shaders/sunShader";
import {
  celestialToSphere3D,
  CONSTELLATIONS,
} from "@/lib/solar/constellations";
import type { ExplorerBodyId } from "@/lib/solar/planet-layers";
import { PLANETS, type PlanetData } from "@/lib/solar/planets";

export type ExplorerMode =
  "sistema-solar" | "camadas" | "constelacoes" | "astronauta";

export type EarthCoreLayerId =
  | "terra-crosta"
  | "terra-manto"
  | "terra-nucleo-externo"
  | "terra-nucleo-interno";

export interface AstronautBeacon {
  id: string;
  label: string;
  subtitle: string;
  href?: string;
  targetMode?: ExplorerMode;
  position: [number, number, number];
  color: string;
}

export const ASTRONAUT_BEACONS: readonly AstronautBeacon[] = [
  {
    id: "conquistas",
    label: "Conquistas Espaciais",
    subtitle: "História da exploração humana, sondas e estações em órbita",
    href: "/universo",
    position: [-2.6, 0.9, -0.8],
    color: COSMOS_COLORS.ignition,
  },
  {
    id: "missoes",
    label: "Missões da NASA",
    subtitle: "Modelos 3D oficiais da ISS, Hubble, Voyager e James Webb",
    href: "/universo/missoes",
    position: [-2.4, -0.1, 0.4],
    color: COSMOS_COLORS.warning,
  },
  {
    id: "equipamentos",
    label: "Equipamentos & Orrery",
    subtitle: "Trajes EVA, telemetria orbital e efemérides JPL em data real",
    href: "/universo/orrery",
    position: [-2.2, -1.1, 0.9],
    color: COSMOS_COLORS.coldData,
  },
] as const;

export interface CosmosExplorerSceneProps {
  mode: ExplorerMode;
  selectedBodyId: ExplorerBodyId | null;
  onSelectBody: (id: ExplorerBodyId | null) => void;
  orbitAnimating: boolean;
  cameraZoomFocused: boolean;
  activeLayerId: EarthCoreLayerId;
  onSelectLayer: (id: EarthCoreLayerId) => void;
  selectedConstellationId: string;
  onSelectConstellation: (id: string) => void;
  showConstellationLines: boolean;
  showConstellationNames: boolean;
  selectedBeaconId: string;
  onSelectBeacon: (id: string) => void;
  reducedMotion: boolean;
  liteMode: boolean;
  paused: boolean;
  onWebglError: () => void;
}

// ============================================================================
// 1. SISTEMA SOLAR EM LINHA DIAGONAL CINEMATOGRÁFICA (TELA 2 DA REFERÊNCIA)
// ============================================================================

const SUN_ORIGIN = new THREE.Vector3(-13, 0, 0);
const SUN_RADIUS = 2.2;

const SHOWCASE_PLANET_SPECS: Record<
  PlanetData["id"],
  { dist: number; radius: number; angle: number }
> = {
  mercurio: { dist: 4.5, radius: 0.3, angle: 0.9 },
  venus: { dist: 5.7, radius: 0.46, angle: 0.35 },
  terra: { dist: 7.1, radius: 0.52, angle: 1.0 },
  marte: { dist: 8.4, radius: 0.42, angle: 0.25 },
  jupiter: { dist: 10.2, radius: 1.08, angle: 0.7 },
  saturno: { dist: 12.2, radius: 0.84, angle: 0.3 },
  urano: { dist: 13.8, radius: 0.58, angle: 0.85 },
  netuno: { dist: 15.1, radius: 0.54, angle: 0.5 },
};

function ShowcaseSun({
  isSelected,
  onSelect,
  reducedMotion,
  liteMode,
}: {
  isSelected: boolean;
  onSelect: () => void;
  reducedMotion: boolean;
  liteMode: boolean;
}) {
  const { camera } = useThree();
  const meshRef = useRef<THREE.Mesh>(null);
  const coronaRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const surfaceMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SUN_SURFACE_VERTEX_SHADER,
        fragmentShader: SUN_SURFACE_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uActivity: { value: 0.48 },
          uLiteMode: { value: liteMode ? 1 : 0 },
        },
      }),
    [] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const coronaMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SUN_CORONA_VERTEX_SHADER,
        fragmentShader: SUN_CORONA_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uActivity: { value: 0.55 },
          uHasCme: { value: 0.3 },
        },
      }),
    []
  );

  const surfaceMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const coronaMatRef = useRef<THREE.ShaderMaterial | null>(null);

  useEffect(() => {
    surfaceMatRef.current = surfaceMat;
    coronaMatRef.current = coronaMat;
    return () => {
      surfaceMatRef.current = null;
      coronaMatRef.current = null;
      surfaceMat.dispose();
      coronaMat.dispose();
    };
  }, [surfaceMat, coronaMat]);

  useEffect(() => {
    if (surfaceMatRef.current) {
      surfaceMatRef.current.uniforms.uLiteMode.value = liteMode ? 1 : 0;
    }
  }, [liteMode]);

  useFrame((state, delta) => {
    const t = reducedMotion ? 10 : state.clock.getElapsedTime();
    if (surfaceMatRef.current) surfaceMatRef.current.uniforms.uTime.value = t;
    if (coronaMatRef.current) coronaMatRef.current.uniforms.uTime.value = t;
    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.y += Math.min(delta, 0.05) * 0.04;
    }
    if (coronaRef.current) {
      coronaRef.current.quaternion.copy(camera.quaternion);
    }
  });

  const sunRadius = SUN_RADIUS;
  const segs = liteMode ? 36 : 64;

  return (
    <group position={[SUN_ORIGIN.x, SUN_ORIGIN.y, SUN_ORIGIN.z]}>
      <mesh
        ref={meshRef}
        material={surfaceMat}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        <sphereGeometry args={[sunRadius, segs, segs]} />
      </mesh>

      <mesh ref={coronaRef} material={coronaMat}>
        <planeGeometry args={[sunRadius * 4.4, sunRadius * 4.4]} />
      </mesh>

      <pointLight
        position={[0, 0, 0]}
        intensity={3.1}
        distance={0}
        decay={0}
        color="#FFF8EB"
      />

      {(hovered || isSelected) && (
        <Html
          position={[2.2, sunRadius * 0.72, 0]}
          center
          zIndexRange={[15, 0]}
        >
          <span className="rounded-full border border-cosmos-warning/60 bg-cosmos-bg/90 px-2.5 py-0.5 font-sans text-[11px] font-medium whitespace-nowrap text-cosmos-text">
            Sol · Estrela G2V
          </span>
        </Html>
      )}
    </group>
  );
}

const PLANET_ATMOSPHERE_SPEC: Partial<
  Record<
    PlanetData["id"],
    {
      color: [number, number, number];
      intensity: number;
      power: number;
      scale: number;
    }
  >
> = {
  venus: {
    color: [0.95, 0.76, 0.44],
    intensity: 0.56,
    power: 2.8,
    scale: 1.08,
  },
  marte: { color: [0.88, 0.5, 0.34], intensity: 0.42, power: 3.3, scale: 1.07 },
  jupiter: {
    color: [0.91, 0.8, 0.64],
    intensity: 0.36,
    power: 3.3,
    scale: 1.06,
  },
  saturno: {
    color: [0.93, 0.84, 0.64],
    intensity: 0.32,
    power: 3.4,
    scale: 1.06,
  },
  urano: {
    color: [0.49, 0.89, 0.96],
    intensity: 0.52,
    power: 2.9,
    scale: 1.08,
  },
  netuno: {
    color: [0.29, 0.55, 1.0],
    intensity: 0.58,
    power: 2.9,
    scale: 1.08,
  },
};

function ExplorerEarthShader({
  radius,
  segs,
  liteMode,
  reducedMotion,
}: {
  radius: number;
  segs: number;
  liteMode: boolean;
  reducedMotion: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [dayMap, cloudMap] = useTexture(
    ["/textures/earth.jpg", "/textures/earth_clouds.jpg"],
    (textures) => {
      const list = Array.isArray(textures) ? textures : [textures];
      list.forEach((t, idx) => {
        if (idx === 0) t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        t.wrapS = THREE.RepeatWrapping;
      });
    }
  );

  const earthMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EARTH_REAL_VERTEX_SHADER,
        fragmentShader: EARTH_REAL_FRAGMENT_SHADER,
        uniforms: {
          uDayMap: { value: dayMap },
          uCloudMap: { value: cloudMap },
          uTime: { value: 20 },
          uSunDir: { value: new THREE.Vector3(-0.88, 0.22, 0.42).normalize() },
          uHighlight: { value: 0 },
        },
      }),
    [dayMap, cloudMap]
  );

  const atmoMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EARTH_ATMO_VERTEX_SHADER,
        fragmentShader: EARTH_ATMO_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uSunDir: { value: new THREE.Vector3(-0.88, 0.22, 0.42).normalize() },
        },
      }),
    []
  );

  const earthMatRef = useRef<THREE.ShaderMaterial | null>(null);
  useEffect(() => {
    earthMatRef.current = earthMat;
    return () => {
      earthMatRef.current = null;
      earthMat.dispose();
      atmoMat.dispose();
    };
  }, [earthMat, atmoMat]);

  useFrame((state, delta) => {
    if (earthMatRef.current) {
      earthMatRef.current.uniforms.uTime.value = reducedMotion
        ? 20
        : state.clock.getElapsedTime();
    }
    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.y += Math.min(delta, 0.05) * 0.22;
    }
  });

  return (
    <group>
      <mesh ref={meshRef} scale={radius} material={earthMat}>
        <sphereGeometry args={[1, segs, segs]} />
      </mesh>
      {!liteMode && (
        <mesh scale={radius * 1.1} material={atmoMat}>
          <sphereGeometry args={[1, segs, segs]} />
        </mesh>
      )}
    </group>
  );
}

function ExplorerTexturedPlanet({
  planet,
  radius,
  segs,
  liteMode,
  reducedMotion,
}: {
  planet: PlanetData;
  radius: number;
  segs: number;
  liteMode: boolean;
  reducedMotion: boolean;
}) {
  const tex = useTexture(planet.texture, (t) => {
    if (!Array.isArray(t)) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
    }
  });
  const meshRef = useRef<THREE.Mesh>(null);
  const atmoSpec = PLANET_ATMOSPHERE_SPEC[planet.id];
  const isRocky = planet.id === "mercurio" || planet.id === "marte";

  const atmoMat = useMemo(() => {
    if (!atmoSpec) return null;
    return new THREE.ShaderMaterial({
      vertexShader: PLANET_ATMO_VERTEX_SHADER,
      fragmentShader: PLANET_ATMO_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uSunDir: { value: new THREE.Vector3(-0.9, 0.2, 0.38).normalize() },
        uColor: { value: new THREE.Vector3(...atmoSpec.color) },
        uIntensity: { value: atmoSpec.intensity },
        uPower: { value: atmoSpec.power },
      },
    });
  }, [atmoSpec]);

  useEffect(() => {
    return () => {
      atmoMat?.dispose();
    };
  }, [atmoMat]);

  useFrame((_, delta) => {
    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.y +=
        Math.min(delta, 0.05) * planet.rotationSpeed;
    }
  });

  return (
    <group>
      <mesh ref={meshRef} scale={radius}>
        <sphereGeometry args={[1, segs, segs]} />
        <meshStandardMaterial
          map={tex}
          bumpMap={isRocky && !liteMode ? tex : undefined}
          bumpScale={planet.id === "mercurio" ? 0.025 : 0.02}
          roughness={isRocky ? 0.9 : 0.72}
          metalness={0.03}
        />
      </mesh>
      {atmoMat && atmoSpec && !liteMode && (
        <mesh scale={radius * atmoSpec.scale} material={atmoMat}>
          <sphereGeometry args={[1, Math.min(segs, 56), Math.min(segs, 56)]} />
        </mesh>
      )}
    </group>
  );
}

function ShowcaseSaturnRing({ radius }: { radius: number }) {
  const ringTex = useTexture("/textures/saturn_ring_alpha.png", (t) => {
    if (!Array.isArray(t)) t.colorSpace = THREE.SRGBColorSpace;
  });

  const geo = useMemo(() => {
    const inner = radius * 1.32;
    const outer = radius * 2.25;
    const g = new THREE.RingGeometry(inner, outer, 96);
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    const v3 = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v3.fromBufferAttribute(pos, i);
      const u = (v3.length() - inner) / (outer - inner);
      uv.setXY(i, u, 0.5);
    }
    uv.needsUpdate = true;
    return g;
  }, [radius]);

  useEffect(() => {
    return () => geo.dispose();
  }, [geo]);

  return (
    <mesh geometry={geo} rotation={[-Math.PI / 2.45, 0.16, -0.22]}>
      <meshStandardMaterial
        map={ringTex}
        color="#f0dfbc"
        emissive="#8d7a55"
        emissiveIntensity={0.28}
        transparent
        opacity={0.94}
        side={THREE.DoubleSide}
        roughness={0.8}
        depthWrite={false}
      />
    </mesh>
  );
}

function ShowcasePlanetNode({
  planet,
  isSelected,
  orbitAnimating,
  onSelect,
  positionsRef,
  reducedMotion,
  liteMode,
}: {
  planet: PlanetData;
  isSelected: boolean;
  orbitAnimating: boolean;
  onSelect: () => void;
  positionsRef: React.MutableRefObject<Map<ExplorerBodyId, THREE.Vector3>>;
  reducedMotion: boolean;
  liteMode: boolean;
}) {
  const spec = SHOWCASE_PLANET_SPECS[planet.id];
  const groupRef = useRef<THREE.Group>(null);
  const phaseRef = useRef(0);
  const [hovered, setHovered] = useState(false);

  // Órbitas elípticas completas e coplanares (visão inclinada de orrery), sem inclinação diagonal
  const computePos = (theta: number): [number, number, number] => {
    return [
      SUN_ORIGIN.x + Math.cos(theta) * spec.dist,
      SUN_ORIGIN.y,
      Math.sin(theta) * spec.dist * 0.6,
    ];
  };

  const orbitPts = useMemo(() => {
    const pts: Array<[number, number, number]> = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      pts.push([
        SUN_ORIGIN.x + Math.cos(a) * spec.dist,
        SUN_ORIGIN.y,
        Math.sin(a) * spec.dist * 0.6,
      ]);
    }
    return pts;
  }, [spec.dist]);

  useEffect(() => {
    const [ix, iy, iz] = computePos(spec.angle);
    positionsRef.current.set(planet.id, new THREE.Vector3(ix, iy, iz));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planet.id, spec.angle, spec.dist]);

  useFrame((_, delta) => {
    if (orbitAnimating && !reducedMotion) {
      phaseRef.current += Math.min(delta, 0.05) * planet.orbitalSpeed * 0.3;
    }
    const theta = spec.angle + phaseRef.current;
    const [x, y, z] = computePos(theta);
    if (groupRef.current) {
      groupRef.current.position.set(x, y, z);
    }
    const tracked = positionsRef.current.get(planet.id);
    if (tracked) tracked.set(x, y, z);
  });

  const segs = liteMode ? 28 : 48;
  const [initX, initY, initZ] = computePos(spec.angle);

  return (
    <group>
      <Line
        points={orbitPts}
        color={isSelected || hovered ? "#4DA6FF" : "#2A4678"}
        lineWidth={isSelected || hovered ? 1.4 : 0.7}
        transparent
        opacity={isSelected || hovered ? 0.8 : 0.28}
      />

      <group ref={groupRef} position={[initX, initY, initZ]}>
        <group
          rotation={[
            0.12,
            0,
            THREE.MathUtils.degToRad(Math.min(planet.axialTiltDeg, 28)),
          ]}
        >
          <mesh
            scale={Math.max(spec.radius * 1.38, 0.58)}
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered(true);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              setHovered(false);
              document.body.style.cursor = "auto";
            }}
          >
            <sphereGeometry args={[1, 16, 16]} />
            <meshBasicMaterial
              transparent
              opacity={0}
              depthWrite={false}
              colorWrite={false}
            />
          </mesh>

          {planet.id === "terra" ? (
            <ExplorerEarthShader
              radius={spec.radius}
              segs={segs}
              liteMode={liteMode}
              reducedMotion={reducedMotion}
            />
          ) : (
            <ExplorerTexturedPlanet
              planet={planet}
              radius={spec.radius}
              segs={segs}
              liteMode={liteMode}
              reducedMotion={reducedMotion}
            />
          )}

          {planet.id === "saturno" && (
            <ShowcaseSaturnRing radius={spec.radius} />
          )}
        </group>

        {(hovered || isSelected) && (
          <Html
            position={[0, spec.radius + 0.52, 0]}
            center
            zIndexRange={[15, 0]}
          >
            <span
              className={`rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-medium whitespace-nowrap ${
                isSelected
                  ? "border-cosmos-accent bg-cosmos-cta/35 text-cosmos-text"
                  : "border-cosmos-border bg-cosmos-bg/90 text-cosmos-text-muted"
              }`}
            >
              {planet.name}
            </span>
          </Html>
        )}
      </group>
    </group>
  );
}

function SolarSystemExplorerWorld({
  selectedBodyId,
  onSelectBody,
  orbitAnimating,
  cameraZoomFocused,
  reducedMotion,
  liteMode,
}: {
  selectedBodyId: ExplorerBodyId | null;
  onSelectBody: (id: ExplorerBodyId | null) => void;
  orbitAnimating: boolean;
  cameraZoomFocused: boolean;
  reducedMotion: boolean;
  liteMode: boolean;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();
  const positionsRef = useRef<Map<ExplorerBodyId, THREE.Vector3>>(
    new Map([["sol", SUN_ORIGIN.clone()]])
  );
  const flyingRef = useRef(true);
  const overviewPos = useRef(new THREE.Vector3(0.5, 7.5, 21));
  const overviewTarget = useRef(new THREE.Vector3(-3, 0, 1.5));
  const goalPos = useRef(new THREE.Vector3());
  const goalTarget = useRef(new THREE.Vector3());

  // Qualquer mudança de foco/seleção dispara um voo suave de câmera (sem teleporte)
  useEffect(() => {
    flyingRef.current = true;
  }, [cameraZoomFocused, selectedBodyId]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const focused = cameraZoomFocused && selectedBodyId;
    const k = reducedMotion ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 3.6);

    if (focused) {
      const live = positionsRef.current.get(selectedBodyId) ?? SUN_ORIGIN;
      if (flyingRef.current) {
        const r =
          selectedBodyId === "sol"
            ? SUN_RADIUS
            : (SHOWCASE_PLANET_SPECS[selectedBodyId]?.radius ?? 0.8);
        const dist = Math.max(r * 5, 3.6);
        goalTarget.current.copy(live);
        goalPos.current.set(live.x + 1, live.y + dist * 0.32, live.z + dist);
        camera.position.lerp(goalPos.current, k);
        controls.target.lerp(goalTarget.current, k);
        if (
          camera.position.distanceTo(goalPos.current) < 0.05 &&
          controls.target.distanceTo(goalTarget.current) < 0.05
        ) {
          flyingRef.current = false;
        }
      } else {
        // Acompanha o planeta enquanto ele orbita, permitindo orbitar livremente ao redor dele
        const move = live.clone().sub(controls.target);
        camera.position.add(move);
        controls.target.copy(live);
      }
      controls.update();
    } else if (flyingRef.current) {
      camera.position.lerp(overviewPos.current, k);
      controls.target.lerp(overviewTarget.current, k);
      controls.update();
      if (
        camera.position.distanceTo(overviewPos.current) < 0.05 &&
        controls.target.distanceTo(overviewTarget.current) < 0.05
      ) {
        flyingRef.current = false;
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.52} color="#D8E8FF" />
      <directionalLight
        position={[-14, 4, 8]}
        intensity={1.55}
        color="#FFF5E4"
      />
      <hemisphereLight args={["#DCEBFF", "#061024", 0.38]} />
      <Stars
        radius={140}
        depth={65}
        count={liteMode ? 500 : 1200}
        factor={2.6}
        saturation={0.15}
        fade
        speed={reducedMotion ? 0 : 0.14}
      />

      <ShowcaseSun
        isSelected={selectedBodyId === "sol"}
        onSelect={() => onSelectBody("sol")}
        reducedMotion={reducedMotion}
        liteMode={liteMode}
      />

      {PLANETS.map((planet) => (
        <ShowcasePlanetNode
          key={planet.id}
          planet={planet}
          isSelected={selectedBodyId === planet.id}
          orbitAnimating={orbitAnimating}
          onSelect={() => onSelectBody(planet.id)}
          positionsRef={positionsRef}
          reducedMotion={reducedMotion}
          liteMode={liteMode}
        />
      ))}

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.07}
        minDistance={2.4}
        maxDistance={42}
        onStart={() => {
          flyingRef.current = false;
        }}
      />
    </>
  );
}

// ============================================================================
// 2. MODO CAMADAS DA TERRA 3D — CORTE INCANDESCENTE DE 90° (TELA 3 DA REFERÊNCIA)
// ============================================================================

function createCutawayCrossSectionTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const cx = size / 2;
  const cy = size / 2;
  const R = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
  // Núcleo interno (0 -> 0.24)
  grad.addColorStop(0.0, "#FFFCE6");
  grad.addColorStop(0.22, "#FFE074");
  // Núcleo externo (0.24 -> 0.54)
  grad.addColorStop(0.25, "#FF9E2C");
  grad.addColorStop(0.52, "#E85B1A");
  // Manto (0.54 -> 0.94)
  grad.addColorStop(0.55, "#B82914");
  grad.addColorStop(0.92, "#7C170E");
  // Crosta azul fina (0.94 -> 1.0)
  grad.addColorStop(0.95, "#1E4B8F");
  grad.addColorStop(1.0, "#3898FF");

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function EarthCutawayWorld({
  activeLayerId,
  onSelectLayer,
  reducedMotion,
  liteMode,
}: {
  activeLayerId: EarthCoreLayerId;
  onSelectLayer: (id: EarthCoreLayerId) => void;
  reducedMotion: boolean;
  liteMode: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [earthMap, cloudMap] = useTexture(
    ["/textures/earth.jpg", "/textures/earth_clouds.jpg"],
    (textures) => {
      const list = Array.isArray(textures) ? textures : [textures];
      list.forEach((t, idx) => {
        if (idx === 0) t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
      });
    }
  );

  const crossTex = useMemo(() => createCutawayCrossSectionTexture(), []);
  useEffect(() => {
    return () => {
      crossTex?.dispose();
    };
  }, [crossTex]);

  const innerCoreMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: LAYER_INTERIOR_VERTEX_SHADER,
        fragmentShader: LAYER_INTERIOR_FRAGMENT_SHADER,
        uniforms: {
          uBaseColor: { value: new THREE.Color("#FFE484") },
          uAccentColor: { value: new THREE.Color("#FFFDF0") },
          uTime: { value: 0 },
          uMode: { value: 0 },
          uHighlight: { value: 0 },
        },
      }),
    []
  );

  const outerCoreMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: LAYER_INTERIOR_VERTEX_SHADER,
        fragmentShader: LAYER_INTERIOR_FRAGMENT_SHADER,
        side: THREE.DoubleSide,
        uniforms: {
          uBaseColor: { value: new THREE.Color("#E85D1A") },
          uAccentColor: { value: new THREE.Color("#FFB838") },
          uTime: { value: 0 },
          uMode: { value: 1 },
          uHighlight: { value: 0 },
        },
      }),
    []
  );

  const mantleMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: LAYER_INTERIOR_VERTEX_SHADER,
        fragmentShader: LAYER_INTERIOR_FRAGMENT_SHADER,
        side: THREE.DoubleSide,
        uniforms: {
          uBaseColor: { value: new THREE.Color("#8B1C11") },
          uAccentColor: { value: new THREE.Color("#E04819") },
          uTime: { value: 0 },
          uMode: { value: 2 },
          uHighlight: { value: 0 },
        },
      }),
    []
  );

  const atmoMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EARTH_ATMO_VERTEX_SHADER,
        fragmentShader: EARTH_ATMO_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uSunDir: { value: new THREE.Vector3(-0.7, 0.55, 0.45).normalize() },
        },
      }),
    []
  );

  const matsRef = useRef<{
    inner: THREE.ShaderMaterial;
    outer: THREE.ShaderMaterial;
    mantle: THREE.ShaderMaterial;
  } | null>(null);

  useEffect(() => {
    matsRef.current = {
      inner: innerCoreMat,
      outer: outerCoreMat,
      mantle: mantleMat,
    };
    return () => {
      matsRef.current = null;
      innerCoreMat.dispose();
      outerCoreMat.dispose();
      mantleMat.dispose();
      atmoMat.dispose();
    };
  }, [innerCoreMat, outerCoreMat, mantleMat, atmoMat]);

  useEffect(() => {
    if (!matsRef.current) return;
    matsRef.current.inner.uniforms.uHighlight.value =
      activeLayerId === "terra-nucleo-interno" ? 1 : 0;
    matsRef.current.outer.uniforms.uHighlight.value =
      activeLayerId === "terra-nucleo-externo" ? 1 : 0;
    matsRef.current.mantle.uniforms.uHighlight.value =
      activeLayerId === "terra-manto" ? 1 : 0;
  }, [activeLayerId]);

  useFrame((state, delta) => {
    const t = reducedMotion ? 8 : state.clock.getElapsedTime();
    if (matsRef.current) {
      matsRef.current.inner.uniforms.uTime.value = t;
      matsRef.current.outer.uniforms.uTime.value = t;
      matsRef.current.mantle.uniforms.uTime.value = t;
    }
    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.y =
        Math.sin(state.clock.getElapsedTime() * 0.35) * 0.05;
      void delta;
    }
  });

  const segs = liteMode ? 32 : 48;
  // Cunha aberta de 90° voltada diretamente para FRENTE-DIREITA (phi ∈ [0.46π, 0.96π], igual à Tela 3)
  const phiStart = Math.PI * 0.96;
  const phiLength = Math.PI * 1.5;

  // Semicírculo vertical para fechar as duas paredes da cunha cortada
  const semiDiskGeo = useMemo(
    () => new THREE.CircleGeometry(1.0, 64, -Math.PI / 2, Math.PI),
    []
  );
  useEffect(() => {
    return () => semiDiskGeo.dispose();
  }, [semiDiskGeo]);

  return (
    <>
      <ambientLight intensity={0.55} color="#DCEBFF" />
      <directionalLight position={[-6, 5, 6]} intensity={2.1} color="#FFF8EC" />
      <pointLight
        position={[0.5, 0.1, 1.4]}
        intensity={2.8}
        distance={9}
        color="#FF9A3C"
      />
      <Stars
        radius={110}
        depth={50}
        count={liteMode ? 900 : 2000}
        factor={2.4}
        fade
        speed={0}
      />

      <group
        ref={groupRef}
        position={[-2.05, -0.24, 0]}
        scale={1.86}
        rotation={[0.2, 0, 0]}
      >
        {/* 1. Núcleo Interno incandescente (esfera inteira brilhando no centro da cunha!) */}
        <mesh
          material={innerCoreMat}
          scale={activeLayerId === "terra-nucleo-interno" ? 0.29 : 0.26}
          onClick={(e) => {
            e.stopPropagation();
            onSelectLayer("terra-nucleo-interno");
          }}
        >
          <sphereGeometry args={[1, segs, segs]} />
        </mesh>

        {/* 2. Núcleo Externo fundido */}
        <mesh
          material={outerCoreMat}
          onClick={(e) => {
            e.stopPropagation();
            onSelectLayer("terra-nucleo-externo");
          }}
        >
          <sphereGeometry args={[0.54, segs, segs, phiStart, phiLength]} />
        </mesh>

        {/* 3. Manto rochoso quente */}
        <mesh
          material={mantleMat}
          onClick={(e) => {
            e.stopPropagation();
            onSelectLayer("terra-manto");
          }}
        >
          <sphereGeometry args={[0.94, segs, segs, phiStart, phiLength]} />
        </mesh>

        {/* 4. Crosta & Oceanos fotorealistas + camada de nuvens */}
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            onSelectLayer("terra-crosta");
          }}
        >
          <sphereGeometry args={[1.0, segs, segs, phiStart, phiLength]} />
          <meshStandardMaterial
            map={earthMap}
            roughness={0.72}
            metalness={0.06}
            side={THREE.DoubleSide}
          />
        </mesh>

        {!liteMode && (
          <mesh>
            <sphereGeometry args={[1.012, segs, segs, phiStart, phiLength]} />
            <meshStandardMaterial
              map={cloudMap}
              alphaMap={cloudMap}
              transparent
              opacity={0.45}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Paredes planas da cunha cortada exibindo o gradiente térmico concêntrico */}
        {crossTex && (
          <>
            <mesh
              geometry={semiDiskGeo}
              rotation={[0, phiStart + Math.PI, 0]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectLayer("terra-manto");
              }}
            >
              <meshBasicMaterial map={crossTex} side={THREE.DoubleSide} />
            </mesh>
            <mesh
              geometry={semiDiskGeo}
              rotation={[0, phiStart + phiLength + Math.PI, 0]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectLayer("terra-nucleo-externo");
              }}
            >
              <meshBasicMaterial map={crossTex} side={THREE.DoubleSide} />
            </mesh>
          </>
        )}

        {/* Halo atmosférico azul */}
        {!liteMode && (
          <mesh material={atmoMat} scale={1.09}>
            <sphereGeometry args={[1, 56, 56]} />
          </mesh>
        )}
      </group>

      <OrbitControls
        enableDamping
        dampingFactor={0.07}
        minDistance={4.2}
        maxDistance={12}
      />
    </>
  );
}

// ============================================================================
// 3. MODO CONSTELAÇÕES 3D (TELA 4 DA REFERÊNCIA)
// ============================================================================

function createStarGlowTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.2, "rgba(185, 225, 255, 0.9)");
  grad.addColorStop(0.48, "rgba(77, 166, 255, 0.32)");
  grad.addColorStop(1, "rgba(77, 166, 255, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function ConstellationsWorld({
  selectedConstellationId,
  onSelectConstellation,
  showLines,
  showNames,
  reducedMotion,
}: {
  selectedConstellationId: string;
  onSelectConstellation: (id: string) => void;
  showLines: boolean;
  showNames: boolean;
  reducedMotion: boolean;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();
  const [hoveredStarId, setHoveredStarId] = useState<string | null>(null);
  const sphereRadius = 42;

  const starGlowTex = useMemo(() => createStarGlowTexture(), []);
  useEffect(() => {
    return () => {
      starGlowTex?.dispose();
    };
  }, [starGlowTex]);

  const constellationGeometries = useMemo(() => {
    return CONSTELLATIONS.map((c) => {
      const pts = c.stars.map((s) =>
        celestialToSphere3D(s.raHours, s.decDeg, sphereRadius)
      );
      const center = pts
        .reduce(
          (acc, [x, y, z]) => acc.add(new THREE.Vector3(x, y, z)),
          new THREE.Vector3()
        )
        .divideScalar(pts.length)
        .normalize()
        .multiplyScalar(sphereRadius);

      return { data: c, pts, center };
    });
  }, []);

  const camGoalPos = useRef(new THREE.Vector3());
  const camGoalTarget = useRef(new THREE.Vector3());
  const camFlying = useRef(false);

  useEffect(() => {
    const found = constellationGeometries.find(
      (c) => c.data.id === selectedConstellationId
    );
    if (!found) return;
    const dir = found.center.clone().normalize();
    camGoalPos.current.copy(dir.clone().multiplyScalar(-9.5));
    camGoalTarget.current.copy(dir.clone().multiplyScalar(18));
    camFlying.current = true;
  }, [selectedConstellationId, constellationGeometries]);

  // Voo suave da câmera até a constelação escolhida
  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls || !camFlying.current) return;
    const k = reducedMotion ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 3.2);
    camera.position.lerp(camGoalPos.current, k);
    controls.target.lerp(camGoalTarget.current, k);
    controls.update();
    if (
      camera.position.distanceTo(camGoalPos.current) < 0.05 &&
      controls.target.distanceTo(camGoalTarget.current) < 0.05
    ) {
      camFlying.current = false;
    }
  });

  return (
    <>
      <ambientLight intensity={0.85} />
      <Stars
        radius={85}
        depth={35}
        count={2000}
        factor={2.5}
        saturation={0.2}
        fade
        speed={reducedMotion ? 0 : 0.08}
      />

      <mesh>
        <sphereGeometry args={[sphereRadius + 1.2, 24, 16]} />
        <meshBasicMaterial
          color="#1D3866"
          wireframe
          transparent
          opacity={0.1}
        />
      </mesh>

      {constellationGeometries.map(({ data, pts, center }) => {
        const active = data.id === selectedConstellationId;
        return (
          <group key={data.id}>
            {showLines &&
              data.lines.map(([a, b], idx) => (
                <Line
                  key={`${data.id}-line-${idx}`}
                  points={[pts[a], pts[b]]}
                  color={active ? "#5CE1E6" : "#26487D"}
                  lineWidth={active ? 1.9 : 0.95}
                  transparent
                  opacity={active ? 0.92 : 0.36}
                />
              ))}

            {data.stars.map((star, idx) => {
              const starSize = Math.max(
                0.24,
                (3.8 - Math.min(3.5, Math.max(-1.5, star.mag))) *
                  (active ? 0.18 : 0.12)
              );
              const isStarHovered = hoveredStarId === star.id;
              return (
                <group key={star.id} position={pts[idx]}>
                  {starGlowTex && (
                    <sprite
                      scale={[
                        starSize * (isStarHovered ? 13 : active ? 10 : 6.5),
                        starSize * (isStarHovered ? 13 : active ? 10 : 6.5),
                        1,
                      ]}
                    >
                      <spriteMaterial
                        map={starGlowTex}
                        color={star.colorHex}
                        transparent
                        opacity={isStarHovered ? 1 : active ? 0.92 : 0.55}
                        blending={THREE.AdditiveBlending}
                        depthWrite={false}
                      />
                    </sprite>
                  )}

                  <mesh
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectConstellation(data.id);
                    }}
                    onPointerOver={(e) => {
                      e.stopPropagation();
                      setHoveredStarId(star.id);
                      document.body.style.cursor = "pointer";
                    }}
                    onPointerOut={(e) => {
                      e.stopPropagation();
                      setHoveredStarId((prev) =>
                        prev === star.id ? null : prev
                      );
                      document.body.style.cursor = "auto";
                    }}
                  >
                    <sphereGeometry args={[starSize * 1.15, 16, 16]} />
                    <meshBasicMaterial color="#FFFFFF" />
                  </mesh>

                  {isStarHovered && showNames && (
                    <Html
                      position={[0, starSize + 1.15, 0]}
                      center
                      zIndexRange={[15, 0]}
                    >
                      <span className="rounded-full border border-cosmos-accent/60 bg-cosmos-bg/92 px-2.5 py-0.5 font-mono text-[10px] whitespace-nowrap text-cosmos-text">
                        {star.name}{" "}
                        <span className="text-cosmos-cold">
                          mag {star.mag.toFixed(1)}
                        </span>
                      </span>
                    </Html>
                  )}
                </group>
              );
            })}

            {showNames && (
              <Html
                position={[center.x, center.y + 3.6, center.z]}
                center
                zIndexRange={[15, 0]}
                style={{ pointerEvents: "auto" }}
              >
                <button
                  type="button"
                  onClick={() => onSelectConstellation(data.id)}
                  className={`rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-medium whitespace-nowrap transition-colors ${
                    active
                      ? "border-cosmos-accent bg-cosmos-cta/35 text-cosmos-text"
                      : "border-cosmos-border bg-cosmos-bg/75 text-cosmos-text-muted hover:border-cosmos-accent/60 hover:text-cosmos-text"
                  }`}
                >
                  {data.namePt}
                </button>
              </Html>
            )}
          </group>
        );
      })}

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        minDistance={4}
        maxDistance={24}
      />
    </>
  );
}

// ============================================================================
// 4. MODO ASTRONAUTA 3D SOBRE O HORIZONTE AZUL DA TERRA (TELA 5 DA REFERÊNCIA)
// ============================================================================

function AstronautEarthHorizon({ reducedMotion }: { reducedMotion: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [dayMap, cloudMap] = useTexture(
    ["/textures/earth.jpg", "/textures/earth_clouds.jpg"],
    (textures) => {
      const list = Array.isArray(textures) ? textures : [textures];
      list.forEach((t, idx) => {
        if (idx === 0) t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        t.wrapS = THREE.RepeatWrapping;
      });
    }
  );

  const earthMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EARTH_REAL_VERTEX_SHADER,
        fragmentShader: EARTH_REAL_FRAGMENT_SHADER,
        uniforms: {
          uDayMap: { value: dayMap },
          uCloudMap: { value: cloudMap },
          uTime: { value: 14 },
          uSunDir: { value: new THREE.Vector3(0.25, 0.86, 0.44).normalize() },
          uHighlight: { value: 0.25 },
        },
      }),
    [dayMap, cloudMap]
  );

  const atmoMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EARTH_ATMO_VERTEX_SHADER,
        fragmentShader: EARTH_ATMO_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uSunDir: { value: new THREE.Vector3(0.25, 0.86, 0.44).normalize() },
        },
      }),
    []
  );

  const earthMatRef = useRef<THREE.ShaderMaterial | null>(null);

  useEffect(() => {
    earthMatRef.current = earthMat;
    return () => {
      earthMatRef.current = null;
      earthMat.dispose();
      atmoMat.dispose();
    };
  }, [earthMat, atmoMat]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    if (earthMatRef.current) {
      earthMatRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
    }
    if (meshRef.current) {
      meshRef.current.rotation.y += Math.min(delta, 0.05) * 0.014;
    }
  });

  return (
    <group position={[1.4, -10.4, -4.5]} scale={10.2}>
      <mesh ref={meshRef} material={earthMat} rotation={[0.3, 1.35, 0]}>
        <sphereGeometry args={[1, 64, 64]} />
      </mesh>
      <mesh material={atmoMat} scale={1.06}>
        <sphereGeometry args={[1, 56, 56]} />
      </mesh>
    </group>
  );
}

function AstronautNavigatorWorld({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  const astroGroupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!astroGroupRef.current || reducedMotion) return;
    const t = state.clock.getElapsedTime();
    const { x: px, y: py } = state.pointer;
    // Flutuação em gravidade zero + resposta suave ao mouse (parallax)
    const g = astroGroupRef.current;
    g.position.y +=
      (-0.04 + Math.sin(t * 0.9) * 0.11 + py * 0.18 - g.position.y) * 0.06;
    g.position.x += (0.82 + px * 0.25 - g.position.x) * 0.06;
    g.rotation.z += (-0.22 + Math.sin(t * 0.65) * 0.05 - g.rotation.z) * 0.08;
    g.rotation.y +=
      (-0.4 + Math.cos(t * 0.5) * 0.08 + px * 0.35 - g.rotation.y) * 0.06;
    g.rotation.x += (0.14 - py * 0.14 - g.rotation.x) * 0.06;
  });

  return (
    <>
      <SpaceStudioEnvironment />
      <ambientLight intensity={0.45} color="#D8E8FF" />
      <directionalLight
        position={[-5, 6, 7]}
        intensity={2.65}
        color="#FFF9EE"
      />
      <directionalLight
        position={[4, -4, 3]}
        intensity={1.55}
        color="#4DA6FF"
      />

      <Stars
        radius={95}
        depth={40}
        count={2200}
        factor={2.5}
        fade
        speed={reducedMotion ? 0 : 0.12}
      />

      <AstronautEarthHorizon reducedMotion={reducedMotion} />

      {/* Astronauta EVA da NASA em destaque no centro-direita (igual à Tela 5) */}
      <group
        ref={astroGroupRef}
        position={[0.82, -0.04, 0.45]}
        rotation={[0.14, -0.4, -0.22]}
      >
        <StylizedAstronaut3D
          scale={1.82}
          jetpackActive={!reducedMotion}
          reducedMotion={reducedMotion}
        />
      </group>

      <OrbitControls
        enableDamping
        dampingFactor={0.07}
        minDistance={3.4}
        maxDistance={12}
      />
    </>
  );
}

// ============================================================================
// SINCRONIZAÇÃO DE CÂMERA ENTRE OS 4 MODOS
// ============================================================================

function ModeCameraSync({ mode }: { mode: ExplorerMode }) {
  const { camera } = useThree();
  useEffect(() => {
    if (mode === "sistema-solar") {
      camera.position.set(0.5, 7.5, 21);
      camera.lookAt(-3, 0, 1.5);
    } else if (mode === "camadas") {
      camera.position.set(0, 0.4, 7.6);
      camera.lookAt(0, -0.1, 0);
    } else if (mode === "astronauta") {
      camera.position.set(0, 0.45, 6.6);
      camera.lookAt(0.2, -0.05, 0);
    }
  }, [mode, camera]);
  return null;
}

export function CosmosExplorerScene(props: CosmosExplorerSceneProps) {
  return (
    <Canvas
      dpr={props.liteMode ? [0.75, 1] : [1, 1.25]}
      frameloop={props.paused ? "never" : "always"}
      camera={{ position: [0.8, 1.2, 16.2], fov: 42, near: 0.1, far: 300 }}
      gl={{
        antialias: !props.liteMode,
        alpha: false,
        powerPreference: "high-performance",
        outputColorSpace: THREE.SRGBColorSpace,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      aria-label="Simulador 3D interativo do Cosmos: Sistema Solar, Camadas da Terra, Constelações e Astronauta 3D"
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          props.onWebglError();
        });
      }}
    >
      <color attach="background" args={[COSMOS_COLORS.night]} />
      <ModeCameraSync mode={props.mode} />
      <Suspense fallback={null}>
        {props.mode === "sistema-solar" && (
          <SolarSystemExplorerWorld
            selectedBodyId={props.selectedBodyId}
            onSelectBody={props.onSelectBody}
            orbitAnimating={props.orbitAnimating}
            cameraZoomFocused={props.cameraZoomFocused}
            reducedMotion={props.reducedMotion}
            liteMode={props.liteMode}
          />
        )}
        {props.mode === "camadas" && (
          <EarthCutawayWorld
            activeLayerId={props.activeLayerId}
            onSelectLayer={props.onSelectLayer}
            reducedMotion={props.reducedMotion}
            liteMode={props.liteMode}
          />
        )}
        {props.mode === "constelacoes" && (
          <ConstellationsWorld
            selectedConstellationId={props.selectedConstellationId}
            onSelectConstellation={props.onSelectConstellation}
            showLines={props.showConstellationLines}
            showNames={props.showConstellationNames}
            reducedMotion={props.reducedMotion}
          />
        )}
        {props.mode === "astronauta" && (
          <AstronautNavigatorWorld reducedMotion={props.reducedMotion} />
        )}
      </Suspense>
    </Canvas>
  );
}

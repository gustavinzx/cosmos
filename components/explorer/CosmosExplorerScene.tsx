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
import {
  PLANET_LAYERS_CATALOG,
  type ExplorerBodyId,
} from "@/lib/solar/planet-layers";
import { PLANETS, SUN_CONFIG, type PlanetData } from "@/lib/solar/planets";

export type ExplorerMode =
  "sistema-solar" | "camadas" | "constelacoes" | "astronauta";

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
    id: "sistema-solar",
    label: "Sistema Solar 3D",
    subtitle: "Sol clicável + 8 planetas em alta resolução",
    targetMode: "sistema-solar",
    position: [-3.4, 0.9, -1.2],
    color: "#F4B860",
  },
  {
    id: "camadas",
    label: "Camadas dos Planetas",
    subtitle: "Corte 3D do núcleo até a exosfera",
    targetMode: "camadas",
    position: [3.2, 1.1, -1.0],
    color: "#5CE1E6",
  },
  {
    id: "constelacoes",
    label: "Constelações 3D",
    subtitle: "Céu noturno real com estrelas IAU",
    targetMode: "constelacoes",
    position: [0, 2.5, -2.8],
    color: "#7AA8FF",
  },
  {
    id: "vizinhanca",
    label: "Vizinhança Estelar",
    subtitle: "Estrelas e exoplanetas em coordenadas ICRS",
    href: "/universo/vizinhanca",
    position: [-3.0, -1.3, 1.4],
    color: "#4CE0A8",
  },
  {
    id: "galaxias",
    label: "Galáxias",
    subtitle: "Via Láctea, Andrômeda e Grupo Local",
    href: "/universo/galaxias",
    position: [3.1, -1.2, 1.3],
    color: "#F4B860",
  },
  {
    id: "missoes",
    label: "Missões 3D NASA",
    subtitle: "Modelos GLB oficiais sob demanda",
    href: "/universo/missoes",
    position: [0, -2.0, -2.0],
    color: "#5CE1E6",
  },
] as const;

export interface CosmosExplorerSceneProps {
  mode: ExplorerMode;
  selectedBodyId: ExplorerBodyId | null;
  onSelectBody: (id: ExplorerBodyId | null) => void;
  activeLayerId: string | null;
  onSelectLayer: (id: string) => void;
  cutawayOpen: boolean;
  explodedLayers?: boolean;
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
// 1. MODO SISTEMA SOLAR (SOL CLICÁVEL + PLANETAS ALTA RESOLUÇÃO)
// ============================================================================

function ClickableSun({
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
          uActivity: { value: 0.42 },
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
          uActivity: { value: 0.42 },
          uHasCme: { value: 0.25 },
        },
      }),
    []
  );

  useEffect(() => {
    surfaceMat.uniforms.uLiteMode.value = liteMode ? 1 : 0;
  }, [liteMode, surfaceMat]);

  useEffect(() => {
    return () => {
      surfaceMat.dispose();
      coronaMat.dispose();
    };
  }, [surfaceMat, coronaMat]);

  useFrame((state, delta) => {
    const t = reducedMotion ? 10 : state.clock.getElapsedTime();
    surfaceMat.uniforms.uTime.value = t;
    coronaMat.uniforms.uTime.value = t;
    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.y += Math.min(delta, 0.05) * 0.04;
    }
    if (coronaRef.current) {
      coronaRef.current.quaternion.copy(camera.quaternion);
    }
  });

  const segs = liteMode ? 32 : 64;

  return (
    <group position={[0, 0, 0]}>
      <mesh
        ref={meshRef}
        scale={SUN_CONFIG.visualRadius}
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
        <sphereGeometry args={[1, segs, segs]} />
      </mesh>

      {/* Anel discreto apenas em hover antes do foco (nunca corta o astro quando focado) */}
      {hovered && !isSelected && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry
            args={[
              SUN_CONFIG.visualRadius * 1.16,
              SUN_CONFIG.visualRadius * 1.21,
              64,
            ]}
          />
          <meshBasicMaterial
            color="#F4B860"
            transparent
            opacity={0.65}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {!liteMode && (
        <mesh ref={coronaRef} material={coronaMat} scale={9.4}>
          <planeGeometry args={[1, 1]} />
        </mesh>
      )}

      <pointLight
        position={[0, 0, 0]}
        intensity={2.75}
        distance={0}
        decay={0}
        color="#FFFDF8"
      />

      {hovered && !isSelected && (
        <Html position={[0, SUN_CONFIG.visualRadius + 0.65, 0]} center>
          <span className="rounded-tag border border-cosmos-cyan/60 bg-cosmos-bg/90 px-2 py-0.5 font-mono text-[11px] whitespace-nowrap text-cosmos-text">
            Sol · Estrela G2V (clique)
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
    scale: 1.085,
  },
  marte: {
    color: [0.88, 0.5, 0.34],
    intensity: 0.42,
    power: 3.3,
    scale: 1.075,
  },
  jupiter: {
    color: [0.91, 0.8, 0.64],
    intensity: 0.34,
    power: 3.4,
    scale: 1.065,
  },
  saturno: {
    color: [0.93, 0.84, 0.64],
    intensity: 0.32,
    power: 3.5,
    scale: 1.065,
  },
  urano: {
    color: [0.49, 0.89, 0.96],
    intensity: 0.48,
    power: 3.0,
    scale: 1.08,
  },
  netuno: {
    color: [0.29, 0.55, 1.0],
    intensity: 0.52,
    power: 3.0,
    scale: 1.08,
  },
};

function ExplorerEarthShader({
  radius,
  segs,
  liteMode,
  reducedMotion,
  earthPosRef,
}: {
  radius: number;
  segs: number;
  liteMode: boolean;
  reducedMotion: boolean;
  earthPosRef: React.MutableRefObject<THREE.Vector3>;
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
          uSunDir: { value: new THREE.Vector3(-1, 0, 0) },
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
          uSunDir: { value: new THREE.Vector3(-1, 0, 0) },
        },
      }),
    []
  );

  useEffect(() => {
    return () => {
      earthMat.dispose();
      atmoMat.dispose();
    };
  }, [earthMat, atmoMat]);

  const sunVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const t = reducedMotion ? 20 : state.clock.getElapsedTime();
    earthMat.uniforms.uTime.value = t;
    sunVec.copy(earthPosRef.current).multiplyScalar(-1).normalize();
    (earthMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunVec);
    (atmoMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunVec);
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
        <mesh scale={radius * 1.095} material={atmoMat}>
          <sphereGeometry args={[1, segs, segs]} />
        </mesh>
      )}
    </group>
  );
}

function ExplorerTexturedPlanet({
  planet,
  segs,
  liteMode,
  reducedMotion,
  planetPosRef,
}: {
  planet: PlanetData;
  segs: number;
  liteMode: boolean;
  reducedMotion: boolean;
  planetPosRef: React.MutableRefObject<THREE.Vector3>;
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
        uSunDir: { value: new THREE.Vector3(-1, 0, 0) },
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

  const sunVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.y +=
        Math.min(delta, 0.05) * planet.rotationSpeed;
    }
    if (atmoMat) {
      sunVec.copy(planetPosRef.current).multiplyScalar(-1).normalize();
      (atmoMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunVec);
    }
  });

  return (
    <group>
      <mesh ref={meshRef} scale={planet.visualRadius}>
        <sphereGeometry args={[1, segs, segs]} />
        <meshStandardMaterial
          map={tex}
          bumpMap={isRocky && !liteMode ? tex : undefined}
          bumpScale={planet.id === "mercurio" ? 0.026 : 0.022}
          roughness={isRocky ? 0.92 : 0.78}
          metalness={0.02}
        />
      </mesh>
      {atmoMat && atmoSpec && !liteMode && (
        <mesh scale={planet.visualRadius * atmoSpec.scale} material={atmoMat}>
          <sphereGeometry args={[1, Math.min(segs, 56), Math.min(segs, 56)]} />
        </mesh>
      )}
    </group>
  );
}

function ExplorerSaturnRing({ planet }: { planet: PlanetData }) {
  const ring = planet.ring;
  const ringTex = useTexture(
    ring ? ring.texture : "/textures/mercury.jpg",
    (t) => {
      if (!Array.isArray(t)) t.colorSpace = THREE.SRGBColorSpace;
    }
  );

  const geo = useMemo(() => {
    if (!ring) return null;
    const g = new THREE.RingGeometry(ring.innerRadius, ring.outerRadius, 96);
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    const v3 = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v3.fromBufferAttribute(pos, i);
      const u =
        (v3.length() - ring.innerRadius) /
        (ring.outerRadius - ring.innerRadius);
      uv.setXY(i, u, 0.5);
    }
    uv.needsUpdate = true;
    return g;
  }, [ring]);

  useEffect(() => {
    return () => {
      geo?.dispose();
    };
  }, [geo]);

  if (!ring || !geo) return null;

  return (
    <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]}>
      <meshStandardMaterial
        map={ringTex}
        transparent
        opacity={0.92}
        side={THREE.DoubleSide}
        roughness={0.88}
        depthWrite={false}
      />
    </mesh>
  );
}

function ExplorerPlanetOrbiter({
  planet,
  isSelected,
  hasSelection,
  onSelect,
  positionsRef,
  reducedMotion,
  liteMode,
}: {
  planet: PlanetData;
  isSelected: boolean;
  hasSelection: boolean;
  onSelect: () => void;
  positionsRef: React.MutableRefObject<Map<ExplorerBodyId, THREE.Vector3>>;
  reducedMotion: boolean;
  liteMode: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const angleRef = useRef(planet.initialAngle);
  const posRef = useRef(
    new THREE.Vector3(
      Math.cos(planet.initialAngle) * planet.visualDistance,
      0,
      Math.sin(planet.initialAngle) * planet.visualDistance
    )
  );
  const [hovered, setHovered] = useState(false);

  const orbitPts = useMemo(() => {
    const pts: Array<[number, number, number]> = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      pts.push([
        Math.cos(a) * planet.visualDistance,
        0,
        Math.sin(a) * planet.visualDistance,
      ]);
    }
    return pts;
  }, [planet.visualDistance]);

  useEffect(() => {
    positionsRef.current.set(planet.id, posRef.current.clone());
  }, [planet.id, positionsRef]);

  useFrame((_, delta) => {
    if (!reducedMotion) {
      angleRef.current += Math.min(delta, 0.05) * planet.orbitalSpeed * 0.28;
    }
    const x = Math.cos(angleRef.current) * planet.visualDistance;
    const z = Math.sin(angleRef.current) * planet.visualDistance;
    posRef.current.set(x, 0, z);
    if (groupRef.current) groupRef.current.position.set(x, 0, z);
    const tracked = positionsRef.current.get(planet.id);
    if (tracked) tracked.set(x, 0, z);
    else positionsRef.current.set(planet.id, new THREE.Vector3(x, 0, z));
  });

  const segs = liteMode ? 36 : 96;
  const hitRadius = Math.max(planet.visualRadius * 1.4, 0.65);

  return (
    <group>
      <Line
        points={orbitPts}
        color={isSelected || hovered ? "#F4B860" : "#273C63"}
        lineWidth={isSelected || hovered ? 1.4 : 0.85}
        transparent
        opacity={isSelected || hovered ? 0.9 : hasSelection ? 0.14 : 0.55}
      />

      <group
        ref={groupRef}
        position={[
          Math.cos(planet.initialAngle) * planet.visualDistance,
          0,
          Math.sin(planet.initialAngle) * planet.visualDistance,
        ]}
      >
        <group rotation={[0, 0, THREE.MathUtils.degToRad(planet.axialTiltDeg)]}>
          <mesh
            scale={hitRadius}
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
            <sphereGeometry args={[1, 14, 14]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>

          {planet.id === "terra" ? (
            <ExplorerEarthShader
              radius={planet.visualRadius}
              segs={segs}
              liteMode={liteMode}
              reducedMotion={reducedMotion}
              earthPosRef={posRef}
            />
          ) : (
            <ExplorerTexturedPlanet
              planet={planet}
              segs={segs}
              liteMode={liteMode}
              reducedMotion={reducedMotion}
              planetPosRef={posRef}
            />
          )}

          {planet.ring && <ExplorerSaturnRing planet={planet} />}

          {/* Sem anel 3D quando o planeta está focado (nunca corta Terra nem anéis de Saturno) */}
          {hovered && !isSelected && !planet.ring && (
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry
                args={[
                  planet.visualRadius * 1.25,
                  planet.visualRadius * 1.31,
                  48,
                ]}
              />
              <meshBasicMaterial
                color="#F4B860"
                transparent
                opacity={0.62}
                side={THREE.DoubleSide}
              />
            </mesh>
          )}
        </group>

        {hovered && !isSelected && (
          <Html position={[0, planet.visualRadius + 0.55, 0]} center>
            <span className="rounded-tag border border-cosmos-accent/65 bg-cosmos-bg/92 px-2 py-0.5 font-mono text-[11px] whitespace-nowrap text-cosmos-text">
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
  reducedMotion,
  liteMode,
}: {
  selectedBodyId: ExplorerBodyId | null;
  onSelectBody: (id: ExplorerBodyId | null) => void;
  reducedMotion: boolean;
  liteMode: boolean;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const positionsRef = useRef<Map<ExplorerBodyId, THREE.Vector3>>(
    new Map([["sol", new THREE.Vector3(0, 0, 0)]])
  );
  const prevTargetRef = useRef(new THREE.Vector3(0, 0, 0));
  const lastSelectedRef = useRef<ExplorerBodyId | null>(null);
  const { camera } = useThree();

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const dt = Math.min(delta, 0.05);

    if (selectedBodyId !== lastSelectedRef.current) {
      lastSelectedRef.current = selectedBodyId;
      if (!selectedBodyId) {
        camera.position.set(0, 15.5, 29.5);
        controls.target.set(0, 0, 0);
        prevTargetRef.current.set(0, 0, 0);
        controls.update();
      } else {
        const targetPos =
          positionsRef.current.get(selectedBodyId) ??
          new THREE.Vector3(0, 0, 0);
        const radius =
          selectedBodyId === "sol"
            ? SUN_CONFIG.visualRadius
            : (PLANETS.find((p) => p.id === selectedBodyId)?.visualRadius ??
              0.6);
        const dist = Math.max(radius * 3.8, 2.2);
        camera.position.set(
          targetPos.x + dist * 0.72,
          targetPos.y + dist * 0.45,
          targetPos.z + dist * 0.82
        );
        controls.target.copy(targetPos);
        prevTargetRef.current.copy(targetPos);
        controls.update();
      }
      return;
    }

    if (selectedBodyId) {
      const livePos =
        positionsRef.current.get(selectedBodyId) ?? new THREE.Vector3(0, 0, 0);
      const step = reducedMotion ? 1 : Math.min(1, dt * 6);
      const move = livePos
        .clone()
        .sub(prevTargetRef.current)
        .multiplyScalar(step);
      camera.position.add(move);
      controls.target.lerp(livePos, step);
      prevTargetRef.current.copy(controls.target);
      controls.update();
    }
  });

  return (
    <>
      <ambientLight intensity={0.48} color="#D4E4FF" />
      <hemisphereLight args={["#DCEBFF", "#0A1428", 0.35]} />
      <Stars
        radius={160}
        depth={70}
        count={liteMode ? 1100 : 2800}
        factor={2.8}
        saturation={0.12}
        fade
        speed={reducedMotion ? 0 : 0.18}
      />

      <ClickableSun
        isSelected={selectedBodyId === "sol"}
        onSelect={() => onSelectBody("sol")}
        reducedMotion={reducedMotion}
        liteMode={liteMode}
      />

      {PLANETS.map((planet) => (
        <ExplorerPlanetOrbiter
          key={planet.id}
          planet={planet}
          isSelected={selectedBodyId === planet.id}
          hasSelection={selectedBodyId !== null}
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
        minDistance={1.4}
        maxDistance={85}
      />
    </>
  );
}

// ============================================================================
// 2. MODO CAMADAS 3D (CORTE TRANSVERSAL INTERATIVO DE CADA PLANETA E DO SOL)
// ============================================================================

const BODY_TEXTURE_MAP: Record<ExplorerBodyId, string> = {
  sol: "/textures/sun.jpg",
  mercurio: "/textures/mercury.jpg",
  venus: "/textures/venus.jpg",
  terra: "/textures/earth.jpg",
  marte: "/textures/mars.jpg",
  jupiter: "/textures/jupiter.jpg",
  saturno: "/textures/saturn.jpg",
  urano: "/textures/uranus.jpg",
  netuno: "/textures/neptune.jpg",
};

function CutawaySaturnRing() {
  const ringTex = useTexture("/textures/saturn_ring_alpha.png", (t) => {
    if (!Array.isArray(t)) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
    }
  });
  const geo = useMemo(() => {
    const inner = 2.25;
    const outer = 3.55;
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
  }, []);

  useEffect(() => {
    return () => geo.dispose();
  }, [geo]);

  return (
    <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]}>
      <meshStandardMaterial
        map={ringTex}
        transparent
        opacity={0.9}
        side={THREE.DoubleSide}
        roughness={0.85}
        depthWrite={false}
      />
    </mesh>
  );
}

function CutawayGeologicalLayer({
  layer,
  index,
  r,
  prevR,
  segs,
  phiStart,
  phiLength,
  cutawayOpen,
  explodedLayers,
  isInnerCore,
  isAtmosphere,
  isOuterSurface,
  isActive,
  bodyId,
  surfaceTex,
  reducedMotion,
  onSelect,
}: {
  layer: (typeof PLANET_LAYERS_CATALOG)[ExplorerBodyId]["layers"][number];
  index: number;
  r: number;
  prevR: number;
  segs: number;
  phiStart: number;
  phiLength: number;
  cutawayOpen: boolean;
  explodedLayers: boolean;
  isInnerCore: boolean;
  isAtmosphere: boolean;
  isOuterSurface: boolean;
  isActive: boolean;
  bodyId: ExplorerBodyId;
  surfaceTex: THREE.Texture;
  reducedMotion: boolean;
  onSelect: () => void;
}) {
  const layerGroupRef = useRef<THREE.Group>(null);
  const modeVal = isInnerCore ? 0 : index === 1 ? 1 : 2;

  const interiorMat = useMemo(() => {
    const base = new THREE.Color(layer.colorHex);
    const accent = new THREE.Color(layer.emissiveHex ?? layer.colorHex);
    if (!layer.emissiveHex) {
      accent.offsetHSL(-0.03, 0.15, 0.18);
    }
    return new THREE.ShaderMaterial({
      vertexShader: LAYER_INTERIOR_VERTEX_SHADER,
      fragmentShader: LAYER_INTERIOR_FRAGMENT_SHADER,
      side: THREE.DoubleSide,
      uniforms: {
        uBaseColor: { value: base },
        uAccentColor: { value: accent },
        uTime: { value: 4 },
        uMode: { value: modeVal },
        uHighlight: { value: 0 },
      },
    });
  }, [layer.colorHex, layer.emissiveHex, modeVal]);

  const atmoShellMat = useMemo(() => {
    if (!isAtmosphere) return null;
    const c = new THREE.Color(layer.colorHex);
    return new THREE.ShaderMaterial({
      vertexShader: PLANET_ATMO_VERTEX_SHADER,
      fragmentShader: PLANET_ATMO_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uSunDir: { value: new THREE.Vector3(0.65, 0.55, 0.72).normalize() },
        uColor: { value: new THREE.Vector3(c.r, c.g, c.b) },
        uIntensity: { value: 0.55 },
        uPower: { value: 2.8 },
      },
    });
  }, [isAtmosphere, layer.colorHex]);

  useEffect(() => {
    return () => {
      interiorMat.dispose();
      atmoShellMat?.dispose();
    };
  }, [interiorMat, atmoShellMat]);

  const targetVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!reducedMotion) {
      interiorMat.uniforms.uTime.value = state.clock.getElapsedTime();
    }
    interiorMat.uniforms.uHighlight.value = THREE.MathUtils.lerp(
      interiorMat.uniforms.uHighlight.value as number,
      isActive ? 1.0 : 0.0,
      dt * 6
    );
    if (atmoShellMat) {
      atmoShellMat.uniforms.uIntensity.value = THREE.MathUtils.lerp(
        atmoShellMat.uniforms.uIntensity.value as number,
        isActive ? 0.92 : 0.36,
        dt * 6
      );
    }
    if (layerGroupRef.current) {
      // Afastamento amplo e satisfatório no modo "Separar camadas" (todas as cascas abrem em leque limpo)
      const spread = explodedLayers ? index * 0.62 : 0;
      targetVec.set(-spread * 0.58, spread * 0.16, -spread * 0.42);
      layerGroupRef.current.position.lerp(
        targetVec,
        reducedMotion ? 1 : dt * 5.2
      );
      const targetScale = isActive ? 1.032 : 1.0;
      const curScale = layerGroupRef.current.scale.x;
      layerGroupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(curScale, targetScale, dt * 6)
      );
    }
  });

  if (isAtmosphere && atmoShellMat) {
    return (
      <group ref={layerGroupRef}>
        <mesh
          material={atmoShellMat}
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "auto";
          }}
        >
          <sphereGeometry args={[r, Math.min(segs, 56), Math.min(segs, 56)]} />
        </mesh>
      </group>
    );
  }

  return (
    <group ref={layerGroupRef}>
      <mesh
        material={isOuterSurface ? undefined : interiorMat}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
        }}
      >
        <sphereGeometry
          args={[
            r,
            segs,
            segs,
            isInnerCore ? 0 : phiStart,
            isInnerCore ? Math.PI * 2 : phiLength,
          ]}
        />
        {isOuterSurface && (
          <meshStandardMaterial
            map={surfaceTex}
            emissive={
              bodyId === "sol" ? "#FF9D3B" : isActive ? "#5CE1E6" : "#000000"
            }
            emissiveMap={bodyId === "sol" ? surfaceTex : undefined}
            emissiveIntensity={bodyId === "sol" ? 0.65 : isActive ? 0.22 : 0}
            roughness={0.76}
            metalness={0.04}
            side={THREE.DoubleSide}
          />
        )}
      </mesh>

      {/* Fatias transversais com shader geológico orgânico (ZERO Z-fighting!) */}
      {cutawayOpen && !isInnerCore && (
        <>
          <mesh
            rotation={[0, -phiStart, 0]}
            material={interiorMat}
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
          >
            <ringGeometry args={[prevR, r, 56, 1, -Math.PI / 2, Math.PI]} />
          </mesh>
          <mesh
            rotation={[0, -(phiStart + phiLength), 0]}
            material={interiorMat}
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
          >
            <ringGeometry args={[prevR, r, 56, 1, Math.PI / 2, Math.PI]} />
          </mesh>
        </>
      )}
    </group>
  );
}

function PlanetCutawayWorld({
  bodyId,
  activeLayerId,
  onSelectLayer,
  cutawayOpen,
  explodedLayers = false,
  reducedMotion,
  liteMode,
}: {
  bodyId: ExplorerBodyId;
  activeLayerId: string | null;
  onSelectLayer: (id: string) => void;
  cutawayOpen: boolean;
  explodedLayers?: boolean;
  reducedMotion: boolean;
  liteMode: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const spec = PLANET_LAYERS_CATALOG[bodyId];
  const segs = liteMode ? 36 : 72;

  const surfaceTex = useTexture(BODY_TEXTURE_MAP[bodyId], (t) => {
    if (!Array.isArray(t)) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
    }
  });

  // Última camada sólida/superficial recebe a textura fotorealista real do planeta
  const outerSurfaceIndex = useMemo(() => {
    let idx = spec.layers.length - 1;
    for (let i = spec.layers.length - 1; i >= 0; i--) {
      if (spec.layers[i].kind !== "atmosfera") {
        idx = i;
        break;
      }
    }
    return idx;
  }, [spec.layers]);

  const { camera } = useThree();
  const prevExploded = useRef(explodedLayers);

  useEffect(() => {
    if (prevExploded.current !== explodedLayers) {
      prevExploded.current = explodedLayers;
      if (explodedLayers) {
        camera.position.set(1.2, 1.85, 8.2);
      } else {
        camera.position.set(0, 1.35, 5.4);
      }
      camera.lookAt(0, 0, 0);
    }
  }, [explodedLayers, camera]);

  useFrame((_, delta) => {
    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.09;
    }
  });

  // 90° de recorte (3/4 de esfera) voltado DIRETAMENTE para a câmera (+Z) já ao abrir
  const phiLength = cutawayOpen ? Math.PI * 1.5 : Math.PI * 2;
  const phiStart = Math.PI * 0.75;

  return (
    <>
      <ambientLight intensity={0.55} color="#DCEBFF" />
      <directionalLight position={[5, 4, 6]} intensity={2.2} color="#FFF8EC" />
      <directionalLight
        position={[-5, -2, -4]}
        intensity={0.75}
        color="#5CE1E6"
      />
      <Stars radius={90} depth={40} count={1400} factor={2.5} fade speed={0} />

      <group ref={groupRef} rotation={[0.24, 0, 0]}>
        {spec.layers.map((layer, index) => {
          const isInnerCore = index === 0;
          const isAtmosphere = layer.kind === "atmosfera";
          const isOuterSurface = index === outerSurfaceIndex;
          const isActive = activeLayerId === layer.id;
          const r = layer.radiusRatio * 1.85;
          const prevR =
            index > 0 ? spec.layers[index - 1].radiusRatio * 1.85 : 0;

          return (
            <CutawayGeologicalLayer
              key={layer.id}
              layer={layer}
              index={index}
              r={r}
              prevR={prevR}
              segs={segs}
              phiStart={phiStart}
              phiLength={phiLength}
              cutawayOpen={cutawayOpen}
              explodedLayers={explodedLayers}
              isInnerCore={isInnerCore}
              isAtmosphere={isAtmosphere}
              isOuterSurface={isOuterSurface}
              isActive={isActive}
              bodyId={bodyId}
              surfaceTex={surfaceTex}
              reducedMotion={reducedMotion}
              onSelect={() => onSelectLayer(layer.id)}
            />
          );
        })}

        {bodyId === "saturno" && <CutawaySaturnRing />}
      </group>

      <OrbitControls
        enableDamping
        dampingFactor={0.07}
        minDistance={3.2}
        maxDistance={14}
      />
    </>
  );
}

// ============================================================================
// 3. MODO CONSTELAÇÕES 3D (ESFERA CELESTE REAL J2000)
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
  grad.addColorStop(0.18, "rgba(255, 255, 255, 0.85)");
  grad.addColorStop(0.45, "rgba(220, 238, 255, 0.25)");
  grad.addColorStop(1, "rgba(220, 238, 255, 0)");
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

  // Aponta a câmera suavemente do observador central em direção à constelação selecionada
  useEffect(() => {
    const found = constellationGeometries.find(
      (c) => c.data.id === selectedConstellationId
    );
    const controls = controlsRef.current;
    if (!found || !controls) return;

    const dir = found.center.clone().normalize();
    camera.position.copy(dir.clone().multiplyScalar(-9.5));
    controls.target.copy(dir.clone().multiplyScalar(18));
    controls.update();
  }, [selectedConstellationId, constellationGeometries, camera]);

  return (
    <>
      <ambientLight intensity={0.8} />
      <Stars
        radius={80}
        depth={30}
        count={2600}
        factor={2.5}
        saturation={0.15}
        fade
        speed={reducedMotion ? 0 : 0.08}
      />

      {/* Grade equatorial celeste sutil */}
      <mesh>
        <sphereGeometry args={[sphereRadius + 1.2, 24, 16]} />
        <meshBasicMaterial
          color="#1E2D4A"
          wireframe
          transparent
          opacity={0.12}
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
                  color={active ? "#73BFFF" : "#2D4B7A"}
                  lineWidth={active ? 1.85 : 0.9}
                  transparent
                  opacity={active ? 0.92 : 0.36}
                />
              ))}

            {data.stars.map((star, idx) => {
              const starSize = Math.max(
                0.24,
                (3.8 - Math.min(3.5, Math.max(-1.5, star.mag))) *
                  (active ? 0.17 : 0.12)
              );
              const isStarHovered = hoveredStarId === star.id;
              return (
                <group key={star.id} position={pts[idx]}>
                  {/* Brilho estelar radial suave (evita círculos chapados) */}
                  {starGlowTex && (
                    <sprite
                      scale={[
                        starSize * (isStarHovered ? 12 : active ? 9.5 : 6.5),
                        starSize * (isStarHovered ? 12 : active ? 9.5 : 6.5),
                        1,
                      ]}
                    >
                      <spriteMaterial
                        map={starGlowTex}
                        color={star.colorHex}
                        transparent
                        opacity={isStarHovered ? 1 : active ? 0.88 : 0.55}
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

                  {/* Nome da estrela aparece SOMENTE no hover (zero colisão no Cruzeiro do Sul!) */}
                  {isStarHovered && showNames && (
                    <Html position={[0, starSize + 1.15, 0]} center>
                      <span className="rounded-tag border border-cosmos-accent/60 bg-cosmos-bg/92 px-2 py-0.5 font-mono text-[10px] whitespace-nowrap text-cosmos-text shadow-cosmos-nav">
                        {star.name}{" "}
                        <span className="text-cosmos-cyan">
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
                style={{ pointerEvents: "auto" }}
              >
                <button
                  type="button"
                  onClick={() => onSelectConstellation(data.id)}
                  className={`rounded-tag border px-2 py-0.5 font-mono text-[10px] whitespace-nowrap transition-colors ${
                    active
                      ? "border-cosmos-accent bg-cosmos-bg/92 text-cosmos-accent"
                      : "border-cosmos-border bg-cosmos-bg/70 text-cosmos-text-muted hover:border-cosmos-accent/60 hover:text-cosmos-text"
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
// 4. MODO ASTRONAUTA 3D — VOO LIVRE ENTRE DESTINOS NO ESPAÇO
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
          uSunDir: { value: new THREE.Vector3(0.45, 0.72, 0.52).normalize() },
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
          uSunDir: { value: new THREE.Vector3(0.45, 0.72, 0.52).normalize() },
        },
      }),
    []
  );

  useEffect(() => {
    return () => {
      earthMat.dispose();
      atmoMat.dispose();
    };
  }, [earthMat, atmoMat]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    earthMat.uniforms.uTime.value = state.clock.getElapsedTime();
    if (meshRef.current) {
      meshRef.current.rotation.y += Math.min(delta, 0.05) * 0.015;
    }
  });

  return (
    <group position={[0.5, -14.2, -7.5]} scale={12.8}>
      <mesh ref={meshRef} material={earthMat} rotation={[0.25, 1.2, 0]}>
        <sphereGeometry args={[1, 64, 64]} />
      </mesh>
      <mesh material={atmoMat} scale={1.032}>
        <sphereGeometry args={[1, 48, 48]} />
      </mesh>
    </group>
  );
}

function AstronautNavigatorWorld({
  selectedBeaconId,
  onSelectBeacon,
  reducedMotion,
}: {
  selectedBeaconId: string;
  onSelectBeacon: (id: string) => void;
  reducedMotion: boolean;
}) {
  const astroRef = useRef<THREE.Group>(null);
  const currentPos = useRef(new THREE.Vector3(0, 0, 0));

  const targetBeacon =
    ASTRONAUT_BEACONS.find((b) => b.id === selectedBeaconId) ??
    ASTRONAUT_BEACONS[0];

  useFrame((_, delta) => {
    if (!astroRef.current) return;
    const dt = Math.min(delta, 0.05);
    const goal = new THREE.Vector3(...targetBeacon.position).multiplyScalar(
      0.34
    );

    if (reducedMotion) {
      currentPos.current.copy(goal);
    } else {
      currentPos.current.lerp(goal, Math.min(1, dt * 3.2));
    }
    astroRef.current.position.copy(currentPos.current);

    const lookTarget = new THREE.Vector3(...targetBeacon.position);
    astroRef.current.lookAt(lookTarget);
  });

  return (
    <>
      <SpaceStudioEnvironment />
      <ambientLight intensity={0.45} color="#D4E4FF" />
      <directionalLight position={[4, 6, 5]} intensity={2.2} color="#FFF6E5" />
      <directionalLight
        position={[-4, -2, -3]}
        intensity={0.95}
        color="#73BFFF"
      />
      <Stars
        radius={95}
        depth={45}
        count={2400}
        factor={2.7}
        saturation={0.12}
        fade
        speed={reducedMotion ? 0 : 0.22}
      />

      {/* Horizonte curvo azul-luminoso da Terra sob o astronauta (como na referência!) */}
      <AstronautEarthHorizon reducedMotion={reducedMotion} />

      {/* Astronauta oficial NASA 3D interativo voando com micro-jatos RCS */}
      <group ref={astroRef}>
        <StylizedAstronaut3D
          scale={1.6}
          jetpackActive
          reducedMotion={reducedMotion}
        />
      </group>

      {/* Balizas / Portais orbitais clicáveis ao redor */}
      {ASTRONAUT_BEACONS.map((beacon) => {
        const active = beacon.id === selectedBeaconId;
        return (
          <group key={beacon.id} position={beacon.position}>
            <Line
              points={[
                [0, 0, 0],
                [
                  -beacon.position[0] * 0.58,
                  -beacon.position[1] * 0.58,
                  -beacon.position[2] * 0.58,
                ],
              ]}
              color={active ? beacon.color : "#233658"}
              lineWidth={active ? 1.5 : 0.7}
              transparent
              opacity={active ? 0.75 : 0.3}
            />
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelectBeacon(beacon.id);
              }}
              onPointerOver={() => {
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => {
                document.body.style.cursor = "auto";
              }}
            >
              <octahedronGeometry args={[active ? 0.34 : 0.24, 1]} />
              <meshStandardMaterial
                color={beacon.color}
                emissive={beacon.color}
                emissiveIntensity={active ? 0.65 : 0.25}
                wireframe={!active}
              />
            </mesh>
            <Html position={[0, 0.58, 0]} center>
              <button
                type="button"
                onClick={() => onSelectBeacon(beacon.id)}
                className={`rounded-tag border px-2 py-0.5 font-mono text-[10px] whitespace-nowrap transition-colors ${
                  active
                    ? "border-cosmos-cyan bg-cosmos-bg/95 text-cosmos-text"
                    : "border-cosmos-border bg-cosmos-bg/80 text-cosmos-text-muted hover:border-cosmos-cyan/60 hover:text-cosmos-text"
                }`}
              >
                {beacon.label}
              </button>
            </Html>
          </group>
        );
      })}

      <OrbitControls
        enableDamping
        dampingFactor={0.07}
        minDistance={4}
        maxDistance={14}
      />
    </>
  );
}

// ============================================================================
// RESET DE CÂMERA AO TROCAR DE MODO (MANTÉM UM ÚNICO CANVAS WEBGL PERSISTENTE)
// ============================================================================

function ModeCameraSync({ mode }: { mode: ExplorerMode }) {
  const { camera } = useThree();
  useEffect(() => {
    if (mode === "camadas") {
      camera.position.set(0, 1.35, 5.4);
      camera.lookAt(0, 0, 0);
    } else if (mode === "astronauta") {
      camera.position.set(0, 1.4, 7.6);
      camera.lookAt(0, 0, 0);
    } else if (mode === "sistema-solar") {
      camera.position.set(0, 15.5, 29.5);
      camera.lookAt(0, 0, 0);
    }
  }, [mode, camera]);
  return null;
}

// ============================================================================
// CANVAS PRINCIPAL DO EXPLORADOR 3D (PERSISTENTE ENTRE TODOS OS 4 MODOS)
// ============================================================================

export function CosmosExplorerScene(props: CosmosExplorerSceneProps) {
  return (
    <Canvas
      dpr={props.liteMode ? [0.75, 1] : [1, 1.5]}
      frameloop={props.paused ? "never" : "always"}
      camera={{ position: [0, 15.5, 29.5], fov: 44, near: 0.1, far: 300 }}
      gl={{
        antialias: !props.liteMode,
        alpha: false,
        powerPreference: "high-performance",
        outputColorSpace: THREE.SRGBColorSpace,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.04,
      }}
      aria-label="Simulador 3D interativo do Cosmos: Sistema Solar com Sol clicável, camadas internas planetárias, constelações e navegador astronauta 3D"
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          props.onWebglError();
        });
      }}
    >
      <color attach="background" args={["#050912"]} />
      <ModeCameraSync mode={props.mode} />
      <Suspense fallback={null}>
        {props.mode === "sistema-solar" && (
          <SolarSystemExplorerWorld
            selectedBodyId={props.selectedBodyId}
            onSelectBody={props.onSelectBody}
            reducedMotion={props.reducedMotion}
            liteMode={props.liteMode}
          />
        )}
        {props.mode === "camadas" && (
          <PlanetCutawayWorld
            bodyId={props.selectedBodyId ?? "terra"}
            activeLayerId={props.activeLayerId}
            onSelectLayer={props.onSelectLayer}
            cutawayOpen={props.cutawayOpen}
            explodedLayers={props.explodedLayers}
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
          <AstronautNavigatorWorld
            selectedBeaconId={props.selectedBeaconId}
            onSelectBeacon={props.onSelectBeacon}
            reducedMotion={props.reducedMotion}
          />
        )}
      </Suspense>
    </Canvas>
  );
}

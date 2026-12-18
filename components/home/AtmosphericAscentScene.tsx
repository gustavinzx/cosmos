"use client";

import { Stars, useTexture } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  EARTH_ATMO_FRAGMENT_SHADER,
  EARTH_ATMO_VERTEX_SHADER,
  EARTH_REAL_FRAGMENT_SHADER,
  EARTH_REAL_VERTEX_SHADER,
  PLANET_ATMO_FRAGMENT_SHADER,
  PLANET_ATMO_VERTEX_SHADER,
} from "@/lib/shaders/earthShader";
import { PLANETS, type PlanetId } from "@/lib/solar/planets";

export interface AtmosphericAscentSceneProps {
  planetId: PlanetId;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  liteMode: boolean;
  paused: boolean;
  showStars?: boolean;
  onReady?: () => void;
  onWebglError?: () => void;
}

const ATMO_BY_PLANET: Record<
  PlanetId,
  { color: string; intensity: number; power: number }
> = {
  mercurio: { color: "#8ba3c4", intensity: 0.28, power: 3.4 },
  venus: { color: "#f2c47c", intensity: 0.72, power: 2.7 },
  terra: { color: "#38d9f5", intensity: 0.92, power: 2.6 },
  marte: { color: "#e88b63", intensity: 0.65, power: 2.9 },
  jupiter: { color: "#e5c69b", intensity: 0.48, power: 3.1 },
  saturno: { color: "#ebd8a7", intensity: 0.45, power: 3.1 },
  urano: { color: "#7ce6f5", intensity: 0.78, power: 2.7 },
  netuno: { color: "#4d98ff", intensity: 0.85, power: 2.65 },
};

/**
 * Esfera da Terra com shader GLSL fotorealista (nuvens, oceanos, rim-light azul-ciano superior esquerdo
 * e sombra profunda caindo para o espaço noturno na direita-baixo).
 */
function HeroEarthGlobe({
  pointerRef,
  reducedMotion,
  liteMode,
  onReady,
}: Omit<AtmosphericAscentSceneProps, "planetId" | "paused" | "onWebglError">) {
  const earthMeshRef = useRef<THREE.Mesh>(null);
  const smoothMouse = useRef({ x: 0.5, y: 0.5 });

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
          uSunDir: { value: new THREE.Vector3(-0.74, 0.66, 0.34).normalize() },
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
          uSunDir: { value: new THREE.Vector3(-0.74, 0.66, 0.34).normalize() },
        },
      }),
    []
  );

  const earthMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const atmoMatRef = useRef<THREE.ShaderMaterial | null>(null);

  useEffect(() => {
    earthMatRef.current = earthMat;
    atmoMatRef.current = atmoMat;
    onReady?.();
    return () => {
      earthMatRef.current = null;
      atmoMatRef.current = null;
      earthMat.dispose();
      atmoMat.dispose();
    };
  }, [earthMat, atmoMat, onReady]);

  const sunVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 14 : state.clock.getElapsedTime();

    smoothMouse.current.x +=
      (pointerRef.current.x - smoothMouse.current.x) * 0.04;
    smoothMouse.current.y +=
      (pointerRef.current.y - smoothMouse.current.y) * 0.04;

    sunVec
      .set(
        -0.76 + (smoothMouse.current.x - 0.5) * 0.38,
        0.64 + (smoothMouse.current.y - 0.5) * 0.28,
        0.34
      )
      .normalize();
    if (earthMatRef.current) {
      earthMatRef.current.uniforms.uTime.value = t;
      (earthMatRef.current.uniforms.uSunDir.value as THREE.Vector3).copy(
        sunVec
      );
    }
    if (atmoMatRef.current) {
      (atmoMatRef.current.uniforms.uSunDir.value as THREE.Vector3).copy(sunVec);
    }

    if (earthMeshRef.current && !reducedMotion) {
      earthMeshRef.current.rotation.y += dt * 0.032;
    }
  });

  const segments = liteMode ? 40 : 64;

  return (
    <group>
      <mesh
        ref={earthMeshRef}
        material={earthMat}
        rotation={[0.24, 3.65, -0.18]}
      >
        <sphereGeometry args={[1, segments, segments]} />
      </mesh>

      {!liteMode && (
        <mesh material={atmoMat} scale={1.105} raycast={() => null}>
          <sphereGeometry args={[1, 72, 72]} />
        </mesh>
      )}
    </group>
  );
}

/**
 * Qualquer outro planeta do Sistema Solar renderizado com textura oficial 2K/1K,
 * iluminação dramática superior esquerda, anéis reais em Saturno e halo Fresnel colorido.
 */
function HeroOtherPlanetGlobe({
  planetId,
  reducedMotion,
  liteMode,
  onReady,
}: {
  planetId: Exclude<PlanetId, "terra">;
  reducedMotion: boolean;
  liteMode: boolean;
  onReady?: () => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const planet = useMemo(
    () => PLANETS.find((p) => p.id === planetId) ?? PLANETS[3],
    [planetId]
  );

  const texture = useTexture(planet.texture, (t) => {
    const tex = Array.isArray(t) ? t[0] : t;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
  });

  const ringTexture = useTexture("/textures/saturn_ring_alpha.png", (t) => {
    const tex = Array.isArray(t) ? t[0] : t;
    tex.colorSpace = THREE.SRGBColorSpace;
  });

  const atmoConfig = ATMO_BY_PLANET[planetId];

  const atmoMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PLANET_ATMO_VERTEX_SHADER,
        fragmentShader: PLANET_ATMO_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uSunDir: { value: new THREE.Vector3(-0.74, 0.66, 0.34).normalize() },
          uColor: { value: new THREE.Color(atmoConfig.color) },
          uIntensity: { value: atmoConfig.intensity },
          uPower: { value: atmoConfig.power },
        },
      }),
    [atmoConfig.color, atmoConfig.intensity, atmoConfig.power]
  );

  const saturnRingGeometry = useMemo(() => {
    const inner = 1.28;
    const outer = 2.22;
    const geom = new THREE.RingGeometry(inner, outer, 96);
    const pos = geom.attributes.position;
    const uv = geom.attributes.uv;
    const v3 = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v3.fromBufferAttribute(pos, i);
      const radius = v3.length();
      const u = THREE.MathUtils.clamp((radius - inner) / (outer - inner), 0, 1);
      uv.setXY(i, u, 0.5);
    }
    uv.needsUpdate = true;
    return geom;
  }, []);

  useEffect(() => {
    onReady?.();
    return () => {
      atmoMat.dispose();
      saturnRingGeometry.dispose();
    };
  }, [atmoMat, saturnRingGeometry, onReady]);

  useFrame((_, delta) => {
    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.y += Math.min(delta, 0.05) * 0.04;
    }
  });

  const segments = liteMode ? 48 : 96;
  const isSaturn = planetId === "saturno";

  return (
    <group scale={isSaturn ? 0.74 : 1}>
      <ambientLight intensity={0.07} color="#6d92c8" />
      <directionalLight
        position={[-6, 5.2, 3.2]}
        intensity={2.9}
        color="#f6f9ff"
      />
      <directionalLight
        position={[4, -3, -4]}
        intensity={0.22}
        color="#38d9f5"
      />

      <mesh
        ref={meshRef}
        rotation={[
          0.18,
          0.4,
          THREE.MathUtils.degToRad(Math.min(planet.axialTiltDeg, 28)),
        ]}
      >
        <sphereGeometry args={[1, segments, segments]} />
        <meshStandardMaterial map={texture} roughness={0.82} metalness={0.04} />
      </mesh>

      {isSaturn && (
        <mesh
          geometry={saturnRingGeometry}
          rotation={[Math.PI / 2.32, 0.16, -0.22]}
        >
          <meshStandardMaterial
            map={ringTexture}
            color="#e7d4ab"
            emissive="#c4ae82"
            emissiveIntensity={0.42}
            transparent
            opacity={0.92}
            side={THREE.DoubleSide}
            roughness={0.78}
            depthWrite={false}
          />
        </mesh>
      )}

      {!liteMode && (
        <mesh material={atmoMat} scale={1.065} raycast={() => null}>
          <sphereGeometry args={[1, 64, 64]} />
        </mesh>
      )}
    </group>
  );
}

/**
 * Ajusta posição e escala do planeta inteiro flutuante de forma responsiva:
 * - Desktop: esfera completa pairando livre no lado direito com margem generosa;
 * - Mobile: esfera centralizada na porção superior/direita com escala equilibrada.
 */
function ResponsivePlanetStage(
  props: Omit<AtmosphericAscentSceneProps, "paused" | "onWebglError">
) {
  const { viewport } = useThree();
  const isNarrow = viewport.width < 5.2;

  const posX = isNarrow ? 0.28 : viewport.width * 0.24;
  const posY = isNarrow ? 0.42 : 0.02;
  const globeScale = isNarrow ? 1.15 : Math.min(1.88, viewport.width * 0.248);

  return (
    <>
      {props.showStars && (
        <Stars
          radius={95}
          depth={45}
          count={props.liteMode ? 300 : 700}
          factor={2.0}
          saturation={0.08}
          fade
          speed={props.reducedMotion ? 0 : 0.08}
        />
      )}

      <group position={[posX, posY, 0]} scale={globeScale}>
        {props.planetId === "terra" ? (
          <HeroEarthGlobe
            pointerRef={props.pointerRef}
            reducedMotion={props.reducedMotion}
            liteMode={props.liteMode}
            onReady={props.onReady}
          />
        ) : (
          <HeroOtherPlanetGlobe
            planetId={props.planetId}
            reducedMotion={props.reducedMotion}
            liteMode={props.liteMode}
            onReady={props.onReady}
          />
        )}
      </group>
    </>
  );
}

export function AtmosphericAscentScene(props: AtmosphericAscentSceneProps) {
  return (
    <Canvas
      dpr={props.liteMode ? [0.75, 1] : [1, 1.35]}
      frameloop={props.paused ? "never" : "always"}
      camera={{ position: [0, 0, 5.6], fov: 38, near: 0.1, far: 160 }}
      gl={{
        antialias: !props.liteMode,
        alpha: true,
        powerPreference: "high-performance",
        outputColorSpace: THREE.SRGBColorSpace,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      aria-label="Planeta 3D interativo em iluminação espacial com atmosfera luminosa"
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          props.onWebglError?.();
        });
      }}
    >
      <Suspense fallback={null}>
        <ResponsivePlanetStage
          planetId={props.planetId}
          pointerRef={props.pointerRef}
          reducedMotion={props.reducedMotion}
          liteMode={props.liteMode}
          showStars={props.showStars}
          onReady={props.onReady}
        />
      </Suspense>
    </Canvas>
  );
}

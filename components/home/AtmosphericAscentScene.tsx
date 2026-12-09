"use client";

import { Stars, useTexture } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  InternationalSpaceStation3D,
  SpaceStudioEnvironment,
  StylizedRocket3D,
} from "@/components/three/SpaceCharacters";
import {
  EARTH_ATMO_FRAGMENT_SHADER,
  EARTH_ATMO_VERTEX_SHADER,
  EARTH_REAL_FRAGMENT_SHADER,
  EARTH_REAL_VERTEX_SHADER,
  PLANET_ATMO_FRAGMENT_SHADER,
  PLANET_ATMO_VERTEX_SHADER,
} from "@/lib/shaders/earthShader";

export interface AtmosphericAscentSceneProps {
  /** Progresso normalizado da subida [0 = Troposfera, 1 = Espaço Profundo]. */
  progressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  activeLayerIndex: number;
  onSelectLayer: (index: number) => void;
  reducedMotion: boolean;
  liteMode: boolean;
  paused: boolean;
  onReady?: () => void;
  onWebglError?: () => void;
}

const LAYER_VISUAL_PROFILE = [
  {
    color: [0.36, 0.72, 1.0] as [number, number, number],
    shellScale: 1.055,
    outerScale: 1.11,
    intensity: 0.72,
    power: 3.0,
  },
  {
    color: [0.28, 0.88, 0.92] as [number, number, number],
    shellScale: 1.095,
    outerScale: 1.175,
    intensity: 0.82,
    power: 2.75,
  },
  {
    color: [0.48, 0.62, 1.0] as [number, number, number],
    shellScale: 1.145,
    outerScale: 1.24,
    intensity: 0.75,
    power: 2.85,
  },
  {
    color: [0.28, 0.88, 0.66] as [number, number, number],
    shellScale: 1.2,
    outerScale: 1.32,
    intensity: 0.86,
    power: 2.65,
  },
  {
    color: [0.95, 0.72, 0.36] as [number, number, number],
    shellScale: 1.26,
    outerScale: 1.4,
    intensity: 0.72,
    power: 2.9,
  },
  {
    color: [0.32, 0.56, 0.98] as [number, number, number],
    shellScale: 1.09,
    outerScale: 1.16,
    intensity: 0.52,
    power: 3.2,
  },
] as const;

function AscentWorld({
  progressRef,
  pointerRef,
  activeLayerIndex,
  onSelectLayer,
  reducedMotion,
  liteMode,
  onReady,
}: Omit<AtmosphericAscentSceneProps, "paused" | "onWebglError">) {
  const earthGroupRef = useRef<THREE.Group>(null);
  const earthMeshRef = useRef<THREE.Mesh>(null);
  const innerFresnelRef = useRef<THREE.Mesh>(null);
  const outerFresnelRef = useRef<THREE.Mesh>(null);
  const auroraNorthRef = useRef<THREE.Mesh>(null);
  const auroraSouthRef = useRef<THREE.Mesh>(null);
  const rocketGroupRef = useRef<THREE.Group>(null);
  const issGroupRef = useRef<THREE.Group>(null);
  const smoothProgress = useRef(0);
  const smoothInnerScale = useRef(1.06);
  const smoothOuterScale = useRef(1.12);
  const [earthHovered, setEarthHovered] = useState(false);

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
          uTime: { value: 18 },
          uSunDir: { value: new THREE.Vector3(-0.62, 0.52, 0.58).normalize() },
          uHighlight: { value: 0 },
        },
      }),
    [dayMap, cloudMap]
  );

  const baseAtmoMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EARTH_ATMO_VERTEX_SHADER,
        fragmentShader: EARTH_ATMO_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uSunDir: { value: new THREE.Vector3(-0.62, 0.52, 0.58).normalize() },
        },
      }),
    []
  );

  // Casca Fresnel interna suave (brilho orgânico na borda da camada atmosférica ativa)
  const innerFresnelMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PLANET_ATMO_VERTEX_SHADER,
        fragmentShader: PLANET_ATMO_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uSunDir: { value: new THREE.Vector3(-0.62, 0.52, 0.58).normalize() },
          uColor: { value: new THREE.Vector3(0.36, 0.72, 1.0) },
          uIntensity: { value: 0.72 },
          uPower: { value: 3.0 },
        },
      }),
    []
  );

  // Casca Fresnel externa mais difusa (substitui anéis vetoriais duros por névoa orbital realista)
  const outerFresnelMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PLANET_ATMO_VERTEX_SHADER,
        fragmentShader: PLANET_ATMO_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uSunDir: { value: new THREE.Vector3(-0.62, 0.52, 0.58).normalize() },
          uColor: { value: new THREE.Vector3(0.36, 0.72, 1.0) },
          uIntensity: { value: 0.32 },
          uPower: { value: 4.2 },
        },
      }),
    []
  );

  useEffect(() => {
    onReady?.();
    return () => {
      earthMat.dispose();
      baseAtmoMat.dispose();
      innerFresnelMat.dispose();
      outerFresnelMat.dispose();
    };
  }, [earthMat, baseAtmoMat, innerFresnelMat, outerFresnelMat, onReady]);

  const smoothMouse = useRef({ x: 0.62, y: 0.62 });
  const targetColorVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 16 : state.clock.getElapsedTime();

    smoothProgress.current = reducedMotion
      ? progressRef.current
      : THREE.MathUtils.damp(
          smoothProgress.current,
          progressRef.current,
          5.0,
          dt
        );
    const p = smoothProgress.current;

    smoothMouse.current.x +=
      (pointerRef.current.x - smoothMouse.current.x) * 0.06;
    smoothMouse.current.y +=
      (pointerRef.current.y - smoothMouse.current.y) * 0.06;

    earthMat.uniforms.uTime.value = t;
    earthMat.uniforms.uHighlight.value = THREE.MathUtils.lerp(
      earthMat.uniforms.uHighlight.value as number,
      earthHovered ? 0.55 : 0.0,
      dt * 6
    );

    const sunDir = new THREE.Vector3(
      -0.62 + (smoothMouse.current.x - 0.5) * 0.85,
      0.48 + (smoothMouse.current.y - 0.5) * 0.55,
      0.64
    ).normalize();
    (earthMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunDir);
    (baseAtmoMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunDir);
    (innerFresnelMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunDir);
    (outerFresnelMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunDir);

    // Transição suave das duas cascas Fresnel volumétricas conforme a camada atmosférica
    const profile =
      LAYER_VISUAL_PROFILE[activeLayerIndex] ?? LAYER_VISUAL_PROFILE[0];
    targetColorVec.set(...profile.color);
    (innerFresnelMat.uniforms.uColor.value as THREE.Vector3).lerp(
      targetColorVec,
      dt * 4.5
    );
    (outerFresnelMat.uniforms.uColor.value as THREE.Vector3).lerp(
      targetColorVec,
      dt * 4.5
    );
    innerFresnelMat.uniforms.uIntensity.value = THREE.MathUtils.lerp(
      innerFresnelMat.uniforms.uIntensity.value as number,
      profile.intensity,
      dt * 4.5
    );
    innerFresnelMat.uniforms.uPower.value = THREE.MathUtils.lerp(
      innerFresnelMat.uniforms.uPower.value as number,
      profile.power,
      dt * 4.5
    );

    smoothInnerScale.current = THREE.MathUtils.lerp(
      smoothInnerScale.current,
      profile.shellScale,
      dt * 4.5
    );
    smoothOuterScale.current = THREE.MathUtils.lerp(
      smoothOuterScale.current,
      profile.outerScale,
      dt * 4.5
    );
    if (innerFresnelRef.current) {
      innerFresnelRef.current.scale.setScalar(smoothInnerScale.current);
    }
    if (outerFresnelRef.current) {
      outerFresnelRef.current.scale.setScalar(smoothOuterScale.current);
    }

    // Terra posicionada mais à direita para deixar a coluna de texto 100% livre
    if (earthGroupRef.current) {
      const targetScale = THREE.MathUtils.lerp(1.42, 1.15, p);
      const targetX = THREE.MathUtils.lerp(1.22, 1.28, p);
      const targetY = THREE.MathUtils.lerp(-0.08, -0.14, p);
      const targetZ = THREE.MathUtils.lerp(-0.2, -0.95, p);
      earthGroupRef.current.scale.setScalar(targetScale);
      earthGroupRef.current.position.set(targetX, targetY, targetZ);
    }

    if (earthMeshRef.current && !reducedMotion) {
      earthMeshRef.current.rotation.y += dt * 0.05;
    }

    // Auroras suaves nos polos na Termosfera
    const auroraGoal = activeLayerIndex === 3 ? 0.65 : 0.0;
    for (const ref of [auroraNorthRef, auroraSouthRef]) {
      if (ref.current) {
        const mat = ref.current.material as THREE.MeshBasicMaterial;
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, auroraGoal, dt * 5);
        ref.current.visible = mat.opacity > 0.015;
        if (!reducedMotion) {
          ref.current.rotation.z = t * 0.25;
        }
      }
    }

    // Saturn V oficial da NASA sobe pela atmosfera baixa/média (Troposfera -> Mesosfera)
    if (rocketGroupRef.current) {
      const rocketAlpha = 1 - THREE.MathUtils.smoothstep(p, 0.44, 0.68);
      rocketGroupRef.current.visible = rocketAlpha > 0.02;
      const rx = THREE.MathUtils.lerp(0.32, 0.45, p) + Math.sin(t * 1.0) * 0.02;
      const ry =
        THREE.MathUtils.lerp(-0.12, 0.46, p) + Math.cos(t * 1.3) * 0.025;
      rocketGroupRef.current.position.set(rx, ry, 1.32);
      rocketGroupRef.current.scale.setScalar(
        0.78 * Math.max(0.01, rocketAlpha)
      );
      rocketGroupRef.current.rotation.set(
        0.08,
        0.35 + (reducedMotion ? 0 : t * 0.16),
        -0.32 - p * 0.14
      );
    }

    // Estação Espacial Internacional (ISS) oficial da NASA orbita a Termosfera (~400 km) e Exosfera
    if (issGroupRef.current) {
      const issAlpha = THREE.MathUtils.smoothstep(p, 0.36, 0.62);
      issGroupRef.current.visible = issAlpha > 0.02;
      issGroupRef.current.position.set(
        THREE.MathUtils.lerp(0.38, 0.56, issAlpha),
        THREE.MathUtils.lerp(-0.08, 0.24, issAlpha),
        1.48
      );
      issGroupRef.current.scale.setScalar(0.95 * Math.max(0.01, issAlpha));
    }
  });

  const segments = liteMode ? 40 : 92;

  return (
    <>
      <SpaceStudioEnvironment />
      <ambientLight intensity={0.36} color="#C4DCFF" />
      <directionalLight position={[-5, 5, 6]} intensity={2.6} color="#FFF6E6" />
      {/* Rim light dedicada para recortar o Saturn V e a ISS contra o espaço */}
      <directionalLight
        position={[5, 2, -4]}
        intensity={1.35}
        color="#74D8F8"
      />

      <Stars
        radius={85}
        depth={40}
        count={liteMode ? 800 : 2200}
        factor={2.5}
        saturation={0.1}
        fade
        speed={reducedMotion ? 0 : 0.18}
      />

      {/* Planeta Terra fotorealista (NASA 2K) + dupla casca Fresnel volumétrica (sem linhas duras) */}
      <group ref={earthGroupRef} position={[1.22, -0.08, -0.2]} scale={1.42}>
        <mesh
          ref={earthMeshRef}
          material={earthMat}
          rotation={[0.14, 1.05, -0.18]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectLayer((activeLayerIndex + 1) % 6);
          }}
          onPointerOver={() => {
            setEarthHovered(true);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setEarthHovered(false);
            document.body.style.cursor = "auto";
          }}
        >
          <sphereGeometry args={[1, segments, segments]} />
        </mesh>

        {/* Atmosfera Rayleigh base */}
        {!liteMode && (
          <mesh material={baseAtmoMat} scale={1.065}>
            <sphereGeometry args={[1, 64, 64]} />
          </mesh>
        )}

        {/* Casca Fresnel interna + externa da camada atmosférica ativa */}
        <mesh ref={innerFresnelRef} material={innerFresnelMat} scale={1.06}>
          <sphereGeometry args={[1, 64, 64]} />
        </mesh>
        {!liteMode && (
          <mesh ref={outerFresnelRef} material={outerFresnelMat} scale={1.12}>
            <sphereGeometry args={[1, 56, 56]} />
          </mesh>
        )}

        {/* Auroras boreais e austrais suaves (Termosfera) */}
        <mesh
          ref={auroraNorthRef}
          position={[0, 0.9, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          visible={false}
        >
          <ringGeometry args={[0.26, 0.48, 64]} />
          <meshBasicMaterial
            color="#4CE0A8"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh
          ref={auroraSouthRef}
          position={[0, -0.9, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          visible={false}
        >
          <ringGeometry args={[0.26, 0.45, 64]} />
          <meshBasicMaterial
            color="#4CE0A8"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Foguete oficial NASA Saturn V subindo pela atmosfera */}
      <group ref={rocketGroupRef} position={[0.32, -0.12, 1.32]}>
        <StylizedRocket3D
          scale={0.78}
          thrust={1}
          reducedMotion={reducedMotion}
        />
      </group>

      {/* Estação Espacial Internacional (ISS) oficial NASA orbitando a Termosfera (~400 km) */}
      <group ref={issGroupRef} position={[0.56, 0.24, 1.48]} visible={false}>
        <InternationalSpaceStation3D
          scale={0.95}
          reducedMotion={reducedMotion}
        />
      </group>
    </>
  );
}

export function AtmosphericAscentScene(props: AtmosphericAscentSceneProps) {
  return (
    <Canvas
      dpr={props.liteMode ? [0.75, 1] : [1, 1.5]}
      frameloop={props.paused ? "never" : "always"}
      camera={{ position: [0, 0, 5.4], fov: 42, near: 0.1, far: 160 }}
      gl={{
        antialias: !props.liteMode,
        alpha: true,
        powerPreference: "high-performance",
        outputColorSpace: THREE.SRGBColorSpace,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      aria-label="Cena 3D fotorealista da Terra, camadas atmosféricas Fresnel, foguete Saturn V e Estação Espacial Internacional da NASA"
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          props.onWebglError?.();
        });
      }}
    >
      <Suspense fallback={null}>
        <AscentWorld
          progressRef={props.progressRef}
          pointerRef={props.pointerRef}
          activeLayerIndex={props.activeLayerIndex}
          onSelectLayer={props.onSelectLayer}
          reducedMotion={props.reducedMotion}
          liteMode={props.liteMode}
          onReady={props.onReady}
        />
      </Suspense>
    </Canvas>
  );
}

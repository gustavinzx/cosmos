"use client";

import { Stars, useTexture } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  EARTH_ATMO_FRAGMENT_SHADER,
  EARTH_ATMO_VERTEX_SHADER,
  EARTH_REAL_FRAGMENT_SHADER,
  EARTH_REAL_VERTEX_SHADER,
} from "@/lib/shaders/earthShader";

export interface AtmosphericAscentSceneProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  liteMode: boolean;
  paused: boolean;
  onReady?: () => void;
  onWebglError?: () => void;
}

/**
 * Cena cinematográfica minimalista da Home:
 * Apenas a Terra fotorealista em alta definição (texturas NASA 2K + nuvens reais em deriva
 * + reflexo especular oceânico + luzes urbanas noturnas + atmosfera Rayleigh azul-cobalto),
 * enquadrada em grande escala à direita com luz solar responsiva ao ponteiro.
 */
function CinematicEarthWorld({
  pointerRef,
  reducedMotion,
  liteMode,
  onReady,
}: Omit<AtmosphericAscentSceneProps, "paused" | "onWebglError">) {
  const earthMeshRef = useRef<THREE.Mesh>(null);
  const smoothMouse = useRef({ x: 0.62, y: 0.58 });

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
          uTime: { value: 24 },
          uSunDir: { value: new THREE.Vector3(-0.72, 0.36, 0.58).normalize() },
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
          uSunDir: { value: new THREE.Vector3(-0.72, 0.36, 0.58).normalize() },
        },
      }),
    []
  );

  useEffect(() => {
    onReady?.();
    return () => {
      earthMat.dispose();
      atmoMat.dispose();
    };
  }, [earthMat, atmoMat, onReady]);

  const sunVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 24 : state.clock.getElapsedTime();

    smoothMouse.current.x +=
      (pointerRef.current.x - smoothMouse.current.x) * 0.045;
    smoothMouse.current.y +=
      (pointerRef.current.y - smoothMouse.current.y) * 0.045;

    earthMat.uniforms.uTime.value = t;
    sunVec
      .set(
        -0.78 + (smoothMouse.current.x - 0.5) * 0.65,
        0.34 + (smoothMouse.current.y - 0.5) * 0.42,
        0.54
      )
      .normalize();
    (earthMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunVec);
    (atmoMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunVec);

    if (earthMeshRef.current && !reducedMotion) {
      earthMeshRef.current.rotation.y += dt * 0.032;
    }
  });

  const segments = liteMode ? 48 : 112;

  return (
    <>
      <Stars
        radius={95}
        depth={45}
        count={liteMode ? 600 : 1600}
        factor={2.1}
        saturation={0.08}
        fade
        speed={reducedMotion ? 0 : 0.12}
      />

      {/* Terra cinematográfica em grande escala à direita com horizonte curvo luminoso */}
      <group position={[1.75, -0.32, -0.35]} scale={2.45}>
        <mesh
          ref={earthMeshRef}
          material={earthMat}
          rotation={[0.18, 1.32, -0.21]}
        >
          <sphereGeometry args={[1, segments, segments]} />
        </mesh>

        {/* Atmosfera Rayleigh suave em BackSide */}
        {!liteMode && (
          <mesh material={atmoMat} scale={1.072}>
            <sphereGeometry args={[1, 72, 72]} />
          </mesh>
        )}
      </group>
    </>
  );
}

export function AtmosphericAscentScene(props: AtmosphericAscentSceneProps) {
  return (
    <Canvas
      dpr={props.liteMode ? [0.75, 1] : [1, 1.5]}
      frameloop={props.paused ? "never" : "always"}
      camera={{ position: [0, 0, 5.2], fov: 40, near: 0.1, far: 160 }}
      gl={{
        antialias: !props.liteMode,
        alpha: true,
        powerPreference: "high-performance",
        outputColorSpace: THREE.SRGBColorSpace,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      aria-label="Visualização 3D cinematográfica da Terra com nuvens em movimento, oceano iluminado pelo Sol e atmosfera azul"
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          props.onWebglError?.();
        });
      }}
    >
      <Suspense fallback={null}>
        <CinematicEarthWorld
          pointerRef={props.pointerRef}
          reducedMotion={props.reducedMotion}
          liteMode={props.liteMode}
          onReady={props.onReady}
        />
      </Suspense>
    </Canvas>
  );
}

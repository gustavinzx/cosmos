"use client";

import { Line, Stars, useTexture } from "@react-three/drei";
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
 * Terra cinematográfica em grande escala no lado direito da Hero:
 * - Terminador crepuscular equilibrado revelando oceanos/nuvens diurnas + luzes urbanas douradas à noite;
 * - Forte espalhamento atmosférico azul-celeste (#73BFFF);
 * - Arco orbital finíssimo e satélite discreto orbitando ao redor para dar profundidade espacial.
 */
function CinematicEarthWorld({
  pointerRef,
  reducedMotion,
  liteMode,
  onReady,
}: Omit<AtmosphericAscentSceneProps, "paused" | "onWebglError">) {
  const earthMeshRef = useRef<THREE.Mesh>(null);
  const satRef = useRef<THREE.Mesh>(null);
  const smoothMouse = useRef({ x: 0.52, y: 0.55 });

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

  // Luz vinda da esquerda/cima criando meia-lua crepuscular com luzes douradas na direita-baixo (como na referência!)
  const earthMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EARTH_REAL_VERTEX_SHADER,
        fragmentShader: EARTH_REAL_FRAGMENT_SHADER,
        uniforms: {
          uDayMap: { value: dayMap },
          uCloudMap: { value: cloudMap },
          uTime: { value: 18 },
          uSunDir: { value: new THREE.Vector3(-0.82, 0.42, 0.36).normalize() },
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
          uSunDir: { value: new THREE.Vector3(-0.82, 0.42, 0.36).normalize() },
        },
      }),
    []
  );

  // Órbita elíptica ultra-discreta ao redor da Terra (elemento orbital de profundidade)
  const orbitPts = useMemo(() => {
    const pts: Array<[number, number, number]> = [];
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      pts.push([Math.cos(a) * 1.18, Math.sin(a) * 0.26, Math.sin(a) * 1.18]);
    }
    return pts;
  }, []);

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
    const t = reducedMotion ? 18 : state.clock.getElapsedTime();

    smoothMouse.current.x +=
      (pointerRef.current.x - smoothMouse.current.x) * 0.04;
    smoothMouse.current.y +=
      (pointerRef.current.y - smoothMouse.current.y) * 0.04;

    earthMat.uniforms.uTime.value = t;
    sunVec
      .set(
        -0.84 + (smoothMouse.current.x - 0.5) * 0.55,
        0.44 + (smoothMouse.current.y - 0.5) * 0.35,
        0.34
      )
      .normalize();
    (earthMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunVec);
    (atmoMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunVec);

    if (earthMeshRef.current && !reducedMotion) {
      earthMeshRef.current.rotation.y += dt * 0.028;
    }

    if (satRef.current && !reducedMotion) {
      const a = t * 0.22 + 0.8;
      satRef.current.position.set(
        Math.cos(a) * 1.18,
        Math.sin(a) * 0.26,
        Math.sin(a) * 1.18
      );
    }
  });

  const segments = liteMode ? 48 : 112;

  return (
    <>
      <Stars
        radius={95}
        depth={45}
        count={liteMode ? 650 : 1800}
        factor={2.3}
        saturation={0.12}
        fade
        speed={reducedMotion ? 0 : 0.1}
      />

      {/* Terra cinematográfica em grande escala ocupando o lado direito (rotacionada para mostrar Américas/Atlântico/África) */}
      <group position={[1.52, -0.18, -0.3]} scale={2.18}>
        <mesh
          ref={earthMeshRef}
          material={earthMat}
          rotation={[0.2, 2.85, -0.2]}
        >
          <sphereGeometry args={[1, segments, segments]} />
        </mesh>

        {/* Atmosfera Rayleigh luminosa azul-celeste */}
        {!liteMode && (
          <mesh material={atmoMat} scale={1.085}>
            <sphereGeometry args={[1, 72, 72]} />
          </mesh>
        )}

        {/* Trilha orbital finíssima e ponto orbital luminoso discreto */}
        {!liteMode && (
          <group rotation={[0.22, 0.3, -0.28]}>
            <Line
              points={orbitPts}
              color="#73BFFF"
              lineWidth={0.75}
              transparent
              opacity={0.22}
            />
            <mesh ref={satRef} position={[1.18, 0, 0]}>
              <sphereGeometry args={[0.015, 12, 12]} />
              <meshBasicMaterial color="#42D9E8" />
            </mesh>
          </group>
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
        toneMappingExposure: 1.1,
      }}
      aria-label="Visualização 3D cinematográfica da Terra com nuvens reais, luzes urbanas noturnas e atmosfera azul"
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

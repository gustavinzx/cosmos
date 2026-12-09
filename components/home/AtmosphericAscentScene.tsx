"use client";

import { Stars } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  StylizedAstronaut3D,
  StylizedRocket3D,
} from "@/components/three/SpaceCharacters";
import {
  EARTH_ATMO_FRAGMENT_SHADER,
  EARTH_ATMO_VERTEX_SHADER,
  EARTH_FRAGMENT_SHADER,
  EARTH_VERTEX_SHADER,
} from "@/lib/shaders/earthShader";

export interface AtmosphericAscentSceneProps {
  /** Progresso normalizado da subida [0 = Troposfera, 1 = Espaço Profundo]. */
  progressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  liteMode: boolean;
  paused: boolean;
  onReady?: () => void;
  onWebglError?: () => void;
}

function AscentWorld({
  progressRef,
  pointerRef,
  reducedMotion,
  liteMode,
  onReady,
}: Omit<AtmosphericAscentSceneProps, "paused" | "onWebglError">) {
  const earthGroupRef = useRef<THREE.Group>(null);
  const rocketGroupRef = useRef<THREE.Group>(null);
  const astronautGroupRef = useRef<THREE.Group>(null);
  const ozoneRingRef = useRef<THREE.Mesh>(null);
  const auroraRingRef = useRef<THREE.Mesh>(null);
  const smoothProgress = useRef(0);

  const earthMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EARTH_VERTEX_SHADER,
        fragmentShader: EARTH_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 18 },
          uSunDir: { value: new THREE.Vector3(-0.65, 0.55, 0.55).normalize() },
          uLiteMode: { value: liteMode ? 1 : 0 },
          uHighlight: { value: 0 },
        },
      }),
    [] // eslint-disable-line react-hooks/exhaustive-deps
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
          uSunDir: { value: new THREE.Vector3(-0.65, 0.55, 0.55).normalize() },
        },
      }),
    []
  );

  useEffect(() => {
    earthMat.uniforms.uLiteMode.value = liteMode ? 1 : 0;
  }, [liteMode, earthMat]);

  useEffect(() => {
    onReady?.();
    return () => {
      earthMat.dispose();
      atmoMat.dispose();
    };
  }, [earthMat, atmoMat, onReady]);

  const smoothMouse = useRef({ x: 0.62, y: 0.62 });

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 16 : state.clock.getElapsedTime();

    smoothProgress.current = reducedMotion
      ? progressRef.current
      : THREE.MathUtils.damp(
          smoothProgress.current,
          progressRef.current,
          5.2,
          dt
        );
    const p = smoothProgress.current;

    smoothMouse.current.x +=
      (pointerRef.current.x - smoothMouse.current.x) * 0.06;
    smoothMouse.current.y +=
      (pointerRef.current.y - smoothMouse.current.y) * 0.06;

    earthMat.uniforms.uTime.value = t;
    const sunDir = new THREE.Vector3(
      -0.65 + (smoothMouse.current.x - 0.5) * 0.9,
      0.5 + (smoothMouse.current.y - 0.5) * 0.6,
      0.6
    ).normalize();
    (earthMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunDir);
    (atmoMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunDir);

    // A Terra começa como um horizonte gigante logo abaixo e vai recuando até virar uma esfera completa no espaço
    if (earthGroupRef.current) {
      const targetScale = THREE.MathUtils.lerp(4.6, 1.45, p);
      const targetY = THREE.MathUtils.lerp(-5.1, -0.55, p);
      const targetX = THREE.MathUtils.lerp(1.4, 2.0, p);
      const targetZ = THREE.MathUtils.lerp(-1.2, -2.4, p);
      earthGroupRef.current.scale.setScalar(targetScale);
      earthGroupRef.current.position.set(targetX, targetY, targetZ);
      if (!reducedMotion) {
        earthGroupRef.current.rotation.y += dt * 0.045;
      }
    }

    // Foguete 3D sobe suavemente da atmosfera baixa até a Exosfera
    if (rocketGroupRef.current) {
      const rocketVisible = p < 0.88;
      rocketGroupRef.current.visible = rocketVisible;
      const rx = THREE.MathUtils.lerp(1.65, 2.35, p) + Math.sin(t * 1.1) * 0.06;
      const ry = THREE.MathUtils.lerp(-0.5, 0.55, p) + Math.cos(t * 1.6) * 0.05;
      const rz = THREE.MathUtils.lerp(1.6, 0.3, p);
      rocketGroupRef.current.position.set(rx, ry, rz);
      rocketGroupRef.current.rotation.set(
        0.12,
        -0.4 + t * (reducedMotion ? 0 : 0.25),
        -0.28 - p * 0.22
      );
    }

    // Astronauta 3D aparece flutuando a partir da Termosfera / Exosfera até o Espaço Profundo
    if (astronautGroupRef.current) {
      const astroAlpha = THREE.MathUtils.smoothstep(p, 0.52, 0.78);
      astronautGroupRef.current.visible = astroAlpha > 0.02;
      const ax = THREE.MathUtils.lerp(0.6, 1.45, astroAlpha);
      const ay = THREE.MathUtils.lerp(-1.2, 0.28, astroAlpha);
      astronautGroupRef.current.position.set(ax, ay, 1.65);
      astronautGroupRef.current.scale.setScalar(0.85 * astroAlpha);
      astronautGroupRef.current.rotation.y = -0.45 + Math.sin(t * 0.7) * 0.18;
    }

    // Anel visual discreto da Camada de Ozônio (ativo próximo a p ~ 0.2)
    if (ozoneRingRef.current) {
      const ozoneOp = Math.exp(-Math.pow((p - 0.2) * 5.2, 2)) * 0.45;
      const mat = ozoneRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = ozoneOp;
      ozoneRingRef.current.visible = ozoneOp > 0.02;
    }

    // Anel sutil de Auroras na Termosfera (ativo próximo a p ~ 0.6)
    if (auroraRingRef.current) {
      const auroraOp = Math.exp(-Math.pow((p - 0.6) * 5.2, 2)) * 0.48;
      const mat = auroraRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = auroraOp;
      auroraRingRef.current.visible = auroraOp > 0.02;
    }
  });

  const segments = liteMode ? 28 : 48;

  return (
    <>
      <ambientLight intensity={0.55} color="#D4E6FF" />
      <directionalLight position={[-4, 5, 6]} intensity={2.2} color="#FFF4E0" />
      <directionalLight
        position={[4, -2, 3]}
        intensity={0.85}
        color="#5CE1E6"
      />

      <Stars
        radius={85}
        depth={40}
        count={liteMode ? 800 : 2200}
        factor={2.6}
        saturation={0.1}
        fade
        speed={reducedMotion ? 0 : 0.25}
      />

      {/* Planeta Terra em shader GLSL + camadas visuais de Ozônio e Auroras */}
      <group ref={earthGroupRef} position={[1.4, -5.1, -1.2]} scale={4.6}>
        <mesh material={earthMat}>
          <sphereGeometry args={[1, segments, segments]} />
        </mesh>
        {!liteMode && (
          <mesh material={atmoMat} scale={1.08}>
            <sphereGeometry args={[1, segments, segments]} />
          </mesh>
        )}
        {/* Halo visual da Camada de Ozônio */}
        <mesh ref={ozoneRingRef} scale={1.045} visible={false}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial
            color="#5CE1E6"
            transparent
            opacity={0}
            wireframe
          />
        </mesh>
        {/* Halo visual de Auroras na Termosfera */}
        <mesh
          ref={auroraRingRef}
          position={[0, 0.86, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          visible={false}
        >
          <ringGeometry args={[0.36, 0.56, 48]} />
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

      {/* Foguetinho 3D subindo pelas camadas atmosféricas */}
      <group ref={rocketGroupRef} position={[1.65, -0.5, 1.6]}>
        <StylizedRocket3D
          scale={0.78}
          thrust={1}
          reducedMotion={reducedMotion}
        />
      </group>

      {/* Astronauta 3D flutuando ao chegar ao espaço */}
      <group
        ref={astronautGroupRef}
        position={[1.3, 0.25, 1.65]}
        visible={false}
      >
        <StylizedAstronaut3D
          scale={0.85}
          jetpackActive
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
      }}
      aria-label="Cena 3D interativa da subida pelas camadas atmosféricas da Terra até o espaço profundo com foguete e astronauta 3D"
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          props.onWebglError?.();
        });
      }}
    >
      <AscentWorld
        progressRef={props.progressRef}
        pointerRef={props.pointerRef}
        reducedMotion={props.reducedMotion}
        liteMode={props.liteMode}
        onReady={props.onReady}
      />
    </Canvas>
  );
}

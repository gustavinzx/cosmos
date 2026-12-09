"use client";

import { Stars, useTexture } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  SpaceStudioEnvironment,
  StylizedAstronaut3D,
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
    intensity: 0.72,
    power: 2.9,
  },
  {
    color: [0.28, 0.88, 0.92] as [number, number, number],
    shellScale: 1.105,
    intensity: 0.78,
    power: 2.7,
  },
  {
    color: [0.48, 0.62, 1.0] as [number, number, number],
    shellScale: 1.165,
    intensity: 0.72,
    power: 2.8,
  },
  {
    color: [0.28, 0.88, 0.66] as [number, number, number],
    shellScale: 1.235,
    intensity: 0.8,
    power: 2.6,
  },
  {
    color: [0.95, 0.72, 0.36] as [number, number, number],
    shellScale: 1.315,
    intensity: 0.68,
    power: 2.8,
  },
  {
    color: [0.32, 0.56, 0.98] as [number, number, number],
    shellScale: 1.12,
    intensity: 0.55,
    power: 3.1,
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
  const activeShellRef = useRef<THREE.Mesh>(null);
  const activeArcRef = useRef<THREE.Mesh>(null);
  const auroraNorthRef = useRef<THREE.Mesh>(null);
  const auroraSouthRef = useRef<THREE.Mesh>(null);
  const rocketGroupRef = useRef<THREE.Group>(null);
  const astronautGroupRef = useRef<THREE.Group>(null);
  const smoothProgress = useRef(0);
  const smoothShellScale = useRef(1.06);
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

  // Casca atmosférica volumétrica Fresnel dedicada à camada ativa (sem anéis rígidos poluindo o planeta)
  const layerShellMat = useMemo(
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
          uPower: { value: 2.8 },
        },
      }),
    []
  );

  useEffect(() => {
    onReady?.();
    return () => {
      earthMat.dispose();
      baseAtmoMat.dispose();
      layerShellMat.dispose();
    };
  }, [earthMat, baseAtmoMat, layerShellMat, onReady]);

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
      earthHovered ? 0.65 : 0.0,
      dt * 6
    );

    const sunDir = new THREE.Vector3(
      -0.62 + (smoothMouse.current.x - 0.5) * 0.85,
      0.48 + (smoothMouse.current.y - 0.5) * 0.55,
      0.64
    ).normalize();
    (earthMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunDir);
    (baseAtmoMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunDir);
    (layerShellMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunDir);

    // Transição suave do halo volumétrico para a camada atmosférica selecionada
    const profile =
      LAYER_VISUAL_PROFILE[activeLayerIndex] ?? LAYER_VISUAL_PROFILE[0];
    targetColorVec.set(...profile.color);
    (layerShellMat.uniforms.uColor.value as THREE.Vector3).lerp(
      targetColorVec,
      dt * 4.5
    );
    layerShellMat.uniforms.uIntensity.value = THREE.MathUtils.lerp(
      layerShellMat.uniforms.uIntensity.value as number,
      profile.intensity,
      dt * 4.5
    );
    layerShellMat.uniforms.uPower.value = THREE.MathUtils.lerp(
      layerShellMat.uniforms.uPower.value as number,
      profile.power,
      dt * 4.5
    );

    smoothShellScale.current = THREE.MathUtils.lerp(
      smoothShellScale.current,
      profile.shellScale,
      dt * 4.8
    );
    if (activeShellRef.current) {
      activeShellRef.current.scale.setScalar(smoothShellScale.current);
    }
    if (activeArcRef.current) {
      const arcVis = activeLayerIndex < 5;
      activeArcRef.current.visible = arcVis;
      activeArcRef.current.scale.setScalar(smoothShellScale.current);
      const mat = activeArcRef.current.material as THREE.MeshBasicMaterial;
      mat.color.setRGB(...profile.color);
    }

    // Terra fotorealista ocupando com folga toda a metade direita (sem nenhum painel por cima!)
    if (earthGroupRef.current) {
      const targetScale = THREE.MathUtils.lerp(1.42, 1.15, p);
      const targetX = THREE.MathUtils.lerp(1.05, 1.18, p);
      const targetY = THREE.MathUtils.lerp(-0.08, -0.14, p);
      const targetZ = THREE.MathUtils.lerp(-0.2, -0.95, p);
      earthGroupRef.current.scale.setScalar(targetScale);
      earthGroupRef.current.position.set(targetX, targetY, targetZ);
    }

    if (earthMeshRef.current && !reducedMotion) {
      earthMeshRef.current.rotation.y += dt * 0.05;
    }

    // Auroras suaves nos polos quando Termosfera (índice 3) está ativa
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

    // Saturn V oficial da NASA sobe pela atmosfera baixa/média (Troposfera -> Mesosfera) com escape acima da barra inferior
    if (rocketGroupRef.current) {
      const rocketAlpha = 1 - THREE.MathUtils.smoothstep(p, 0.45, 0.72);
      rocketGroupRef.current.visible = rocketAlpha > 0.02;
      const rx = THREE.MathUtils.lerp(0.18, 0.34, p) + Math.sin(t * 1.0) * 0.02;
      const ry =
        THREE.MathUtils.lerp(-0.14, 0.48, p) + Math.cos(t * 1.3) * 0.025;
      rocketGroupRef.current.position.set(rx, ry, 1.32);
      rocketGroupRef.current.scale.setScalar(0.8 * Math.max(0.01, rocketAlpha));
      rocketGroupRef.current.rotation.set(
        0.08,
        0.35 + (reducedMotion ? 0 : t * 0.18),
        -0.34 - p * 0.16
      );
    }

    // Astronauta oficial da NASA em 3D (GLB) flutua em EVA com folga total da coluna de texto à esquerda
    if (astronautGroupRef.current) {
      const astroAlpha = THREE.MathUtils.smoothstep(p, 0.38, 0.65);
      astronautGroupRef.current.visible = astroAlpha > 0.02;
      astronautGroupRef.current.position.set(
        THREE.MathUtils.lerp(0.28, 0.42, astroAlpha),
        THREE.MathUtils.lerp(-0.1, 0.12, astroAlpha),
        1.58
      );
      astronautGroupRef.current.scale.setScalar(
        0.86 * Math.max(0.01, astroAlpha)
      );
      astronautGroupRef.current.rotation.set(
        0.08,
        0.38 + Math.sin(t * 0.55) * 0.14,
        -0.06
      );
    }
  });

  const segments = liteMode ? 40 : 92;

  return (
    <>
      <SpaceStudioEnvironment />
      <ambientLight intensity={0.42} color="#C8DEFF" />
      <directionalLight position={[-4, 5, 6]} intensity={2.1} color="#FFF6E6" />
      <directionalLight
        position={[4, -2, 3]}
        intensity={0.75}
        color="#5CE1E6"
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

      {/* Planeta Terra fotorealista (NASA 2K) + halo volumétrico da camada atmosférica selecionada */}
      <group ref={earthGroupRef} position={[1.05, -0.08, -0.2]} scale={1.42}>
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
          <mesh material={baseAtmoMat} scale={1.07}>
            <sphereGeometry args={[1, 64, 64]} />
          </mesh>
        )}

        {/* Casca volumétrica luminosa da camada atmosférica ativa (expande conforme a altitude) */}
        <mesh ref={activeShellRef} material={layerShellMat} scale={1.06}>
          <sphereGeometry args={[1, 64, 64]} />
        </mesh>

        {/* Único arco fino e discreto indicando a altitude exata da camada selecionada */}
        <mesh ref={activeArcRef} rotation={[0.1, 0.25, 0]}>
          <torusGeometry args={[1, 0.0045, 12, 128]} />
          <meshBasicMaterial
            color="#5CE1E6"
            transparent
            opacity={0.48}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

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
      <group ref={rocketGroupRef} position={[-0.18, -0.55, 1.32]}>
        <StylizedRocket3D
          scale={0.88}
          thrust={1}
          reducedMotion={reducedMotion}
        />
      </group>

      {/* Astronauta oficial NASA 3D em atividade extraveicular (EVA) na órbita alta */}
      <group
        ref={astronautGroupRef}
        position={[-0.05, 0.05, 1.55]}
        visible={false}
      >
        <StylizedAstronaut3D
          scale={0.92}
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
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      aria-label="Cena 3D fotorealista da Terra, camadas atmosféricas, foguete Saturn V e astronauta oficial da NASA"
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

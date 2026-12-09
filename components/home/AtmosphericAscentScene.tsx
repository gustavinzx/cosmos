"use client";

import { Html, Stars, useTexture } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  StylizedAstronaut3D,
  StylizedRocket3D,
} from "@/components/three/SpaceCharacters";
import {
  EARTH_ATMO_FRAGMENT_SHADER,
  EARTH_ATMO_VERTEX_SHADER,
  EARTH_REAL_FRAGMENT_SHADER,
  EARTH_REAL_VERTEX_SHADER,
} from "@/lib/shaders/earthShader";
import { EARTH_ATMOSPHERE_LAYERS } from "@/lib/solar/atmosphere-layers";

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

const CLICKABLE_SHELLS = [
  {
    layerIndex: 0,
    shortLabel: "Troposfera",
    altLabel: "0–12 km",
    radius: 1.045,
    color: "#5BB8FF",
    markerAngle: -0.92,
  },
  {
    layerIndex: 1,
    shortLabel: "Estratosfera · Ozônio",
    altLabel: "12–50 km",
    radius: 1.11,
    color: "#5CE1E6",
    markerAngle: -0.56,
  },
  {
    layerIndex: 2,
    shortLabel: "Mesosfera",
    altLabel: "50–85 km",
    radius: 1.185,
    color: "#7FA6FF",
    markerAngle: -0.22,
  },
  {
    layerIndex: 3,
    shortLabel: "Termosfera · Auroras",
    altLabel: "85–600 km",
    radius: 1.27,
    color: "#4CE0A8",
    markerAngle: 0.14,
  },
  {
    layerIndex: 4,
    shortLabel: "Exosfera",
    altLabel: "600–10 000 km",
    radius: 1.365,
    color: "#F4B860",
    markerAngle: 0.5,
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
  const rocketGroupRef = useRef<THREE.Group>(null);
  const astronautGroupRef = useRef<THREE.Group>(null);
  const auroraRingRef = useRef<THREE.Mesh>(null);
  const smoothProgress = useRef(0);
  const [hoveredLayerIndex, setHoveredLayerIndex] = useState<number | null>(
    null
  );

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
          uSunDir: { value: new THREE.Vector3(-0.62, 0.52, 0.58).normalize() },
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

  const smoothMouse = useRef({ x: 0.62, y: 0.62 });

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
    const sunDir = new THREE.Vector3(
      -0.62 + (smoothMouse.current.x - 0.5) * 0.85,
      0.48 + (smoothMouse.current.y - 0.5) * 0.55,
      0.64
    ).normalize();
    (earthMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunDir);
    (atmoMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunDir);

    // Terra fotorealista centrada na faixa central-direita, livre da régua de camadas à direita e do texto à esquerda
    if (earthGroupRef.current) {
      const targetScale = THREE.MathUtils.lerp(1.18, 1.0, p);
      const targetX = THREE.MathUtils.lerp(0.55, 0.65, p);
      const targetY = THREE.MathUtils.lerp(-0.18, -0.24, p);
      const targetZ = THREE.MathUtils.lerp(-0.35, -1.05, p);
      earthGroupRef.current.scale.setScalar(targetScale);
      earthGroupRef.current.position.set(targetX, targetY, targetZ);
    }

    // Rotação contínua só na esfera da Terra (deixando os anéis/marcadores clicáveis estáveis para o usuário!)
    if (earthMeshRef.current && !reducedMotion) {
      earthMeshRef.current.rotation.y += dt * 0.055;
    }

    // Foguete 3D com astronauta visível na cabine acompanha a altitude da camada ativa sem jamais cortar no topo
    if (rocketGroupRef.current) {
      const activeShell =
        CLICKABLE_SHELLS[
          Math.min(activeLayerIndex, CLICKABLE_SHELLS.length - 1)
        ];
      const earthScale = THREE.MathUtils.lerp(1.18, 1.0, p);
      const earthX = THREE.MathUtils.lerp(0.55, 0.65, p);
      const earthY = THREE.MathUtils.lerp(-0.18, -0.24, p);
      const orbitR = activeLayerIndex >= 5 ? 1.42 : activeShell.radius + 0.04;
      const targetAngle = activeLayerIndex >= 5 ? 0.64 : 0.72 - p * 0.14;

      const rx =
        earthX -
        Math.cos(targetAngle) * orbitR * earthScale * 0.9 +
        Math.sin(t * 1.1) * 0.025;
      const ry = Math.min(
        0.78,
        earthY +
          Math.sin(targetAngle) * orbitR * earthScale * 0.68 +
          Math.cos(t * 1.45) * 0.03
      );
      const rz = THREE.MathUtils.lerp(1.38, 0.92, p);

      rocketGroupRef.current.position.lerp(
        new THREE.Vector3(rx, ry, rz),
        reducedMotion ? 1 : Math.min(1, dt * 5.2)
      );
      // Orientação voltada suavemente para a câmera para destacar o astronauta dentro da cúpula
      rocketGroupRef.current.rotation.set(
        0.04,
        -0.12 + Math.sin(t * 0.65) * 0.06,
        -0.28 - p * 0.12
      );
    }

    // Astronauta 3D sai em voo livre apenas ao atingir o Espaço Profundo
    if (astronautGroupRef.current) {
      const astroAlpha = THREE.MathUtils.smoothstep(p, 0.72, 0.94);
      astronautGroupRef.current.visible = astroAlpha > 0.02;
      astronautGroupRef.current.position.set(
        THREE.MathUtils.lerp(0.1, 0.45, astroAlpha),
        THREE.MathUtils.lerp(-0.8, 0.45, astroAlpha),
        1.75
      );
      astronautGroupRef.current.scale.setScalar(0.74 * astroAlpha);
      astronautGroupRef.current.rotation.y = -0.38 + Math.sin(t * 0.7) * 0.14;
    }

    // Aurora polar sutil quando Termosfera (índice 3) está selecionada ou em hover
    if (auroraRingRef.current) {
      const auroraActive = activeLayerIndex === 3 || hoveredLayerIndex === 3;
      const mat = auroraRingRef.current.material as THREE.MeshBasicMaterial;
      const goalOp = auroraActive ? 0.62 : 0.08;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, goalOp, dt * 6);
    }
  });

  const segments = liteMode ? 40 : 88;
  const activeCount = EARTH_ATMOSPHERE_LAYERS.length;
  const clampedActive = Math.min(activeLayerIndex, activeCount - 1);

  return (
    <>
      <ambientLight intensity={0.58} color="#D4E6FF" />
      <directionalLight position={[-4, 5, 6]} intensity={2.2} color="#FFF6E6" />
      <directionalLight
        position={[4, -2, 3]}
        intensity={0.85}
        color="#5CE1E6"
      />

      <Stars
        radius={85}
        depth={40}
        count={liteMode ? 800 : 2200}
        factor={2.5}
        saturation={0.1}
        fade
        speed={reducedMotion ? 0 : 0.2}
      />

      {/* Planeta Terra fotorealista (NASA 2K) + 5 camadas atmosféricas concêntricas clicáveis em 3D */}
      <group ref={earthGroupRef} position={[1.05, -0.22, -0.2]} scale={1.52}>
        {/* Globo da Terra (começa com América do Sul / Atlântico visíveis) */}
        <mesh
          ref={earthMeshRef}
          material={earthMat}
          rotation={[0.14, 1.05, -0.18]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectLayer(0);
          }}
          onPointerOver={() => {
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "auto";
          }}
        >
          <sphereGeometry args={[1, segments, segments]} />
        </mesh>

        {/* Espalhamento atmosférico Rayleigh externo */}
        {!liteMode && (
          <mesh material={atmoMat} scale={1.085}>
            <sphereGeometry
              args={[1, Math.min(segments, 64), Math.min(segments, 64)]}
            />
          </mesh>
        )}

        {/* Aurora polar discreta no polo norte (Termosfera) */}
        <mesh
          ref={auroraRingRef}
          position={[0, 0.9, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.28, 0.44, 48]} />
          <meshBasicMaterial
            color="#4CE0A8"
            transparent
            opacity={0.08}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* As 5 camadas atmosféricas concêntricas CLICÁVEIS diretamente em 3D */}
        {CLICKABLE_SHELLS.map((shell) => {
          const isActive = clampedActive === shell.layerIndex;
          const isHovered = hoveredLayerIndex === shell.layerIndex;
          const mx = Math.cos(shell.markerAngle) * shell.radius;
          const my = Math.sin(shell.markerAngle) * shell.radius;

          return (
            <group key={shell.layerIndex}>
              {/* Casca translúcida da camada (visível com mais destaque quando selecionada/hover) */}
              <mesh scale={shell.radius}>
                <sphereGeometry args={[1, 40, 40]} />
                <meshBasicMaterial
                  color={shell.color}
                  transparent
                  opacity={isActive ? 0.14 : isHovered ? 0.09 : 0.02}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                  side={THREE.FrontSide}
                />
              </mesh>

              {/* Anel de altitude clicável (permite clicar exatamente na camada desejada sem bloqueio) */}
              <mesh
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectLayer(shell.layerIndex);
                }}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  setHoveredLayerIndex(shell.layerIndex);
                  document.body.style.cursor = "pointer";
                }}
                onPointerOut={(e) => {
                  e.stopPropagation();
                  setHoveredLayerIndex((prev) =>
                    prev === shell.layerIndex ? null : prev
                  );
                  document.body.style.cursor = "auto";
                }}
              >
                <torusGeometry
                  args={[
                    shell.radius,
                    isActive || isHovered ? 0.012 : 0.0055,
                    12,
                    96,
                  ]}
                />
                <meshBasicMaterial
                  color={shell.color}
                  transparent
                  opacity={isActive ? 0.92 : isHovered ? 0.72 : 0.28}
                />
              </mesh>

              {/* Nó interativo da camada no horizonte direito da Terra */}
              <group position={[mx, my, 0.08]}>
                <mesh
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectLayer(shell.layerIndex);
                  }}
                  onPointerOver={(e) => {
                    e.stopPropagation();
                    setHoveredLayerIndex(shell.layerIndex);
                    document.body.style.cursor = "pointer";
                  }}
                  onPointerOut={(e) => {
                    e.stopPropagation();
                    setHoveredLayerIndex((prev) =>
                      prev === shell.layerIndex ? null : prev
                    );
                    document.body.style.cursor = "auto";
                  }}
                >
                  <sphereGeometry
                    args={[isActive || isHovered ? 0.044 : 0.028, 16, 16]}
                  />
                  <meshBasicMaterial color={shell.color} />
                </mesh>

                {(isActive || isHovered) && (
                  <Html
                    position={[0, 0.14, 0]}
                    center
                    style={{ pointerEvents: "auto" }}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectLayer(shell.layerIndex)}
                      className="flex items-center gap-1.5 rounded-tag border border-cosmos-border-strong bg-cosmos-bg/92 px-2 py-0.5 font-mono text-[10px] whitespace-nowrap text-cosmos-text shadow-cosmos-nav backdrop-blur-sm"
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: shell.color }}
                      />
                      <span>{shell.shortLabel}</span>
                      <span className="text-cosmos-text-subtle">
                        {shell.altLabel}
                      </span>
                    </button>
                  </Html>
                )}
              </group>
            </group>
          );
        })}
      </group>

      {/* Foguete 3D com o Astronauta sentado dentro da cabine de vidro panorâmica */}
      <group ref={rocketGroupRef} position={[-0.2, 0.65, 1.35]}>
        <StylizedRocket3D
          scale={0.7}
          thrust={clampedActive >= 5 ? 0.45 : 1}
          reducedMotion={reducedMotion}
          showPilot
        />
      </group>

      {/* Astronauta 3D autônomo em voo livre ao chegar ao Espaço Profundo */}
      <group
        ref={astronautGroupRef}
        position={[0.45, 0.45, 1.75]}
        visible={false}
      >
        <StylizedAstronaut3D
          scale={0.74}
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
        toneMappingExposure: 1.05,
      }}
      aria-label="Cena 3D fotorealista da Terra com suas cinco camadas atmosféricas clicáveis e foguete 3D com astronauta na cabine"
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

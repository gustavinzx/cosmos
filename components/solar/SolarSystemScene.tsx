"use client";

import { Html, Stars, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import {
  EARTH_ATMO_FRAGMENT_SHADER,
  EARTH_ATMO_VERTEX_SHADER,
  EARTH_FRAGMENT_SHADER,
  EARTH_VERTEX_SHADER,
} from "@/lib/shaders/earthShader";
import {
  SUN_CORONA_FRAGMENT_SHADER,
  SUN_CORONA_VERTEX_SHADER,
  SUN_SURFACE_FRAGMENT_SHADER,
  SUN_SURFACE_VERTEX_SHADER,
} from "@/lib/shaders/sunShader";
import {
  getPlanetById,
  PLANETS,
  SUN_CONFIG,
  type PlanetData,
  type PlanetId,
} from "@/lib/solar/planets";

export interface SolarSystemSceneProps {
  selectedPlanetId: PlanetId | null;
  externalHighlightedPlanetId: PlanetId | null;
  onSelectPlanet: (id: PlanetId) => void;
  reducedMotion: boolean;
  liteMode: boolean;
  sphereSegments: number;
  starCount: number;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerNormRef: React.MutableRefObject<{ x: number; y: number }>;
  onSceneReady?: () => void;
}

const DEG_TO_RAD = Math.PI / 180;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

// ============================================================================
// Sol por shader GLSL (granulação convectiva + corona com proeminências)
// ============================================================================

function ShaderSunMesh({
  sphereGeometry,
  reducedMotion,
  liteMode,
}: {
  sphereGeometry: THREE.SphereGeometry;
  reducedMotion: boolean;
  liteMode: boolean;
}) {
  const sunRef = useRef<THREE.Mesh>(null);
  const coronaRef = useRef<THREE.Mesh>(null);
  const { camera } = useThree();

  const surfaceMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SUN_SURFACE_VERTEX_SHADER,
        fragmentShader: SUN_SURFACE_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uActivity: { value: 0.34 },
          uLiteMode: { value: liteMode ? 1 : 0 },
        },
      }),
    [] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const coronaMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SUN_CORONA_VERTEX_SHADER,
        fragmentShader: SUN_CORONA_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uActivity: { value: 0.34 },
          uHasCme: { value: 0.0 },
        },
      }),
    []
  );

  useEffect(() => {
    surfaceMaterial.uniforms.uLiteMode.value = liteMode ? 1 : 0;
  }, [liteMode, surfaceMaterial]);

  useEffect(() => {
    return () => {
      surfaceMaterial.dispose();
      coronaMaterial.dispose();
    };
  }, [surfaceMaterial, coronaMaterial]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 10 : state.clock.getElapsedTime();
    surfaceMaterial.uniforms.uTime.value = t;
    coronaMaterial.uniforms.uTime.value = t;

    if (sunRef.current && !reducedMotion) {
      sunRef.current.rotation.y += dt * 0.035;
    }
    if (coronaRef.current) {
      coronaRef.current.quaternion.copy(camera.quaternion);
    }
  });

  return (
    <group>
      <mesh
        ref={sunRef}
        geometry={sphereGeometry}
        scale={SUN_CONFIG.visualRadius}
        material={surfaceMaterial}
      />

      {!liteMode && (
        <mesh ref={coronaRef} material={coronaMaterial} scale={9.2}>
          <planeGeometry args={[1, 1]} />
        </mesh>
      )}

      <pointLight
        position={[0, 0, 0]}
        intensity={2.6}
        distance={0}
        decay={0}
        color="#FFFDF7"
      />
    </group>
  );
}

// ============================================================================
// Terra por shader GLSL (dia/noite, luzes urbanas âmbar, nuvens, atmosfera)
// ============================================================================

function ShaderEarthMesh({
  sphereGeometry,
  radius,
  isHighlighted,
  reducedMotion,
  liteMode,
  scrollProgressRef,
  pointerNormRef,
  earthPositionRef,
}: {
  sphereGeometry: THREE.SphereGeometry;
  radius: number;
  isHighlighted: boolean;
  reducedMotion: boolean;
  liteMode: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerNormRef: React.MutableRefObject<{ x: number; y: number }>;
  earthPositionRef: React.MutableRefObject<THREE.Vector3>;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { camera } = useThree();

  const surfaceMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EARTH_VERTEX_SHADER,
        fragmentShader: EARTH_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 18 },
          uSunDir: { value: new THREE.Vector3(-0.7, 0.45, 0.6).normalize() },
          uLiteMode: { value: liteMode ? 1 : 0 },
          uHighlight: { value: 0 },
        },
      }),
    [] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const atmoMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EARTH_ATMO_VERTEX_SHADER,
        fragmentShader: EARTH_ATMO_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uSunDir: { value: new THREE.Vector3(-0.7, 0.45, 0.6).normalize() },
        },
      }),
    []
  );

  useEffect(() => {
    surfaceMaterial.uniforms.uLiteMode.value = liteMode ? 1 : 0;
  }, [liteMode, surfaceMaterial]);

  useEffect(() => {
    return () => {
      surfaceMaterial.dispose();
      atmoMaterial.dispose();
    };
  }, [surfaceMaterial, atmoMaterial]);

  const smoothMouse = useRef({ x: 0.62, y: 0.62 });
  const camRight = useMemo(() => new THREE.Vector3(), []);
  const camUp = useMemo(() => new THREE.Vector3(), []);
  const camForward = useMemo(() => new THREE.Vector3(), []);
  const mouseSunDir = useMemo(() => new THREE.Vector3(), []);
  const physicalSunDir = useMemo(() => new THREE.Vector3(), []);
  const blendedSunDir = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 24 : state.clock.getElapsedTime();
    surfaceMaterial.uniforms.uTime.value = t;

    // Suaviza o ponteiro para mover a luz do Sol sobre a Terra sem trepidação
    const targetM = pointerNormRef.current;
    smoothMouse.current.x += (targetM.x - smoothMouse.current.x) * 0.08;
    smoothMouse.current.y += (targetM.y - smoothMouse.current.y) * 0.08;

    // Direção interativa no referencial da câmera (idêntica à sensação do protótipo)
    camRight.set(1, 0, 0).applyQuaternion(camera.quaternion);
    camUp.set(0, 1, 0).applyQuaternion(camera.quaternion);
    camForward.set(0, 0, 1).applyQuaternion(camera.quaternion);

    const lx = -0.72 + (smoothMouse.current.x - 0.5) * 1.25;
    const ly = 0.42 + (smoothMouse.current.y - 0.5) * 0.85;
    const lz = 0.58;
    mouseSunDir
      .set(0, 0, 0)
      .addScaledVector(camRight, lx)
      .addScaledVector(camUp, ly)
      .addScaledVector(camForward, lz)
      .normalize();

    // Direção física real (Terra -> Sol na origem) quando a câmera se afasta para o Sistema Solar
    physicalSunDir
      .copy(earthPositionRef.current)
      .multiplyScalar(-1)
      .normalize();
    if (physicalSunDir.lengthSq() < 0.001) {
      physicalSunDir.set(-1, 0, 0);
    }

    const solarBlend = smoothstep(0.62, 0.9, scrollProgressRef.current);
    blendedSunDir
      .copy(mouseSunDir)
      .lerp(physicalSunDir, solarBlend)
      .normalize();

    (surfaceMaterial.uniforms.uSunDir.value as THREE.Vector3).copy(
      blendedSunDir
    );
    (atmoMaterial.uniforms.uSunDir.value as THREE.Vector3).copy(blendedSunDir);

    const hlTarget = isHighlighted ? 1 : 0;
    surfaceMaterial.uniforms.uHighlight.value = THREE.MathUtils.damp(
      surfaceMaterial.uniforms.uHighlight.value as number,
      hlTarget,
      8,
      dt
    );

    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.y += dt * 0.095;
    }
  });

  return (
    <group>
      <mesh
        ref={meshRef}
        geometry={sphereGeometry}
        scale={radius}
        material={surfaceMaterial}
      />
      {!liteMode && (
        <mesh
          geometry={sphereGeometry}
          scale={radius * 1.09}
          material={atmoMaterial}
        />
      )}
    </group>
  );
}

// ============================================================================
// Linha de órbita fina e discreta (aparece suavemente no travelling ao Sistema Solar)
// ============================================================================

function OrbitRing({
  radius,
  highlighted,
  dimmed,
  scrollProgressRef,
  hasSelection,
}: {
  radius: number;
  highlighted: boolean;
  dimmed: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  hasSelection: boolean;
}) {
  const matRef = useRef<THREE.LineBasicMaterial>(null);

  const geometry = useMemo(() => {
    const segments = 128;
    const positions = new Float32Array(segments * 3);
    for (let i = 0; i < segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      positions[i * 3] = Math.cos(theta) * radius;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = Math.sin(theta) * radius;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [radius]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame(() => {
    if (!matRef.current) return;
    const solarVis = hasSelection
      ? 1
      : smoothstep(0.54, 0.86, scrollProgressRef.current);
    const baseOpacity = highlighted ? 0.88 : dimmed ? 0.08 : 0.56;
    matRef.current.opacity = baseOpacity * solarVis;
  });

  return (
    <lineLoop geometry={geometry}>
      <lineBasicMaterial
        ref={matRef}
        color={highlighted ? "#E5953A" : "#344156"}
        transparent
        opacity={0}
      />
    </lineLoop>
  );
}

// ============================================================================
// Anéis de Saturno com mapeamento UV radial corrigido
// ============================================================================

function SaturnRings({
  innerRadius,
  outerRadius,
  texturePath,
}: {
  innerRadius: number;
  outerRadius: number;
  texturePath: string;
}) {
  const ringTexture = useTexture(texturePath, (tex) => {
    if (!Array.isArray(tex)) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
  });

  const ringGeometry = useMemo(() => {
    const geo = new THREE.RingGeometry(innerRadius, outerRadius, 96);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    const v3 = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      v3.fromBufferAttribute(pos, i);
      const dist = v3.length();
      const u = (dist - innerRadius) / (outerRadius - innerRadius);
      uv.setXY(i, u, 0.5);
    }
    uv.needsUpdate = true;
    return geo;
  }, [innerRadius, outerRadius]);

  useEffect(() => {
    return () => {
      ringGeometry.dispose();
    };
  }, [ringGeometry]);

  return (
    <mesh geometry={ringGeometry} rotation={[-Math.PI / 2, 0, 0]}>
      <meshStandardMaterial
        map={ringTexture}
        transparent
        opacity={0.92}
        side={THREE.DoubleSide}
        roughness={0.9}
        metalness={0}
        depthWrite={false}
      />
    </mesh>
  );
}

// ============================================================================
// Esfera planetária texturizada (para os demais planetas além da Terra GLSL)
// ============================================================================

function TexturedPlanetSphere({
  planet,
  sphereGeometry,
  isHighlighted,
  reducedMotion,
}: {
  planet: PlanetData;
  sphereGeometry: THREE.SphereGeometry;
  isHighlighted: boolean;
  reducedMotion: boolean;
}) {
  const surfaceTexture = useTexture(planet.texture, (tex) => {
    if (!Array.isArray(tex)) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
  });
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.y +=
        Math.min(delta, 0.05) * planet.rotationSpeed;
    }
  });

  return (
    <mesh ref={meshRef} geometry={sphereGeometry} scale={planet.visualRadius}>
      <meshStandardMaterial
        map={surfaceTexture}
        roughness={0.88}
        metalness={0.02}
        emissive={isHighlighted ? "#E5953A" : "#000000"}
        emissiveIntensity={isHighlighted ? 0.14 : 0}
      />
    </mesh>
  );
}

// ============================================================================
// Nó individual de planeta + projeção de tela para Retícula "lock-on"
// ============================================================================

interface PlanetNodeProps {
  planet: PlanetData;
  sphereGeometry: THREE.SphereGeometry;
  isSelected: boolean;
  isHovered: boolean;
  isExternallyHighlighted: boolean;
  reducedMotion: boolean;
  liteMode: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerNormRef: React.MutableRefObject<{ x: number; y: number }>;
  onHoverChange: (id: PlanetId | null) => void;
  onSelect: (id: PlanetId) => void;
  positionsRef: React.MutableRefObject<Map<PlanetId, THREE.Vector3>>;
}

function PlanetNode({
  planet,
  sphereGeometry,
  isSelected,
  isHovered,
  isExternallyHighlighted,
  reducedMotion,
  liteMode,
  scrollProgressRef,
  pointerNormRef,
  onHoverChange,
  onSelect,
  positionsRef,
}: PlanetNodeProps) {
  const { setReticleTarget } = useObservatory();
  const { camera, size, gl } = useThree();

  const groupRef = useRef<THREE.Group>(null);
  const scaleGroupRef = useRef<THREE.Group>(null);
  const angleRef = useRef(planet.initialAngle);
  const earthPosRef = useRef(
    new THREE.Vector3(
      Math.cos(planet.initialAngle) * planet.visualDistance,
      0,
      Math.sin(planet.initialAngle) * planet.visualDistance
    )
  );

  const projCenter = useMemo(() => new THREE.Vector3(), []);
  const projEdge = useMemo(() => new THREE.Vector3(), []);
  const camRight = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const x = Math.cos(planet.initialAngle) * planet.visualDistance;
    const z = Math.sin(planet.initialAngle) * planet.visualDistance;
    positionsRef.current.set(planet.id, new THREE.Vector3(x, 0, z));
    earthPosRef.current.set(x, 0, z);
  }, [planet.id, planet.initialAngle, planet.visualDistance, positionsRef]);

  const highlighted = isHovered || isExternallyHighlighted;

  useFrame((_, delta) => {
    const clampedDelta = Math.min(delta, 0.05);
    const scrollP = scrollProgressRef.current;

    // Durante o close-up da Terra (Atos 1 e 2), desacelera a translação orbital para enquadramento estável
    const orbitSpeedScale =
      planet.id === "terra" && !isSelected ? smoothstep(0.58, 0.9, scrollP) : 1;

    if (!reducedMotion) {
      angleRef.current +=
        clampedDelta * planet.orbitalSpeed * 0.42 * orbitSpeedScale;
    }

    const x = Math.cos(angleRef.current) * planet.visualDistance;
    const z = Math.sin(angleRef.current) * planet.visualDistance;

    if (groupRef.current) {
      groupRef.current.position.set(x, 0, z);
    }

    earthPosRef.current.set(x, 0, z);
    const tracked = positionsRef.current.get(planet.id);
    if (tracked) {
      tracked.set(x, 0, z);
    } else {
      positionsRef.current.set(planet.id, new THREE.Vector3(x, 0, z));
    }

    // Destaque suave de escala no hover / tabela
    if (scaleGroupRef.current) {
      const targetScale =
        planet.id === "terra" && scrollP < 0.65 && !isSelected
          ? 1
          : highlighted
            ? 1.12
            : isSelected
              ? 1.05
              : 1;
      const next = reducedMotion
        ? targetScale
        : THREE.MathUtils.damp(
            scaleGroupRef.current.scale.x,
            targetScale,
            8,
            clampedDelta
          );
      scaleGroupRef.current.scale.setScalar(next);
    }

    // Projeta posição 3D -> viewport para a Retícula "lock-on" (hover 3D ou hover na barra de planetas)
    if (highlighted && !isSelected) {
      const rect = gl.domElement.getBoundingClientRect();
      projCenter.set(x, 0, z).project(camera);
      camRight.set(1, 0, 0).applyQuaternion(camera.quaternion);
      projEdge
        .set(x, 0, z)
        .addScaledVector(camRight, planet.visualRadius)
        .project(camera);

      const sx = rect.left + (projCenter.x * 0.5 + 0.5) * size.width;
      const sy = rect.top + (-projCenter.y * 0.5 + 0.5) * size.height;
      const ex = rect.left + (projEdge.x * 0.5 + 0.5) * size.width;
      const ey = rect.top + (-projEdge.y * 0.5 + 0.5) * size.height;
      const radiusPx = Math.max(22, Math.hypot(ex - sx, ey - sy));

      setReticleTarget({
        id: planet.id,
        label: planet.name.toUpperCase(),
        metric: planet.facts.diameter,
        x: sx,
        y: sy,
        radius: radiusPx,
      });
    }
  });

  const tiltRad = planet.axialTiltDeg * DEG_TO_RAD;
  const hitRadius =
    planet.id === "terra"
      ? planet.visualRadius * 1.06
      : Math.max(planet.visualRadius * 1.48, 0.65);

  return (
    <group
      ref={groupRef}
      position={[
        Math.cos(planet.initialAngle) * planet.visualDistance,
        0,
        Math.sin(planet.initialAngle) * planet.visualDistance,
      ]}
    >
      <group ref={scaleGroupRef}>
        <group rotation={[0, 0, tiltRad]}>
          {/* Hitbox acessível para ponteiro / toque */}
          <mesh
            geometry={sphereGeometry}
            scale={hitRadius}
            onPointerOver={(event) => {
              event.stopPropagation();
              onHoverChange(planet.id);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={(event) => {
              event.stopPropagation();
              onHoverChange(null);
              setReticleTarget(null);
              document.body.style.cursor = "auto";
            }}
            onClick={(event) => {
              event.stopPropagation();
              setReticleTarget(null);
              onSelect(planet.id);
            }}
          >
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>

          {/* Terra: shader GLSL autoral; demais planetas: texturas sRGB verificadas */}
          {planet.id === "terra" ? (
            <ShaderEarthMesh
              sphereGeometry={sphereGeometry}
              radius={planet.visualRadius}
              isHighlighted={highlighted}
              reducedMotion={reducedMotion}
              liteMode={liteMode}
              scrollProgressRef={scrollProgressRef}
              pointerNormRef={pointerNormRef}
              earthPositionRef={earthPosRef}
            />
          ) : (
            <TexturedPlanetSphere
              planet={planet}
              sphereGeometry={sphereGeometry}
              isHighlighted={highlighted}
              reducedMotion={reducedMotion}
            />
          )}

          {/* Realce direto em âmbar para toque / foco por teclado */}
          {(highlighted || isSelected) && (
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry
                args={[
                  planet.visualRadius * 1.18,
                  planet.visualRadius * 1.24,
                  48,
                ]}
              />
              <meshBasicMaterial
                color="#E5953A"
                transparent
                opacity={isSelected ? 0.55 : 0.72}
                side={THREE.DoubleSide}
              />
            </mesh>
          )}

          {/* Anéis de Saturno */}
          {planet.ring && (
            <SaturnRings
              innerRadius={planet.ring.innerRadius}
              outerRadius={planet.ring.outerRadius}
              texturePath={planet.ring.texture}
            />
          )}
        </group>

        {/* Rótulo fallback no hover quando reduced-motion desliga a retícula */}
        {reducedMotion && highlighted && !isSelected && (
          <Html
            position={[0, planet.visualRadius + 0.55, 0]}
            center
            style={{ pointerEvents: "none" }}
          >
            <div className="rounded-tag border border-cosmos-border-strong bg-cosmos-bg/92 px-2 py-0.5 font-mono text-[11px] whitespace-nowrap text-cosmos-text">
              {planet.name} · {planet.facts.diameter}
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}

// ============================================================================
// Rig de câmera persistente: Travelling Terra (Ato 1 -> Ato 2) -> Sistema Solar (Ato 3)
// ============================================================================

function CameraRig({
  selectedPlanetId,
  reducedMotion,
  scrollProgressRef,
  positionsRef,
}: {
  selectedPlanetId: PlanetId | null;
  reducedMotion: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  positionsRef: React.MutableRefObject<Map<PlanetId, THREE.Vector3>>;
}) {
  const initializedRef = useRef(false);
  const currentLookAt = useRef(new THREE.Vector3());
  const desiredPos = useRef(new THREE.Vector3());
  const desiredLookAt = useRef(new THREE.Vector3());
  const earthAct1Pos = useRef(new THREE.Vector3());
  const earthAct1Look = useRef(new THREE.Vector3());
  const earthAct2Pos = useRef(new THREE.Vector3());
  const earthAct2Look = useRef(new THREE.Vector3());
  const solarPos = useRef(new THREE.Vector3());
  const solarLook = useRef(new THREE.Vector3());
  const radialVec = useRef(new THREE.Vector3());
  const tangentVec = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    const clampedDelta = Math.min(delta, 0.05);
    const width = state.size.width;
    const isDesktop = width >= 1024;
    const isCompactDesktop = width >= 1024 && width <= 1366;
    const selectedPlanet = getPlanetById(selectedPlanetId);

    if (selectedPlanet) {
      const planetPos = positionsRef.current.get(selectedPlanet.id);
      if (planetPos) {
        radialVec.current.copy(planetPos).normalize();
        if (radialVec.current.lengthSq() < 0.001) {
          radialVec.current.set(1, 0, 0);
        }
        tangentVec.current.set(-radialVec.current.z, 0, radialVec.current.x);

        const viewDist = Math.max(selectedPlanet.visualRadius * 4.2, 2.05);
        const sideShift = isDesktop ? selectedPlanet.visualRadius * 1.45 : 0;

        desiredPos.current
          .copy(planetPos)
          .addScaledVector(radialVec.current, viewDist * 0.72)
          .addScaledVector(tangentVec.current, viewDist * 0.74);
        desiredPos.current.y = selectedPlanet.visualRadius * 1.05 + 0.42;

        desiredLookAt.current
          .copy(planetPos)
          .addScaledVector(tangentVec.current, sideShift * 0.55);
      }
    } else {
      const p = scrollProgressRef.current;
      const t = reducedMotion ? 0 : state.clock.getElapsedTime();
      const earthPos =
        positionsRef.current.get("terra") ?? new THREE.Vector3(-3.2, 0, -5.3);

      // Eixo local em torno da Terra olhando do lado externo para o centro
      radialVec.current.copy(earthPos).normalize();
      if (radialVec.current.lengthSq() < 0.001) {
        radialVec.current.set(0, 0, 1);
      }
      tangentVec.current.set(-radialVec.current.z, 0, radialVec.current.x);

      // Ato 1 (p = 0): Terra à direita, área do título à esquerda limpa
      const act1Dist = isDesktop ? 1.72 : 2.15;
      const act1ShiftLeft = isDesktop ? -0.44 : 0;
      const act1ShiftUp = isDesktop ? 0.04 : 0.22;

      earthAct1Pos.current
        .copy(earthPos)
        .addScaledVector(radialVec.current, act1Dist)
        .addScaledVector(tangentVec.current, act1ShiftLeft);
      earthAct1Pos.current.y = act1ShiftUp + Math.sin(t * 0.28) * 0.03;

      earthAct1Look.current
        .copy(earthPos)
        .addScaledVector(tangentVec.current, act1ShiftLeft);
      earthAct1Look.current.y = act1ShiftUp;

      // Ato 2 (p = 0.5): Terra centralizada e mais próxima, destacando luzes noturnas e atmosfera
      const act2Dist = isDesktop ? 1.32 : 1.72;
      earthAct2Pos.current
        .copy(earthPos)
        .addScaledVector(radialVec.current, act2Dist * 0.94)
        .addScaledVector(tangentVec.current, act2Dist * 0.34);
      earthAct2Pos.current.y = 0.06;
      earthAct2Look.current.copy(earthPos);

      // Ato 3 (p = 1.0): Vista completa do Sistema Solar
      const driftX = Math.sin(t * 0.09) * 1.1;
      const driftY = Math.cos(t * 0.07) * 0.5;
      if (isCompactDesktop) {
        solarPos.current.set(-6.8 + driftX * 0.7, 12.2 + driftY * 0.7, 26.2);
        solarLook.current.set(-5.8, 0.8, 0);
      } else if (isDesktop) {
        solarPos.current.set(-5.2 + driftX, 11.8 + driftY, 24.8);
        solarLook.current.set(-4.6, 0.8, 0);
      } else {
        solarPos.current.set(-1.2 + driftX * 0.4, 13.4 + driftY * 0.35, 30.5);
        solarLook.current.set(-0.9, 3.8, 0);
      }

      if (p <= 0.5) {
        const k = smoothstep(0.0, 0.5, p);
        desiredPos.current
          .copy(earthAct1Pos.current)
          .lerp(earthAct2Pos.current, k);
        desiredLookAt.current
          .copy(earthAct1Look.current)
          .lerp(earthAct2Look.current, k);
      } else {
        const k = smoothstep(0.5, 1.0, p);
        desiredPos.current.copy(earthAct2Pos.current).lerp(solarPos.current, k);
        desiredLookAt.current
          .copy(earthAct2Look.current)
          .lerp(solarLook.current, k);
      }
    }

    if (!initializedRef.current || reducedMotion) {
      state.camera.position.copy(desiredPos.current);
      currentLookAt.current.copy(desiredLookAt.current);
      initializedRef.current = true;
    } else {
      const lambda = selectedPlanet ? 4.8 : 5.2;
      state.camera.position.set(
        THREE.MathUtils.damp(
          state.camera.position.x,
          desiredPos.current.x,
          lambda,
          clampedDelta
        ),
        THREE.MathUtils.damp(
          state.camera.position.y,
          desiredPos.current.y,
          lambda,
          clampedDelta
        ),
        THREE.MathUtils.damp(
          state.camera.position.z,
          desiredPos.current.z,
          lambda,
          clampedDelta
        )
      );

      currentLookAt.current.set(
        THREE.MathUtils.damp(
          currentLookAt.current.x,
          desiredLookAt.current.x,
          lambda,
          clampedDelta
        ),
        THREE.MathUtils.damp(
          currentLookAt.current.y,
          desiredLookAt.current.y,
          lambda,
          clampedDelta
        ),
        THREE.MathUtils.damp(
          currentLookAt.current.z,
          desiredLookAt.current.z,
          lambda,
          clampedDelta
        )
      );
    }

    state.camera.lookAt(currentLookAt.current);
  });

  return null;
}

// ============================================================================
// Cena completa persistente (Terra GLSL -> Sistema Solar com Sol GLSL)
// ============================================================================

export function SolarSystemScene({
  selectedPlanetId,
  externalHighlightedPlanetId,
  onSelectPlanet,
  reducedMotion,
  liteMode,
  sphereSegments,
  starCount,
  scrollProgressRef,
  pointerNormRef,
  onSceneReady,
}: SolarSystemSceneProps) {
  const { setReticleTarget } = useObservatory();
  const [hoveredPlanetId, setHoveredPlanetId] = useState<PlanetId | null>(null);
  const positionsRef = useRef<Map<PlanetId, THREE.Vector3>>(new Map());

  const effectiveSegments = liteMode
    ? Math.min(sphereSegments, 24)
    : Math.max(sphereSegments, 44);

  const sharedSphereGeometry = useMemo(
    () => new THREE.SphereGeometry(1, effectiveSegments, effectiveSegments),
    [effectiveSegments]
  );

  useEffect(() => {
    return () => {
      sharedSphereGeometry.dispose();
      setReticleTarget(null);
      document.body.style.cursor = "auto";
    };
  }, [sharedSphereGeometry, setReticleTarget]);

  // Libera retícula quando nenhum planeta está destacado nem em hover
  useEffect(() => {
    if (!hoveredPlanetId && !externalHighlightedPlanetId) {
      setReticleTarget(null);
    }
  }, [hoveredPlanetId, externalHighlightedPlanetId, setReticleTarget]);

  useEffect(() => {
    onSceneReady?.();
  }, [onSceneReady]);

  return (
    <>
      <ambientLight intensity={0.44} color="#DCE7F5" />
      <hemisphereLight args={["#E8F1FC", "#182132", 0.28]} />

      {starCount > 0 && (
        <Stars
          radius={95}
          depth={45}
          count={liteMode ? Math.round(starCount * 0.45) : starCount}
          factor={2.4}
          saturation={0}
          fade
          speed={reducedMotion ? 0 : 0.2}
        />
      )}

      <ShaderSunMesh
        sphereGeometry={sharedSphereGeometry}
        reducedMotion={reducedMotion}
        liteMode={liteMode}
      />

      {PLANETS.map((planet) => {
        const isSelected = selectedPlanetId === planet.id;
        const isHovered = hoveredPlanetId === planet.id;
        const isExternal = externalHighlightedPlanetId === planet.id;
        const isDimmed = selectedPlanetId !== null && !isSelected;
        return (
          <group key={planet.id}>
            <OrbitRing
              radius={planet.visualDistance}
              highlighted={
                isSelected || (!selectedPlanetId && (isHovered || isExternal))
              }
              dimmed={isDimmed}
              scrollProgressRef={scrollProgressRef}
              hasSelection={selectedPlanetId !== null}
            />
            <PlanetNode
              planet={planet}
              sphereGeometry={sharedSphereGeometry}
              isSelected={isSelected}
              isHovered={isHovered}
              isExternallyHighlighted={isExternal}
              reducedMotion={reducedMotion}
              liteMode={liteMode}
              scrollProgressRef={scrollProgressRef}
              pointerNormRef={pointerNormRef}
              onHoverChange={setHoveredPlanetId}
              onSelect={onSelectPlanet}
              positionsRef={positionsRef}
            />
          </group>
        );
      })}

      <CameraRig
        selectedPlanetId={selectedPlanetId}
        reducedMotion={reducedMotion}
        scrollProgressRef={scrollProgressRef}
        positionsRef={positionsRef}
      />
    </>
  );
}

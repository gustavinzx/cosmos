"use client";

import { Html, OrbitControls } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { HostStarNode } from "@/lib/star-map/stars";

const SCALE_RINGS_LY = [10, 50, 100, 500] as const;

const STAR_POINTS_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  varying vec3 vColor;

  void main() {
    vColor = aColor;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float dist = max(-mvPosition.z, 1.0);
    gl_PointSize = clamp(aSize * (210.0 / dist), 2.5, 22.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const STAR_POINTS_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float d = length(centered);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.08, d);
    float hot = smoothstep(0.24, 0.0, d);
    vec3 col = mix(vColor, vec3(1.0), hot * 0.45);
    gl_FragColor = vec4(col, core * 0.92);
  }
`;

function ScaleRing({ radiusLy }: { radiusLy: number }) {
  const geometry = useMemo(() => {
    const segments = 128;
    const positions = new Float32Array(segments * 3);
    for (let i = 0; i < segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      positions[i * 3] = Math.cos(theta) * radiusLy;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = Math.sin(theta) * radiusLy;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [radiusLy]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  return (
    <group>
      <lineLoop geometry={geometry}>
        <lineBasicMaterial color="#2C384A" transparent opacity={0.55} />
      </lineLoop>
      <Html
        position={[radiusLy, 0.4, 0]}
        center
        style={{ pointerEvents: "none" }}
      >
        <span className="font-mono text-[10px] whitespace-nowrap text-cosmos-text-subtle">
          {radiusLy} al
        </span>
      </Html>
    </group>
  );
}

export interface StarNeighborhoodSceneProps {
  stars: HostStarNode[];
  selectedStarId: string | null;
  onSelectStar: (star: HostStarNode | null) => void;
  resetSignal: number;
  reducedMotion: boolean;
  onReady?: () => void;
}

export function StarNeighborhoodScene({
  stars,
  selectedStarId,
  onSelectStar,
  resetSignal,
  reducedMotion,
  onReady,
}: StarNeighborhoodSceneProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const [hoveredStar, setHoveredStar] = useState<HostStarNode | null>(null);

  const desiredTarget = useRef(new THREE.Vector3(0, 0, 0));
  const desiredCamPos = useRef(new THREE.Vector3(0, 58, 128));
  const isAnimatingCamera = useRef(false);

  const selectedStar = useMemo(
    () => stars.find((s) => s.id === selectedStarId) ?? null,
    [stars, selectedStarId]
  );

  // As 5 estrelas mais próximas recebem rótulo discreto em mono (além do Sol e hover/seleção)
  const closestLabels = useMemo(() => stars.slice(0, 5), [stars]);

  // Um único BufferGeometry + Points draw call para milhares de estrelas
  const { pointsGeometry, pointsMaterial } = useMemo(() => {
    const count = stars.length;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const color = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const star = stars[i];
      positions[i * 3] = star.x;
      positions[i * 3 + 1] = star.y;
      positions[i * 3 + 2] = star.z;

      color.set(star.colorHex);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      const radiusFactor = star.starRadiusSolar
        ? Math.min(2.6, Math.max(0.85, Math.pow(star.starRadiusSolar, 0.35)))
        : 1.05;
      const multiPlanetBoost = star.planetCount >= 3 ? 0.45 : 0;
      sizes[i] = 2.6 * radiusFactor + multiPlanetBoost;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.computeBoundingSphere();

    const mat = new THREE.ShaderMaterial({
      vertexShader: STAR_POINTS_VERTEX_SHADER,
      fragmentShader: STAR_POINTS_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { pointsGeometry: geo, pointsMaterial: mat };
  }, [stars]);

  useEffect(() => {
    onReady?.();
    return () => {
      pointsGeometry.dispose();
      pointsMaterial.dispose();
      document.body.style.cursor = "auto";
    };
  }, [pointsGeometry, pointsMaterial, onReady]);

  // Foca a câmera suavemente na estrela selecionada
  useEffect(() => {
    if (!selectedStar) return;
    desiredTarget.current.set(selectedStar.x, selectedStar.y, selectedStar.z);
    const offsetDist = Math.max(
      14,
      Math.min(46, selectedStar.distanceLightYears * 0.25 + 14)
    );
    desiredCamPos.current.set(
      selectedStar.x + offsetDist * 0.65,
      selectedStar.y + offsetDist * 0.45,
      selectedStar.z + offsetDist * 0.85
    );
    isAnimatingCamera.current = true;
  }, [selectedStar]);

  // Botão "Voltar ao Sol"
  useEffect(() => {
    if (resetSignal === 0) return;
    desiredTarget.current.set(0, 0, 0);
    desiredCamPos.current.set(0, 58, 128);
    isAnimatingCamera.current = true;
  }, [resetSignal]);

  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (!controls || !isAnimatingCamera.current) return;

    const clamped = Math.min(delta, 0.05);
    if (reducedMotion) {
      state.camera.position.copy(desiredCamPos.current);
      controls.target.copy(desiredTarget.current);
      controls.update();
      isAnimatingCamera.current = false;
      return;
    }

    const lambda = 4.6;
    const nextCamX = THREE.MathUtils.damp(
      state.camera.position.x,
      desiredCamPos.current.x,
      lambda,
      clamped
    );
    const nextCamY = THREE.MathUtils.damp(
      state.camera.position.y,
      desiredCamPos.current.y,
      lambda,
      clamped
    );
    const nextCamZ = THREE.MathUtils.damp(
      state.camera.position.z,
      desiredCamPos.current.z,
      lambda,
      clamped
    );
    state.camera.position.set(nextCamX, nextCamY, nextCamZ);

    controls.target.x = THREE.MathUtils.damp(
      controls.target.x,
      desiredTarget.current.x,
      lambda,
      clamped
    );
    controls.target.y = THREE.MathUtils.damp(
      controls.target.y,
      desiredTarget.current.y,
      lambda,
      clamped
    );
    controls.target.z = THREE.MathUtils.damp(
      controls.target.z,
      desiredTarget.current.z,
      lambda,
      clamped
    );
    controls.update();

    if (
      state.camera.position.distanceTo(desiredCamPos.current) < 0.25 &&
      controls.target.distanceTo(desiredTarget.current) < 0.15
    ) {
      isAnimatingCamera.current = false;
    }
  });

  function handlePointerMove(event: ThreeEvent<PointerEvent>) {
    if (typeof event.index === "number" && stars[event.index]) {
      event.stopPropagation();
      setHoveredStar(stars[event.index]);
      document.body.style.cursor = "pointer";
    }
  }

  function handlePointerOut() {
    setHoveredStar(null);
    document.body.style.cursor = "auto";
  }

  function handleClick(event: ThreeEvent<MouseEvent>) {
    if (typeof event.index === "number" && stars[event.index]) {
      event.stopPropagation();
      onSelectStar(stars[event.index]);
    }
  }

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        enableDamping={!reducedMotion}
        dampingFactor={0.08}
        minDistance={4}
        maxDistance={1800}
        onStart={() => {
          isAnimatingCamera.current = false;
        }}
      />

      {/* Sol na origem (0, 0, 0) */}
      <group position={[0, 0, 0]}>
        <mesh>
          <sphereGeometry args={[1.1, 20, 20]} />
          <meshBasicMaterial color="#E5953A" />
        </mesh>
        <Html position={[0, 2.2, 0]} center style={{ pointerEvents: "none" }}>
          <span className="rounded-tag border border-cosmos-accent/60 bg-cosmos-bg/90 px-1.5 py-0.5 font-mono text-[10px] whitespace-nowrap text-cosmos-accent">
            Sol · 0 al
          </span>
        </Html>
      </group>

      {/* Anéis de escala em anos-luz no plano equatorial */}
      {SCALE_RINGS_LY.map((radius) => (
        <ScaleRing key={radius} radiusLy={radius} />
      ))}

      {/* Campo de estrelas hospedeiras (1 draw call) */}
      <points
        geometry={pointsGeometry}
        material={pointsMaterial}
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      />

      {/* Destaque visual da estrela selecionada */}
      {selectedStar && (
        <group position={[selectedStar.x, selectedStar.y, selectedStar.z]}>
          <mesh>
            <ringGeometry args={[1.4, 1.8, 32]} />
            <meshBasicMaterial
              color="#E5953A"
              side={THREE.DoubleSide}
              transparent
              opacity={0.9}
            />
          </mesh>
          <Html position={[0, 2.6, 0]} center style={{ pointerEvents: "none" }}>
            <div className="rounded-tag border border-cosmos-accent bg-cosmos-bg/95 px-2 py-0.5 font-mono text-[11px] whitespace-nowrap text-cosmos-text">
              {selectedStar.name} · {selectedStar.distanceLightYears} al
            </div>
          </Html>
        </group>
      )}

      {/* Rótulo sob o cursor */}
      {hoveredStar && hoveredStar.id !== selectedStar?.id && (
        <Html
          position={[hoveredStar.x, hoveredStar.y + 2.2, hoveredStar.z]}
          center
          style={{ pointerEvents: "none" }}
        >
          <div className="rounded-tag border border-cosmos-border-strong bg-cosmos-bg/92 px-2 py-0.5 font-mono text-[10px] whitespace-nowrap text-cosmos-text">
            {hoveredStar.name} · {hoveredStar.distanceLightYears} al
          </div>
        </Html>
      )}

      {/* Rótulos discretos apenas para as 5 estrelas mais próximas */}
      {closestLabels.map((star) => {
        if (star.id === selectedStar?.id || star.id === hoveredStar?.id) {
          return null;
        }
        return (
          <Html
            key={`near-${star.id}`}
            position={[star.x, star.y + 1.7, star.z]}
            center
            style={{ pointerEvents: "none" }}
          >
            <span className="font-mono text-[10px] whitespace-nowrap text-cosmos-text-subtle">
              {star.name}
            </span>
          </Html>
        );
      })}
    </>
  );
}

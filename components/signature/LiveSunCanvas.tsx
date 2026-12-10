"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import {
  SUN_CORONA_FRAGMENT_SHADER,
  SUN_CORONA_VERTEX_SHADER,
  SUN_SURFACE_FRAGMENT_SHADER,
  SUN_SURFACE_VERTEX_SHADER,
} from "@/lib/shaders/sunShader";

export interface LiveSunCanvasProps {
  /** Intensidade normalizada da atividade solar real (0 = calmo, 0.55 = classe M, 1.0 = classe X ou CME à Terra). */
  activityLevel: number;
  hasEarthDirectedCme: boolean;
  strongestClassLabel: string;
}

function SunActivityScene({
  activityLevel,
  hasEarthDirectedCme,
  strongestClassLabel,
  reducedMotion,
  liteMode,
}: LiveSunCanvasProps & { reducedMotion: boolean; liteMode: boolean }) {
  const { setReticleTarget } = useObservatory();
  const { camera, size, gl } = useThree();
  const sunGroupRef = useRef<THREE.Group>(null);
  const hoveredRef = useRef(false);

  const surfaceMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SUN_SURFACE_VERTEX_SHADER,
        fragmentShader: SUN_SURFACE_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uActivity: { value: activityLevel },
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
          uActivity: { value: activityLevel },
          uHasCme: { value: hasEarthDirectedCme ? 1 : 0 },
        },
      }),
    [] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const surfaceMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const coronaMatRef = useRef<THREE.ShaderMaterial | null>(null);

  useEffect(() => {
    surfaceMatRef.current = surfaceMaterial;
    coronaMatRef.current = coronaMaterial;
    return () => {
      surfaceMatRef.current = null;
      coronaMatRef.current = null;
      surfaceMaterial.dispose();
      coronaMaterial.dispose();
      setReticleTarget(null);
    };
  }, [surfaceMaterial, coronaMaterial, setReticleTarget]);

  useEffect(() => {
    if (surfaceMatRef.current) {
      surfaceMatRef.current.uniforms.uActivity.value = activityLevel;
      surfaceMatRef.current.uniforms.uLiteMode.value = liteMode ? 1 : 0;
    }
    if (coronaMatRef.current) {
      coronaMatRef.current.uniforms.uActivity.value = activityLevel;
      coronaMatRef.current.uniforms.uHasCme.value = hasEarthDirectedCme ? 1 : 0;
    }
  }, [activityLevel, hasEarthDirectedCme, liteMode]);

  const projectedVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 12 : state.clock.getElapsedTime();
    if (surfaceMatRef.current) {
      surfaceMatRef.current.uniforms.uTime.value = t;
    }
    if (coronaMatRef.current) {
      coronaMatRef.current.uniforms.uTime.value = t;
    }

    if (sunGroupRef.current && !reducedMotion) {
      sunGroupRef.current.rotation.y += dt * 0.07;
    }

    if (hoveredRef.current) {
      const rect = gl.domElement.getBoundingClientRect();
      projectedVec.set(0, 0, 0).project(camera);
      const sx = rect.left + (projectedVec.x * 0.5 + 0.5) * size.width;
      const sy = rect.top + (-projectedVec.y * 0.5 + 0.5) * size.height;
      setReticleTarget({
        id: "sol-hoje",
        label: "SOL",
        metric: hasEarthDirectedCme
          ? "CME DIRECIONADA À TERRA"
          : strongestClassLabel,
        x: sx,
        y: sy,
        radius: Math.min(rect.width, rect.height) * 0.34,
      });
    }
  });

  return (
    <group>
      <mesh material={coronaMaterial} position={[0, 0, -0.05]}>
        <planeGeometry args={[5.4, 5.4]} />
      </mesh>
      <group
        ref={sunGroupRef}
        onPointerOver={() => {
          hoveredRef.current = true;
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          hoveredRef.current = false;
          document.body.style.cursor = "auto";
          setReticleTarget(null);
        }}
      >
        <mesh material={surfaceMaterial}>
          <sphereGeometry
            args={[1.18, liteMode ? 24 : 44, liteMode ? 24 : 44]}
          />
        </mesh>
      </group>
    </group>
  );
}

export function LiveSunCanvas(props: LiveSunCanvasProps) {
  const { liteMode, reducedMotion } = useObservatory();
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.05 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const isElevated = props.activityLevel >= 0.5 || props.hasEarthDirectedCme;

  if (webglError || liteMode) {
    return (
      <div
        ref={containerRef}
        className="relative flex h-56 w-full flex-col items-center justify-center border border-cosmos-border bg-cosmos-bg/80 p-4"
        aria-label={`Representação solar estática — ${props.strongestClassLabel}`}
      >
        <svg viewBox="0 0 180 180" className="h-36 w-36" aria-hidden="true">
          <defs>
            <radialGradient id="sunFallbackGrad" cx="45%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#FFF4D4" />
              <stop offset="55%" stopColor="#E5953A" />
              <stop offset="100%" stopColor="#8F2E09" />
            </radialGradient>
          </defs>
          <circle
            cx="90"
            cy="90"
            r="74"
            fill="none"
            stroke="#E5953A"
            strokeOpacity={isElevated ? 0.45 : 0.18}
            strokeDasharray="3 5"
          />
          <circle cx="90" cy="90" r="52" fill="url(#sunFallbackGrad)" />
          {isElevated && (
            <path
              d="M 134 62 Q 162 46 154 88"
              fill="none"
              stroke="#F2A23A"
              strokeWidth="2"
            />
          )}
        </svg>
        <p className="mt-2 font-mono text-[10px] text-cosmos-text-subtle">
          {liteMode ? "Sol (Modo leve estático)" : "Sol (fallback sem WebGL)"}
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative h-56 w-full overflow-hidden border border-cosmos-border bg-[#05070A]"
      role="img"
      aria-label={`Simulação em shader GLSL da fotosfera solar reagindo aos dados reais: ${props.strongestClassLabel}`}
    >
      <Canvas
        dpr={[1, 1.5]}
        frameloop={inView && tabVisible ? "always" : "demand"}
        camera={{ position: [0, 0, 4.1], fov: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setWebglError(true);
          });
        }}
      >
        <SunActivityScene
          {...props}
          reducedMotion={reducedMotion}
          liteMode={liteMode}
        />
      </Canvas>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#05070A]/92 via-[#05070A]/55 to-transparent px-3 pt-6 pb-2 font-mono text-[10px] text-cosmos-text-subtle">
        <span>SOL · SHADER GLSL</span>
        <span
          className={
            isElevated ? "text-cosmos-accent" : "text-cosmos-text-muted"
          }
        >
          {props.hasEarthDirectedCme
            ? "CME DIRECIONADA À TERRA"
            : props.strongestClassLabel}
        </span>
      </div>
    </div>
  );
}

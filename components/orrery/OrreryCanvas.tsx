"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/Skeleton";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import { computePlanetHeliocentricPosition } from "@/lib/solar/ephemeris";
import type { PlanetId } from "@/lib/solar/planets";
import { PLANETS } from "@/lib/solar/planets";

const OrreryScene = dynamic(
  () => import("./OrreryScene").then((mod) => mod.OrreryScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-cosmos-bg">
        <Skeleton className="h-full w-full" />
      </div>
    ),
  }
);

function detectWebglSupport(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

function StaticOrreryFallback({
  dateMs,
  followedPlanetId,
  onSelectPlanet,
}: {
  dateMs: number;
  followedPlanetId: PlanetId | null;
  onSelectPlanet: (id: PlanetId) => void;
}) {
  const date = new Date(dateMs);
  const size = 420;
  const cx = size / 2;
  const cy = size / 2;

  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-cosmos-bg p-4">
      <p className="mb-3 font-mono text-xs text-cosmos-text-muted">
        Projeção eclíptica 2D (fallback sem WebGL)
      </p>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="max-h-[360px] w-full max-w-[360px]"
        role="img"
        aria-label="Mapa 2D das posições eclípticas dos planetas do Sistema Solar"
      >
        <circle cx={cx} cy={cy} r={6} fill={COSMOS_COLORS.ignition} />
        {PLANETS.map((planet, index) => {
          const pos = computePlanetHeliocentricPosition(planet.id, date);
          const r = 24 + index * 22;
          const angleRad = (pos.longitudeDeg * Math.PI) / 180;
          const px = cx + Math.cos(angleRad) * r;
          const py = cy - Math.sin(angleRad) * r;
          const isSelected = followedPlanetId === planet.id;
          return (
            <g
              key={planet.id}
              className="cursor-pointer"
              onClick={() => onSelectPlanet(planet.id)}
            >
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke={
                  isSelected ? COSMOS_COLORS.ignition : COSMOS_COLORS.line
                }
                strokeWidth={isSelected ? 1.2 : 0.8}
              />
              <circle
                cx={px}
                cy={py}
                r={isSelected ? 5 : 3.5}
                fill={isSelected ? COSMOS_COLORS.ignition : COSMOS_COLORS.text}
              />
              <text
                x={px + 7}
                y={py + 3}
                fill={
                  isSelected ? COSMOS_COLORS.ignition : COSMOS_COLORS.textMuted
                }
                fontSize="9"
                fontFamily="monospace"
              >
                {planet.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function OrreryCanvas({
  dateMs,
  realDistanceScale,
  realSizeScale,
  followedPlanetId,
  highlightedPlanetId = null,
  onSelectPlanet,
  reducedMotion,
}: {
  dateMs: number;
  realDistanceScale: boolean;
  realSizeScale: boolean;
  followedPlanetId: PlanetId | null;
  highlightedPlanetId?: PlanetId | null;
  onSelectPlanet: (planetId: PlanetId) => void;
  reducedMotion: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setWebglAvailable(detectWebglSupport());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", handleVis);
    return () => document.removeEventListener("visibilitychange", handleVis);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-[460px] w-full overflow-hidden rounded-control border border-cosmos-border bg-cosmos-bg sm:h-[540px] lg:h-[600px]"
    >
      {webglAvailable ? (
        <OrreryScene
          dateMs={dateMs}
          realDistanceScale={realDistanceScale}
          realSizeScale={realSizeScale}
          followedPlanetId={followedPlanetId}
          highlightedPlanetId={highlightedPlanetId}
          onSelectPlanet={onSelectPlanet}
          reducedMotion={reducedMotion}
          isActive={inView && tabVisible}
          onWebglError={() => setWebglAvailable(false)}
        />
      ) : (
        <StaticOrreryFallback
          dateMs={dateMs}
          followedPlanetId={followedPlanetId ?? highlightedPlanetId}
          onSelectPlanet={onSelectPlanet}
        />
      )}
    </div>
  );
}

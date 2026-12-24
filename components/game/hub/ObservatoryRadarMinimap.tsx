"use client";

import {
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import {
  COSMIC_STARS,
  OBSERVATORY_BOUNDS,
  OBSERVATORY_STATIONS,
  worldToRadarSvg,
} from "@/lib/game/world-layout";

/**
 * Minimapa Radar SVG da Nave Cosmos MK-II:
 * Ponte octogonal central, 4 vestíbulos de antepara estanque e 4 alas distintas
 * (Hangar Oeste amplo, Propulsão Norte estreita, Lab Leste e Observatório Sul).
 */
export function ObservatoryRadarMinimap({
  arrowRef,
  collectedStars,
  onOpenMap,
}: {
  arrowRef: RefObject<SVGGElement | null>;
  collectedStars: ReadonlySet<string>;
  onOpenMap: () => void;
}) {
  const { north, south, east, west, warpGatePos } = OBSERVATORY_BOUNDS;
  const toSvg = worldToRadarSvg;
  const rectProps = (r: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  }) => ({
    x: toSvg(r.minX),
    y: toSvg(r.minZ),
    width: toSvg(r.maxX) - toSvg(r.minX),
    height: toSvg(r.maxZ) - toSvg(r.minZ),
  });

  // Octógono da Ponte Central MK-II
  const octPts = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const r = (OBSERVATORY_BOUNDS.plazaRadius / 30) * 50 * 1.04;
    return `${(60 + Math.cos(a) * r).toFixed(1)},${(60 + Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");

  return (
    <button
      type="button"
      onClick={onOpenMap}
      title="Abrir Mapa Completo e Teleporte"
      aria-label="Minimapa radar do Observatório Cosmos — clique para abrir o mapa de teleporte"
      className="cosmos-toon-panel group relative hidden h-[132px] w-[132px] items-center justify-center overflow-hidden p-1.5 transition-transform hover:scale-105 sm:flex [@media(max-height:480px)]:hidden"
    >
      <svg viewBox="0 0 120 120" className="h-full w-full">
        {/* Vestíbulos estanques ligando a Ponte às 4 Alas */}
        <rect
          {...rectProps(OBSERVATORY_BOUNDS.northDoor)}
          fill="rgba(26, 42, 74, 0.85)"
        />
        <rect
          {...rectProps(OBSERVATORY_BOUNDS.southDoor)}
          fill="rgba(26, 42, 74, 0.85)"
        />
        <rect
          {...rectProps(OBSERVATORY_BOUNDS.eastDoor)}
          fill="rgba(26, 42, 74, 0.85)"
        />
        <rect
          {...rectProps(OBSERVATORY_BOUNDS.westDoor)}
          fill="rgba(26, 42, 74, 0.85)"
        />

        {/* 4 Alas MK-II proporcionais aos bounds reais */}
        <rect
          {...rectProps(north)}
          rx="2.5"
          fill="rgba(18, 30, 54, 0.82)"
          stroke={COSMOS_COLORS.sunGold}
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
        <rect
          {...rectProps(south)}
          rx="2.5"
          fill="rgba(18, 30, 54, 0.82)"
          stroke={COSMOS_COLORS.success}
          strokeOpacity="0.42"
          strokeWidth="0.9"
        />
        <rect
          {...rectProps(east)}
          rx="2.5"
          fill="rgba(18, 30, 54, 0.82)"
          stroke={COSMOS_COLORS.ignition}
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
        <rect
          {...rectProps(west)}
          rx="2.5"
          fill="rgba(18, 30, 54, 0.82)"
          stroke={COSMOS_COLORS.coldData}
          strokeOpacity="0.52"
          strokeWidth="0.9"
        />

        {/* Ponte Central Octogonal */}
        <polygon
          points={octPts}
          fill="rgba(11, 19, 36, 0.94)"
          stroke={COSMOS_COLORS.coldData}
          strokeOpacity="0.62"
          strokeWidth="1"
        />

        <circle
          cx={toSvg(warpGatePos[0])}
          cy={toSvg(warpGatePos[1])}
          r="3.2"
          fill={COSMOS_COLORS.sunGold}
        />

        {OBSERVATORY_STATIONS.map((s) => (
          <circle
            key={s.id}
            cx={toSvg(s.pos[0])}
            cy={toSvg(s.pos[1])}
            r="1.8"
            fill={COSMOS_COLORS.textMuted}
            opacity="0.78"
          />
        ))}

        {COSMIC_STARS.filter(
          (st) => st.location === "ship" && !collectedStars.has(st.id)
        ).map((st) => (
          <circle
            key={st.id}
            cx={toSvg(st.pos[0])}
            cy={toSvg(st.pos[2])}
            r="1.8"
            fill={COSMOS_COLORS.coldData}
          />
        ))}

        <g ref={arrowRef} transform={`translate(60, ${toSvg(3.8).toFixed(1)}) rotate(0)`}>
          <polygon
            points="0,-5.5 4,4.5 0,2 -4,4.5"
            fill={COSMOS_COLORS.ignition}
          />
        </g>
      </svg>
      <span className="pointer-events-none absolute bottom-1.5 font-mono text-[8px] font-medium tracking-[0.16em] uppercase text-cosmos-text-muted">
        RADAR MK-II
      </span>
    </button>
  );
}

/**
 * Joystick Analógico Virtual para telas touch / mobile.
 */
export function VirtualTouchJoystick({
  onChange,
}: {
  onChange: (x: number, y: number) => void;
}) {
  const padRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activeIdRef = useRef<number | null>(null);

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(dist, maxR);
    const nx = dist > 0 ? (dx / dist) * clampedDist : 0;
    const ny = dist > 0 ? (dy / dist) * clampedDist : 0;
    setKnob({ x: nx, y: ny });
    onChange(nx / maxR, ny / maxR);
  };

  const handleDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    activeIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX, e.clientY);
  };

  const handleMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (activeIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateFromPointer(e.clientX, e.clientY);
  };

  const handleUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (activeIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    activeIdRef.current = null;
    setKnob({ x: 0, y: 0 });
    onChange(0, 0);
  };

  return (
    <div
      ref={padRef}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      aria-label="Joystick virtual para movimentação"
      className="cosmos-toon-panel relative flex h-24 w-24 touch-none select-none items-center justify-center rounded-full sm:hidden [@media(max-height:480px)]:flex [@media(max-height:480px)]:h-20 [@media(max-height:480px)]:w-20"
    >
      <div
        className="h-10 w-10 rounded-full border border-cosmos-cold/50 bg-cosmos-ignition/80 shadow-lg [@media(max-height:480px)]:h-8 [@media(max-height:480px)]:w-8"
        style={{
          transform: `translate(${knob.x.toFixed(1)}px, ${knob.y.toFixed(1)}px)`,
        }}
      />
    </div>
  );
}

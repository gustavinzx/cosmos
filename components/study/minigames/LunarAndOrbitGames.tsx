"use client";

import { useCallback, useEffect, useState } from "react";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import type { MinigameControllerProps } from "@/lib/study/minigame-contract";
import {
  createInitialLander2DState,
  evaluateSatelliteOrbit,
  stepLunarLander2D,
  type LunarLander2DState,
} from "@/lib/study/minigames-physics";

export function LunarLander2DGame({
  lifecycle,
  noAnimation,
  onFinish,
}: MinigameControllerProps) {
  const [lander, setLander] = useState<LunarLander2DState>(() =>
    createInitialLander2DState()
  );
  const [thrustOn, setThrustOn] = useState(false);
  const [tiltInput, setTiltInput] = useState<-1 | 0 | 1>(0);

  const reportEnd = useCallback(
    (finalState: LunarLander2DState) => {
      const won = finalState.status === "landed";
      onFinish({
        gameId: "pouso-lunar",
        pontos: won ? Math.round(650 + finalState.fuelPct * 2) : 120,
        acertos: won ? 1 : 0,
        total: 1,
        won,
        durationSec: 20,
        aprendizado: won
          ? "Pouso suave! Na Lua (1,62 m/s²), manter o módulo quase vertical e frear abaixo de 3,2 m/s garante o toque seguro."
          : `${finalState.failReason ?? "Falha no pouso."} Controle inclinação (←/→) e use pulsos curtos de empuxo (Espaço).`,
        sourceLabel: "NASA Apollo Lunar Module Physics",
        xpSuggested: won ? 50 : 15,
      });
    },
    [onFinish]
  );

  // Loop contínuo quando animações estão ligadas
  useEffect(() => {
    if (lifecycle !== "playing" || noAnimation || lander.status !== "flying") {
      return;
    }
    const id = window.setInterval(() => {
      setLander((prev) => {
        const next = stepLunarLander2D(prev, { thrustOn, tiltInput }, 0.06);
        if (next.status !== "flying") {
          window.setTimeout(() => reportEnd(next), 0);
        }
        return next;
      });
    }, 60);
    return () => window.clearInterval(id);
  }, [lifecycle, noAnimation, lander.status, thrustOn, tiltInput, reportEnd]);

  // Teclado: Espaço = empuxo, Setas = inclinação
  useEffect(() => {
    if (lifecycle !== "playing") return;
    const onDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        setThrustOn(true);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setTiltInput(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setTiltInput(1);
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.code === "Space") setThrustOn(false);
      else if (e.key === "ArrowLeft" || e.key === "ArrowRight") setTiltInput(0);
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, [lifecycle]);

  const stepManual = (stepThrust: boolean, stepTilt: -1 | 0 | 1) => {
    setLander((prev) => {
      const next = stepLunarLander2D(
        prev,
        { thrustOn: stepThrust, tiltInput: stepTilt },
        0.55
      );
      if (next.status !== "flying") {
        window.setTimeout(() => reportEnd(next), 0);
      }
      return next;
    });
  };

  const shipSvgX = 160 + (lander.xM / 42) * 140;
  const shipSvgY = 175 - (lander.altitudeM / 70) * 155;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 font-mono text-[11px] sm:grid-cols-4">
        <div className="rounded-lg border border-cosmos-line bg-cosmos-surface px-2.5 py-1">
          Alt.: <strong>{lander.altitudeM.toFixed(1)} m</strong>
        </div>
        <div className="rounded-lg border border-cosmos-line bg-cosmos-surface px-2.5 py-1">
          Vy: <strong>{lander.vyMs.toFixed(1)} m/s</strong>
        </div>
        <div className="rounded-lg border border-cosmos-line bg-cosmos-surface px-2.5 py-1">
          Inclin.: <strong>{Math.round(lander.tiltDeg)}°</strong>
        </div>
        <div className="rounded-lg border border-cosmos-line bg-cosmos-surface px-2.5 py-1">
          Comb.: <strong>{Math.round(lander.fuelPct)}%</strong>
        </div>
      </div>

      <svg
        viewBox="0 0 320 190"
        className="h-48 w-full rounded-xl border-2 border-cosmos-line bg-cosmos-ink"
        aria-label="Área de pouso lunar 2D"
      >
        {/* Base segura */}
        <rect
          x={160 - (lander.padHalfWidthM / 42) * 140}
          y={178}
          width={(lander.padHalfWidthM / 42) * 280}
          height={6}
          fill={COSMOS_COLORS.success}
        />
        <line
          x1={0}
          y1={184}
          x2={320}
          y2={184}
          stroke={COSMOS_COLORS.lineStrong}
          strokeWidth={4}
        />
        {/* Módulo lunar */}
        <g
          transform={`translate(${shipSvgX}, ${shipSvgY}) rotate(${lander.tiltDeg})`}
        >
          <polygon
            points="-9,7 0,-11 9,7"
            fill={COSMOS_COLORS.cream}
            stroke={COSMOS_COLORS.ink}
            strokeWidth={1.5}
          />
          {thrustOn && lander.fuelPct > 0 && (
            <polygon points="-4,8 0,18 4,8" fill={COSMOS_COLORS.ignition} />
          )}
        </g>
      </svg>

      {noAnimation ? (
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => stepManual(false, -1)}
            className="cosmos-btn-secondary py-2 text-xs"
          >
            Passo: Inclinar ←
          </button>
          <button
            type="button"
            onClick={() => stepManual(true, 0)}
            className="cosmos-btn-primary py-2 text-xs"
          >
            Passo: Empuxo ↑
          </button>
          <button
            type="button"
            onClick={() => stepManual(false, 1)}
            className="cosmos-btn-secondary py-2 text-xs"
          >
            Passo: Inclinar →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onPointerDown={() => setTiltInput(-1)}
            onPointerUp={() => setTiltInput(0)}
            onPointerLeave={() => setTiltInput(0)}
            className="cosmos-btn-secondary touch-none select-none py-2.5 text-xs"
          >
            ← Inclinar
          </button>
          <button
            type="button"
            onPointerDown={() => setThrustOn(true)}
            onPointerUp={() => setThrustOn(false)}
            onPointerLeave={() => setThrustOn(false)}
            className="cosmos-btn-primary touch-none select-none py-2.5 text-xs"
          >
            Empuxo [Espaço]
          </button>
          <button
            type="button"
            onPointerDown={() => setTiltInput(1)}
            onPointerUp={() => setTiltInput(0)}
            onPointerLeave={() => setTiltInput(0)}
            className="cosmos-btn-secondary touch-none select-none py-2.5 text-xs"
          >
            Inclinar →
          </button>
        </div>
      )}
    </div>
  );
}

export function SatelliteOrbitGame({ onFinish }: MinigameControllerProps) {
  const [altitudeKm, setAltitudeKm] = useState(400);
  const [speedKms, setSpeedKms] = useState(6.8);
  const evaluation = evaluateSatelliteOrbit(altitudeKm, speedKms);

  const rx =
    evaluation.outcome === "reentry"
      ? 62
      : evaluation.outcome === "closed-orbit"
        ? 82
        : evaluation.outcome === "elliptical-high"
          ? 106
          : 120;
  const ry =
    evaluation.outcome === "reentry"
      ? 48
      : evaluation.outcome === "closed-orbit"
        ? 82
        : 66;

  return (
    <div className="space-y-3">
      <svg
        viewBox="0 0 240 200"
        className="mx-auto block h-48 w-full max-w-[360px] rounded-xl border-2 border-cosmos-line bg-cosmos-ink"
        aria-label="Diagrama da órbita do satélite ao redor da Terra"
      >
        <ellipse
          cx={120}
          cy={100}
          rx={rx}
          ry={ry}
          fill="none"
          stroke={
            evaluation.isSuccess
              ? COSMOS_COLORS.success
              : COSMOS_COLORS.ignition
          }
          strokeWidth={2}
          strokeDasharray={evaluation.outcome === "escape" ? "6 4" : undefined}
        />
        <circle cx={120} cy={100} r={34} fill={COSMOS_COLORS.coldData} />
        <text
          x={120}
          y={104}
          textAnchor="middle"
          fill={COSMOS_COLORS.ink}
          fontSize={10}
          fontWeight={700}
        >
          Terra
        </text>
        <circle
          cx={120 + rx}
          cy={100}
          r={5.5}
          fill={COSMOS_COLORS.sunGold}
          stroke={COSMOS_COLORS.ink}
          strokeWidth={1}
        />
      </svg>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-bold text-cosmos-text">
          <span>Altitude: {altitudeKm} km</span>
          <input
            type="range"
            min={200}
            max={12000}
            step={100}
            value={altitudeKm}
            onChange={(e) => setAltitudeKm(Number(e.target.value))}
            className="w-full accent-cosmos-cold"
          />
        </label>
        <label className="space-y-1 text-xs font-bold text-cosmos-text">
          <span>Velocidade: {speedKms.toFixed(2).replace(".", ",")} km/s</span>
          <input
            type="range"
            min={3.5}
            max={12.0}
            step={0.05}
            value={speedKms}
            onChange={(e) => setSpeedKms(Number(e.target.value))}
            className="w-full accent-cosmos-gold"
          />
        </label>
      </div>

      <div className="rounded-xl border border-cosmos-line bg-cosmos-surface p-3 text-xs">
        <p className="font-mono font-bold text-cosmos-gold">
          Estado previsto: {evaluation.labelPt}
        </p>
        <p className="mt-1 text-cosmos-text-muted">
          {evaluation.explanationPt}
        </p>
      </div>

      <button
        type="button"
        onClick={() =>
          onFinish({
            gameId: "satelite-orbita",
            pontos: evaluation.isSuccess ? 800 : 200,
            acertos: evaluation.isSuccess ? 1 : 0,
            total: 1,
            won: evaluation.isSuccess,
            durationSec: 15,
            aprendizado: evaluation.explanationPt,
            sourceLabel:
              "NASA Orbital Mechanics (GM da Terra = 398.600 km³/s²)",
            xpSuggested: evaluation.isSuccess ? 50 : 15,
          })
        }
        className="cosmos-btn-primary w-full py-2.5 text-sm"
      >
        Lançar satélite nesta órbita
      </button>
    </div>
  );
}

"use client";

import {
  CheckCircle2,
  Flame,
  Plus,
  Rocket,
  RotateCcw,
  Trash2,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import {
  ROCKET_ENGINES,
  ROCKET_MISSIONS,
  ROCKET_PRESETS,
  simulateRocketDesign,
  type RocketStageInput,
} from "@/lib/rocket/tsiolkovsky";

export function RocketBuilderStudio() {
  const initialPreset = ROCKET_PRESETS[1];
  const [missionId, setMissionId] = useState(initialPreset.missionId);
  const [payloadTons, setPayloadTons] = useState(
    initialPreset.design.payloadTons
  );
  const [stages, setStages] = useState<RocketStageInput[]>(
    initialPreset.design.stages.map((s) => ({ ...s }))
  );
  const [launchFrame, setLaunchFrame] = useState<number | null>(null);
  const [launching, setLaunching] = useState(false);
  const timerRef = useRef<number | null>(null);

  const sim = useMemo(
    () =>
      simulateRocketDesign(
        { namePt: "Projeto Cosmos", payloadTons, stages },
        missionId
      ),
    [payloadTons, stages, missionId]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  function loadPreset(presetId: string) {
    const preset = ROCKET_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setLaunching(false);
    setLaunchFrame(null);
    setMissionId(preset.missionId);
    setPayloadTons(preset.design.payloadTons);
    setStages(preset.design.stages.map((s) => ({ ...s })));
  }

  function startTestLaunch() {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
    }
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!sim.canLiftoff || sim.telemetryPoints.length === 0 || reducedMotion) {
      setLaunching(false);
      setLaunchFrame(
        sim.telemetryPoints.length > 0 ? sim.telemetryPoints.length - 1 : 0
      );
      return;
    }

    setLaunching(true);
    setLaunchFrame(0);
    let idx = 0;
    timerRef.current = window.setInterval(() => {
      idx += 1;
      if (idx >= sim.telemetryPoints.length) {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setLaunching(false);
        return;
      }
      setLaunchFrame(idx);
    }, 280);
  }

  const activePoint =
    launchFrame !== null && sim.telemetryPoints[launchFrame]
      ? sim.telemetryPoints[launchFrame]
      : null;

  const progressPct = Math.min(
    100,
    Math.max(0, (sim.totalDeltaVMs / sim.mission.requiredDeltaVMs) * 100)
  );

  function updateStage(index: number, patch: Partial<RocketStageInput>) {
    setLaunchFrame(null);
    setStages((prev) =>
      prev.map((st, idx) => (idx === index ? { ...st, ...patch } : st))
    );
  }

  function addStage() {
    if (stages.length >= 3) return;
    setLaunchFrame(null);
    setStages((prev) => [
      ...prev,
      {
        id: `s${prev.length + 1}`,
        engineId: "rl10",
        engineCount: 1,
        propellantTons: 35,
        dryMassTons: 4,
      },
    ]);
  }

  function removeStage(index: number) {
    if (stages.length <= 1) return;
    setLaunchFrame(null);
    setStages((prev) => prev.filter((_, idx) => idx !== index));
  }

  return (
    <div className="space-y-6">
      {/* Presets e missão */}
      <div className="cosmos-toon-panel space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-cosmos-text">
            Configurações prontas e missão-alvo
          </h2>
          <span className="font-mono text-[11px] text-cosmos-cold">
            Δv = Isp · g₀ · ln(m₀ / mf)
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {ROCKET_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => loadPreset(preset.id)}
              className="cosmos-toon-btn bg-cosmos-bg px-3 py-1.5 font-mono text-xs font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-bold uppercase text-cosmos-cold">
              Missão-alvo
            </span>
            <select
              value={missionId}
              onChange={(e) => {
                setMissionId(e.target.value);
                setLaunchFrame(null);
              }}
              className="w-full rounded-xl border-2 border-cosmos-ink bg-cosmos-bg px-3 py-2 text-sm font-semibold text-cosmos-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
            >
              {ROCKET_MISSIONS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.namePt} ({m.requiredDeltaVMs.toLocaleString("pt-BR")} m/s)
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-bold uppercase text-cosmos-gold">
              Carga útil (toneladas): {payloadTons} t
            </span>
            <input
              type="range"
              min={0.5}
              max={60}
              step={0.5}
              value={payloadTons}
              onChange={(e) => {
                setPayloadTons(Number(e.target.value));
                setLaunchFrame(null);
              }}
              className="mt-2 accent-cosmos-gold"
            />
          </label>
        </div>
      </div>

      {/* Área principal: editor + foguete SVG & telemetria */}
      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.95fr]">
        {/* Estágios */}
        <section className="cosmos-toon-panel space-y-4 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 border-b-2 border-cosmos-ink pb-3">
            <h2 className="font-display text-xl font-bold text-cosmos-text">
              Estágios ({stages.length}/3)
            </h2>
            {stages.length < 3 && (
              <button
                type="button"
                onClick={addStage}
                className="cosmos-btn-secondary inline-flex items-center gap-1 text-xs"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Adicionar estágio</span>
              </button>
            )}
          </div>

          <div className="space-y-4">
            {stages.map((st, idx) => {
              const out = sim.stages[idx];
              return (
                <article
                  key={`${st.id}-${idx}`}
                  className="space-y-3 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-cosmos-gold">
                      Estágio {idx + 1}{" "}
                      {idx === 0 ? "(Decolagem)" : "(Superior)"}
                    </h3>
                    <div className="flex items-center gap-2">
                      {out && (
                        <span className="font-mono text-xs font-bold text-cosmos-cold">
                          {Math.round(out.deltaVMs).toLocaleString("pt-BR")} m/s
                          · TWR {out.twr.toFixed(2)}
                        </span>
                      )}
                      {stages.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeStage(idx)}
                          aria-label={`Remover estágio ${idx + 1}`}
                          className="cosmos-toon-btn inline-flex h-7 w-7 items-center justify-center bg-cosmos-surface text-cosmos-text hover:bg-cosmos-alert hover:text-cosmos-ink"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="flex flex-col gap-1">
                      <span className="font-mono text-[10px] font-bold uppercase text-cosmos-text-muted">
                        Motor
                      </span>
                      <select
                        value={st.engineId}
                        onChange={(e) =>
                          updateStage(idx, { engineId: e.target.value })
                        }
                        className="rounded-lg border-2 border-cosmos-ink bg-cosmos-surface px-2.5 py-1.5 text-xs font-semibold text-cosmos-text"
                      >
                        {ROCKET_ENGINES.map((eng) => (
                          <option key={eng.id} value={eng.id}>
                            {eng.namePt} (Isp {eng.ispSec} s ·{" "}
                            {eng.thrustKn < 1
                              ? `${eng.thrustKn} kN`
                              : `${eng.thrustKn.toLocaleString("pt-BR")} kN`}
                            )
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="font-mono text-[10px] font-bold uppercase text-cosmos-text-muted">
                        Nº de motores: {st.engineCount}
                      </span>
                      <input
                        type="range"
                        min={1}
                        max={12}
                        step={1}
                        value={st.engineCount}
                        onChange={(e) =>
                          updateStage(idx, {
                            engineCount: Number(e.target.value),
                          })
                        }
                        className="mt-1 accent-cosmos-cold"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="font-mono text-[10px] font-bold uppercase text-cosmos-text-muted">
                        Propelente: {st.propellantTons} t
                      </span>
                      <input
                        type="range"
                        min={2}
                        max={800}
                        step={2}
                        value={st.propellantTons}
                        onChange={(e) =>
                          updateStage(idx, {
                            propellantTons: Number(e.target.value),
                          })
                        }
                        className="mt-1 accent-cosmos-gold"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="font-mono text-[10px] font-bold uppercase text-cosmos-text-muted">
                        Massa estrutural: {st.dryMassTons} t
                      </span>
                      <input
                        type="range"
                        min={1}
                        max={80}
                        step={1}
                        value={st.dryMassTons}
                        onChange={(e) =>
                          updateStage(idx, {
                            dryMassTons: Number(e.target.value),
                          })
                        }
                        className="mt-1 accent-cosmos-ignition"
                      />
                    </label>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Foguete SVG + Lançamento + Veredito */}
        <section className="cosmos-toon-panel flex flex-col justify-between gap-4 p-5 sm:p-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold uppercase text-cosmos-cold">
                Modelo físico 1D didático
              </span>
              <span className="font-mono text-xs text-cosmos-text-muted">
                Massa total:{" "}
                <strong className="text-cosmos-text">
                  {Math.round(sim.totalInitialMassTons).toLocaleString("pt-BR")}{" "}
                  t
                </strong>
              </span>
            </div>

            {/* Diagrama SVG dinâmico */}
            <div className="overflow-hidden rounded-xl border-2 border-cosmos-ink bg-cosmos-ink p-3">
              <svg
                viewBox="0 0 280 260"
                role="img"
                aria-label={`Diagrama do foguete com ${stages.length} estágios e carga útil de ${payloadTons} toneladas.`}
                className="mx-auto h-56 w-auto"
              >
                <rect width={280} height={260} fill={COSMOS_COLORS.ink} />
                {/* Plataforma */}
                <rect
                  x={70}
                  y={238}
                  width={140}
                  height={8}
                  rx={3}
                  fill={COSMOS_COLORS.lineStrong}
                />
                {/* Coifa + carga útil */}
                <path
                  d="M140 24 L118 60 H162 Z"
                  fill={COSMOS_COLORS.cream}
                  stroke={COSMOS_COLORS.line}
                  strokeWidth={2}
                />
                <text
                  x={178}
                  y={50}
                  fill={COSMOS_COLORS.cream}
                  fontSize={10}
                  fontWeight={700}
                >
                  Carga {payloadTons} t
                </text>

                {/* Estágios desenhados de cima (último) para baixo (1º) */}
                {(() => {
                  const totalHeight = 160;
                  const stageHeight = Math.floor(totalHeight / stages.length);
                  return [...stages].reverse().map((st, revIdx) => {
                    const realIdx = stages.length - 1 - revIdx;
                    const y = 60 + revIdx * stageHeight;
                    const width = realIdx === 0 ? 52 : realIdx === 1 ? 44 : 38;
                    const x = 140 - width / 2;
                    const fill =
                      realIdx === 0
                        ? COSMOS_COLORS.coldData
                        : realIdx === 1
                          ? COSMOS_COLORS.sunGold
                          : COSMOS_COLORS.ignition;
                    const activeFlame =
                      activePoint?.activeStageIndex === realIdx + 1 ||
                      (launching && realIdx === 0);
                    return (
                      <g key={st.id}>
                        <rect
                          x={x}
                          y={y + 2}
                          width={width}
                          height={stageHeight - 4}
                          rx={4}
                          fill={fill}
                          stroke={COSMOS_COLORS.ink}
                          strokeWidth={2}
                        />
                        <text
                          x={140}
                          y={y + stageHeight / 2 + 4}
                          textAnchor="middle"
                          fill={COSMOS_COLORS.ink}
                          fontSize={11}
                          fontWeight={800}
                        >
                          E{realIdx + 1}
                        </text>
                        <text
                          x={x + width + 10}
                          y={y + stageHeight / 2 + 4}
                          fill={COSMOS_COLORS.textMuted}
                          fontSize={10}
                        >
                          {st.propellantTons} t
                        </text>
                        {activeFlame && (
                          <polygon
                            points={`${140 - width / 3},${y + stageHeight - 2} ${140 + width / 3},${y + stageHeight - 2} 140,${y + stageHeight + 24}`}
                            fill={COSMOS_COLORS.ignition}
                          />
                        )}
                      </g>
                    );
                  });
                })()}
              </svg>
            </div>

            {/* Barra de Δv */}
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between font-mono text-xs">
                <span className="text-cosmos-text-muted">
                  Δv total estimado
                </span>
                <span className="text-base font-bold text-cosmos-gold">
                  {Math.round(sim.totalDeltaVMs).toLocaleString("pt-BR")} /{" "}
                  {sim.mission.requiredDeltaVMs.toLocaleString("pt-BR")} m/s
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full border-2 border-cosmos-ink bg-cosmos-bg">
                <div
                  style={{ width: `${progressPct}%` }}
                  className={`h-full transition-all ${
                    sim.missionAchieved
                      ? "bg-cosmos-success"
                      : sim.canLiftoff
                        ? "bg-cosmos-gold"
                        : "bg-cosmos-alert"
                  }`}
                />
              </div>
            </div>

            {/* Diagnóstico */}
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-3.5 text-xs leading-relaxed text-cosmos-text"
            >
              {sim.missionAchieved ? (
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-cosmos-success"
                  aria-hidden="true"
                />
              ) : (
                <XCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-cosmos-alert"
                  aria-hidden="true"
                />
              )}
              <p>{sim.diagnosisPt}</p>
            </div>

            {/* Telemetria do teste */}
            {activePoint && (
              <dl className="grid grid-cols-3 gap-2 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg p-3 text-center font-mono text-xs">
                <div>
                  <dt className="text-[10px] text-cosmos-text-muted">
                    Altitude
                  </dt>
                  <dd className="font-bold text-cosmos-cold">
                    {activePoint.altitudeKm.toLocaleString("pt-BR")} km
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] text-cosmos-text-muted">
                    Velocidade
                  </dt>
                  <dd className="font-bold text-cosmos-gold">
                    {activePoint.velocityMs.toLocaleString("pt-BR")} m/s
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] text-cosmos-text-muted">Carga</dt>
                  <dd className="font-bold text-cosmos-text">
                    {activePoint.gForce.toFixed(1)} g · E
                    {activePoint.activeStageIndex}
                  </dd>
                </div>
              </dl>
            )}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={startTestLaunch}
              className="cosmos-btn-primary inline-flex flex-1 items-center justify-center gap-2 text-xs sm:text-sm"
            >
              {launching ? (
                <Flame className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Rocket className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {launching
                  ? "Queima em andamento..."
                  : "Iniciar lançamento de teste"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => loadPreset(initialPreset.id)}
              aria-label="Restaurar foguete padrão"
              className="cosmos-btn-secondary inline-flex items-center justify-center px-3"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

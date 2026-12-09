"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PLANETS, type PlanetId } from "@/lib/solar/planets";
import {
  AU_IN_KM,
  JPL_EPHEMERIS_SOURCE,
  SPEED_OF_LIGHT_KM_S,
  computePlanetHeliocentricPosition,
  formatLightTimePt,
  isWithinJplValidRange,
} from "@/lib/solar/ephemeris";
import { OrreryCanvas } from "./OrreryCanvas";

type PlaybackSpeed = "paused" | "day" | "month" | "year";

const SPEED_DAYS_PER_SECOND: Record<PlaybackSpeed, number> = {
  paused: 0,
  day: 1,
  month: 30.4375,
  year: 365.25,
};

const SPEED_LABELS: Record<PlaybackSpeed, string> = {
  paused: "Pausado",
  day: "1 dia/s",
  month: "1 mês/s",
  year: "1 ano/s",
};

function formatIsoDateUtc(date: Date): string {
  const y = String(date.getUTCFullYear()).padStart(4, "0");
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatPtDateUtc(date: Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function addUtcStep(
  ms: number,
  unit: "day" | "month" | "year",
  delta: number
): number {
  const d = new Date(ms);
  if (unit === "day") {
    d.setUTCDate(d.getUTCDate() + delta);
  } else if (unit === "month") {
    d.setUTCMonth(d.getUTCMonth() + delta);
  } else {
    d.setUTCFullYear(d.getUTCFullYear() + delta);
  }
  return d.getTime();
}

export function OrreryExplorer({ initialIsoDate }: { initialIsoDate: string }) {
  const [dateMs, setDateMs] = useState<number>(() =>
    Date.parse(`${initialIsoDate}T12:00:00.000Z`)
  );
  const [speed, setSpeed] = useState<PlaybackSpeed>("paused");
  const [realDistanceScale, setRealDistanceScale] = useState(false);
  const [realSizeScale, setRealSizeScale] = useState(false);
  const [followedPlanetId, setFollowedPlanetId] = useState<PlanetId | null>(
    null
  );
  const [hoveredPlanetId, setHoveredPlanetId] = useState<PlanetId | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const now = new Date();
    const todayUtc = Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      12,
      0,
      0
    );
    const timer = window.setTimeout(() => {
      setDateMs(todayUtc);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        setSpeed("paused");
      }
    };
    const timer = window.setTimeout(update, 0);
    mq.addEventListener("change", update);
    return () => {
      window.clearTimeout(timer);
      mq.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (speed === "paused" || reducedMotion) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dtSec = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      const daysDelta = SPEED_DAYS_PER_SECOND[speed] * dtSec;
      setDateMs((prev) => prev + daysDelta * 86_400_000);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [speed, reducedMotion]);

  const currentDate = useMemo(() => new Date(dateMs), [dateMs]);
  const isoDate = useMemo(() => formatIsoDateUtc(currentDate), [currentDate]);
  const ptDate = useMemo(() => formatPtDateUtc(currentDate), [currentDate]);
  const withinValidRange = useMemo(
    () => isWithinJplValidRange(currentDate),
    [currentDate]
  );

  const planetReadings = useMemo(() => {
    return PLANETS.map((planet) => ({
      planet,
      position: computePlanetHeliocentricPosition(planet.id, currentDate),
    }));
  }, [currentDate]);

  const followedReading = useMemo(
    () =>
      followedPlanetId
        ? (planetReadings.find((r) => r.planet.id === followedPlanetId) ?? null)
        : null,
    [followedPlanetId, planetReadings]
  );

  const maxDistanceAu = useMemo(
    () => Math.max(...planetReadings.map((r) => r.position.distanceAu), 30.5),
    [planetReadings]
  );

  function handleDateInputChange(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return;
    const parsed = Date.parse(`${value}T12:00:00.000Z`);
    if (!Number.isNaN(parsed)) {
      setSpeed("paused");
      setDateMs(parsed);
    }
  }

  function handleToday() {
    setSpeed("paused");
    const now = new Date();
    setDateMs(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate(),
        12,
        0,
        0
      )
    );
  }

  return (
    <div className="space-y-8">
      {/* Barra editorial de controle de data e velocidade */}
      <section
        aria-label="Controles de data, velocidade e escala do Orrery"
        className="border border-cosmos-border bg-cosmos-surface/60 p-4 sm:p-5"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          {/* Data + passos */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-[11px] uppercase tracking-widest text-cosmos-text-muted">
                Época UTC
              </span>
              <span
                aria-live="polite"
                aria-atomic="true"
                className="font-mono text-sm font-medium text-cosmos-text"
              >
                {ptDate}
              </span>
              <span className="font-mono text-[11px] text-cosmos-text-muted">
                · Posições aproximadas (NASA/JPL)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToday}
                className="border border-cosmos-accent bg-cosmos-accent px-3 py-1.5 font-mono text-xs font-medium text-[#07090D] transition-colors hover:bg-cosmos-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent"
              >
                Hoje
              </button>

              <label className="sr-only" htmlFor="orrery-date-input">
                Selecionar data UTC
              </label>
              <input
                id="orrery-date-input"
                type="date"
                value={isoDate}
                min="1800-01-01"
                max="2050-12-31"
                onChange={(e) => handleDateInputChange(e.target.value)}
                className="border border-cosmos-border bg-cosmos-bg px-2.5 py-1.5 font-mono text-xs text-cosmos-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent"
              />

              <div
                className="flex flex-wrap items-center gap-1"
                role="group"
                aria-label="Avançar ou recuar data"
              >
                {(
                  [
                    ["year", -1, "-1 ano"],
                    ["month", -1, "-1 mês"],
                    ["day", -1, "-1 dia"],
                    ["day", 1, "+1 dia"],
                    ["month", 1, "+1 mês"],
                    ["year", 1, "+1 ano"],
                  ] as const
                ).map(([unit, delta, label]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      setSpeed("paused");
                      setDateMs((prev) => addUtcStep(prev, unit, delta));
                    }}
                    className="border border-cosmos-border bg-cosmos-bg px-2 py-1.5 font-mono text-[11px] text-cosmos-text-muted transition-colors hover:border-cosmos-text/40 hover:text-cosmos-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Velocidade de reprodução */}
          <div className="space-y-2">
            <span className="block font-mono text-[11px] uppercase tracking-widest text-cosmos-text-muted">
              Reprodução temporal
            </span>
            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Velocidade da simulação temporal"
            >
              {(["paused", "day", "month", "year"] as const).map((mode) => {
                const active = speed === mode;
                const disabled = reducedMotion && mode !== "paused";
                return (
                  <button
                    key={mode}
                    type="button"
                    disabled={disabled}
                    aria-pressed={active}
                    onClick={() => setSpeed(mode)}
                    className={`border px-2.5 py-1.5 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent ${
                      active
                        ? "border-cosmos-accent text-cosmos-accent"
                        : "border-cosmos-border text-cosmos-text-muted hover:border-cosmos-text/40 hover:text-cosmos-text"
                    } ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
                  >
                    {SPEED_LABELS[mode]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Aviso fora do intervalo 1800–2050 */}
        {!withinValidRange ? (
          <div
            role="alert"
            className="mt-4 border-l-2 border-cosmos-accent bg-cosmos-bg/80 px-3 py-2 text-xs text-cosmos-text"
          >
            <span className="font-mono uppercase tracking-wider text-cosmos-accent">
              Fora do intervalo de validade ·{" "}
            </span>
            A Tabela 1 do NASA/JPL é ajustada especificamente para{" "}
            <span className="font-mono">1800–2050</span>. Datas fora desse
            período apresentam desvio crescente e não devem ser usadas como
            referência.
          </div>
        ) : null}

        {/* Interruptores independentes de escala real */}
        <div className="mt-5 flex flex-col gap-4 border-t border-cosmos-border pt-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              role="switch"
              aria-checked={realDistanceScale}
              onClick={() => setRealDistanceScale((v) => !v)}
              className="group flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent"
            >
              <span
                aria-hidden="true"
                className={`relative inline-flex h-5 w-9 shrink-0 items-center border transition-colors ${
                  realDistanceScale
                    ? "border-cosmos-accent bg-cosmos-accent/20"
                    : "border-cosmos-border bg-cosmos-bg"
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 transition-transform ${
                    realDistanceScale
                      ? "translate-x-4 bg-cosmos-accent"
                      : "translate-x-1 bg-cosmos-text-muted"
                  }`}
                />
              </span>
              <span className="font-mono text-xs text-cosmos-text">
                Distâncias reais
              </span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={realSizeScale}
              onClick={() => setRealSizeScale((v) => !v)}
              className="group flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent"
            >
              <span
                aria-hidden="true"
                className={`relative inline-flex h-5 w-9 shrink-0 items-center border transition-colors ${
                  realSizeScale
                    ? "border-cosmos-accent bg-cosmos-accent/20"
                    : "border-cosmos-border bg-cosmos-bg"
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 transition-transform ${
                    realSizeScale
                      ? "translate-x-4 bg-cosmos-accent"
                      : "translate-x-1 bg-cosmos-text-muted"
                  }`}
                />
              </span>
              <span className="font-mono text-xs text-cosmos-text">
                Tamanhos reais
              </span>
            </button>
          </div>

          <p className="font-mono text-[11px] text-cosmos-text-muted">
            Arraste para orbitar · Roda do mouse para zoom · Clique em um
            planeta para seguir
          </p>
        </div>

        {/* Explicação honesta quando ambos os modos reais estão ativos */}
        {realDistanceScale && realSizeScale ? (
          <p className="mt-4 border-l-2 border-cosmos-accent bg-cosmos-bg/80 px-3 py-2.5 text-sm leading-relaxed text-cosmos-text-muted">
            <strong className="font-medium text-cosmos-text">
              Por que os planetas desaparecem em escala real?
            </strong>{" "}
            O Sistema Solar é quase inteiramente espaço vazio. A Terra mede{" "}
            <span className="font-mono text-cosmos-text">12 742 km</span> de
            diâmetro, mas orbita a{" "}
            <span className="font-mono text-cosmos-text">
              149,6 milhões de km
            </span>{" "}
            do Sol — cerca de 11 740 diâmetros terrestres de distância. Mantemos
            miras circulares e rótulos discretos para que cada órbita continue
            legível e clicável.
          </p>
        ) : null}
      </section>

      {/* Palco 3D + barra de seguir corpo */}
      <div className="space-y-4">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Seguir um planeta no Orrery"
        >
          <span className="mr-1 font-mono text-[11px] uppercase tracking-widest text-cosmos-text-muted">
            Câmera:
          </span>
          <button
            type="button"
            aria-pressed={followedPlanetId === null}
            onClick={() => setFollowedPlanetId(null)}
            className={`border px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent ${
              followedPlanetId === null
                ? "border-cosmos-accent text-cosmos-accent"
                : "border-cosmos-border text-cosmos-text-muted hover:border-cosmos-text/40 hover:text-cosmos-text"
            }`}
          >
            Sistema completo
          </button>
          {PLANETS.map((planet) => {
            const active = followedPlanetId === planet.id;
            return (
              <button
                key={planet.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFollowedPlanetId(planet.id)}
                className={`border px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent ${
                  active
                    ? "border-cosmos-accent text-cosmos-accent"
                    : "border-cosmos-border text-cosmos-text-muted hover:border-cosmos-text/40 hover:text-cosmos-text"
                }`}
              >
                {planet.name}
              </button>
            );
          })}
        </div>

        <OrreryCanvas
          dateMs={dateMs}
          realDistanceScale={realDistanceScale}
          realSizeScale={realSizeScale}
          followedPlanetId={followedPlanetId}
          highlightedPlanetId={hoveredPlanetId}
          onSelectPlanet={(id) => setFollowedPlanetId(id)}
          reducedMotion={reducedMotion}
        />

        {/* Painel compacto do planeta seguido */}
        {followedReading ? (
          <div className="flex flex-col gap-4 border border-cosmos-border bg-cosmos-surface/60 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="font-mono text-[11px] uppercase tracking-widest text-cosmos-accent">
                Seguindo · {followedReading.planet.classification}
              </p>
              <h2 className="text-xl font-medium tracking-tight text-cosmos-text">
                {followedReading.planet.name}
              </h2>
              <p className="font-mono text-xs text-cosmos-text-muted">
                Distância ao Sol em {ptDate}:{" "}
                <span className="text-cosmos-text">
                  {followedReading.position.distanceAu.toFixed(3)} UA
                </span>{" "}
                · Longitude eclíptica λ:{" "}
                <span className="text-cosmos-text">
                  {followedReading.position.longitudeDeg.toFixed(1)}°
                </span>{" "}
                · Tempo-luz:{" "}
                <span className="text-cosmos-text">
                  {formatLightTimePt(followedReading.position.lightTimeSeconds)}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={`/universo/${followedReading.planet.universeSlug}`}
                className="border border-cosmos-accent bg-cosmos-accent px-3.5 py-2 font-mono text-xs font-medium text-[#07090D] transition-colors hover:bg-cosmos-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent"
              >
                Abrir ficha completa
              </Link>
              <button
                type="button"
                onClick={() => setFollowedPlanetId(null)}
                className="border border-cosmos-border px-3.5 py-2 font-mono text-xs text-cosmos-text-muted transition-colors hover:border-cosmos-text/40 hover:text-cosmos-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent"
              >
                Voltar à visão geral
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Régua de distância (UA) e tempo-luz */}
      <section aria-labelledby="light-time-ruler-title" className="space-y-4">
        <div className="flex flex-col gap-2 border-b border-cosmos-border pb-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="light-time-ruler-title"
              className="text-xl font-medium tracking-tight text-cosmos-text"
            >
              Régua de distância heliocêntrica e tempo-luz
            </h2>
            <p className="mt-1 text-sm text-cosmos-text-muted">
              Distância instantânea ao Sol e tempo que a luz leva para percorrer
              o trajeto em{" "}
              <span className="font-mono text-cosmos-text">{ptDate}</span>.
            </p>
          </div>
          <p className="font-mono text-[11px] text-cosmos-text-muted">
            1 UA = {AU_IN_KM.toLocaleString("pt-BR")} km (IAU 2012) · c ={" "}
            {SPEED_OF_LIGHT_KM_S.toLocaleString("pt-BR")} km/s (SI)
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-cosmos-border font-mono text-[11px] uppercase tracking-wider text-cosmos-text-muted">
                <th className="py-2.5 pr-4 font-normal">Planeta</th>
                <th className="py-2.5 pr-4 font-normal">Distância (UA)</th>
                <th className="py-2.5 pr-4 font-normal">Distância (M km)</th>
                <th className="py-2.5 pr-4 font-normal">Tempo-luz do Sol</th>
                <th className="py-2.5 pr-4 font-normal">Long. λ</th>
                <th className="w-48 py-2.5 font-normal">
                  Escala linear (0–31 UA)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cosmos-border/70 font-mono text-xs">
              {planetReadings.map(({ planet, position }) => {
                const kmMillions = (position.distanceAu * AU_IN_KM) / 1_000_000;
                const barPercent = Math.min(
                  100,
                  (position.distanceAu / maxDistanceAu) * 100
                );
                const isSelected =
                  followedPlanetId === planet.id ||
                  hoveredPlanetId === planet.id;
                return (
                  <tr
                    key={planet.id}
                    onMouseEnter={() => setHoveredPlanetId(planet.id)}
                    onMouseLeave={() => setHoveredPlanetId(null)}
                    className={`transition-colors hover:bg-cosmos-surface/60 ${
                      isSelected ? "bg-cosmos-surface/80" : ""
                    }`}
                  >
                    <td className="py-2.5 pr-4">
                      <Link
                        href={`/universo/${planet.universeSlug}`}
                        className="font-sans text-sm font-medium text-cosmos-text underline-offset-4 hover:text-cosmos-accent hover:underline"
                      >
                        {planet.name}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-4 text-cosmos-text">
                      {position.distanceAu.toFixed(3)} UA
                    </td>
                    <td className="py-2.5 pr-4 text-cosmos-text-muted">
                      {kmMillions.toLocaleString("pt-BR", {
                        minimumFractionDigits: 1,
                        maximumFractionDigits: 1,
                      })}{" "}
                      M km
                    </td>
                    <td className="py-2.5 pr-4 text-cosmos-accent">
                      {formatLightTimePt(position.lightTimeSeconds)}
                    </td>
                    <td className="py-2.5 pr-4 text-cosmos-text-muted">
                      {position.longitudeDeg.toFixed(1)}°
                    </td>
                    <td className="py-2.5">
                      <div className="h-1.5 w-full bg-cosmos-border/60">
                        <div
                          className={`h-full ${
                            isSelected
                              ? "bg-cosmos-accent"
                              : "bg-cosmos-text/70"
                          }`}
                          style={{ width: `${Math.max(1.2, barPercent)}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="font-mono text-[11px] leading-relaxed text-cosmos-text-muted">
          Fonte das efemérides:{" "}
          <a
            href={JPL_EPHEMERIS_SOURCE.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cosmos-text underline decoration-cosmos-border underline-offset-4 hover:text-cosmos-accent"
          >
            {JPL_EPHEMERIS_SOURCE.name}
          </a>
          . Valores calculados no navegador pela solução numérica da Equação de
          Kepler (tolerância 10⁻⁶ grau); M = milhões.
        </p>
      </section>
    </div>
  );
}

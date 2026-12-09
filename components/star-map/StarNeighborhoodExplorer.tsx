"use client";

import { useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Button, Skeleton } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatNumberPtBr, formatSaoPauloClock } from "@/lib/dashboard/format";
import { getClientSolarDeviceProfile } from "@/lib/solar/device";
import type {
  HostStarNode,
  StarNeighborhoodDataset,
  StarSpectralGroup,
} from "@/lib/star-map/stars";

const StarNeighborhoodCanvas = dynamic(
  () => import("@/components/star-map/StarNeighborhoodCanvas"),
  { ssr: false }
);

const subscribeNoop = () => () => {};
const getServerProfile = () => null;

type TableSortKey = "distance" | "planets" | "temp" | "name";

const DISTANCE_OPTIONS = [
  { label: "Até 50 al", value: 50 },
  { label: "Até 100 al", value: 100 },
  { label: "Até 250 al", value: 250 },
  { label: "Até 500 al", value: 500 },
  { label: "Até 2 000 al", value: 2000 },
  { label: "Todas", value: 0 },
] as const;

const SPECTRAL_OPTIONS: Array<{
  label: string;
  value: StarSpectralGroup | "all";
}> = [
  { label: "Todos", value: "all" },
  { label: "M (anãs vermelhas)", value: "M" },
  { label: "K (anãs laranja)", value: "K" },
  { label: "G (tipo solar)", value: "G" },
  { label: "F", value: "F" },
  { label: "A / B", value: "AB" },
];

export function StarNeighborhoodExplorer({
  dataset,
}: {
  dataset: StarNeighborhoodDataset;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const mapRef = useRef<HTMLDivElement>(null);

  const deviceProfile = useSyncExternalStore(
    subscribeNoop,
    getClientSolarDeviceProfile,
    getServerProfile
  );

  const [maxDistanceLy, setMaxDistanceLy] = useState<number>(500);
  const [minPlanets, setMinPlanets] = useState<number>(1);
  const [spectralFilter, setSpectralFilter] = useState<
    StarSpectralGroup | "all"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"3d" | "table">("3d");
  const [tableSort, setTableSort] = useState<TableSortKey>("distance");
  const [tableLimit, setTableLimit] = useState(40);

  const [selectedStar, setSelectedStar] = useState<HostStarNode | null>(
    () =>
      dataset.stars.find((s) => s.name.toLowerCase() === "trappist-1") ??
      dataset.stars[0] ??
      null
  );
  const [resetSignal, setResetSignal] = useState(0);
  const [ready, setReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    function onVisibility() {
      setTabVisible(!document.hidden);
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    const node = mapRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setInView(entries[0].isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handleReady = useCallback(() => setReady(true), []);
  const handleError = useCallback(() => {
    setWebglFailed(true);
    setReady(true);
  }, []);

  const filteredStars = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dataset.stars.filter((star) => {
      if (maxDistanceLy > 0 && star.distanceLightYears > maxDistanceLy) {
        return false;
      }
      if (star.planetCount < minPlanets) return false;
      if (spectralFilter !== "all" && star.spectralGroup !== spectralFilter) {
        return false;
      }
      if (q) {
        const matchesStar = star.name.toLowerCase().includes(q);
        const matchesPlanet = star.planets.some((p) =>
          p.name.toLowerCase().includes(q)
        );
        if (!matchesStar && !matchesPlanet) return false;
      }
      return true;
    });
  }, [dataset.stars, maxDistanceLy, minPlanets, spectralFilter, searchQuery]);

  // Perfil de dispositivo fraco reduz a contagem de pontos no 3D mantendo as estrelas mais próximas
  const renderedStars = useMemo(() => {
    if (deviceProfile?.tier === "low") {
      return filteredStars.slice(0, 1200);
    }
    return filteredStars;
  }, [filteredStars, deviceProfile]);

  const sortedTableStars = useMemo(() => {
    return [...filteredStars].sort((a, b) => {
      if (tableSort === "planets") {
        return (
          b.planetCount - a.planetCount ||
          a.distanceLightYears - b.distanceLightYears
        );
      }
      if (tableSort === "temp") {
        return (b.starTempK ?? 0) - (a.starTempK ?? 0);
      }
      if (tableSort === "name") {
        return a.name.localeCompare(b.name);
      }
      return a.distanceLightYears - b.distanceLightYears;
    });
  }, [filteredStars, tableSort]);

  const useTableFallback =
    viewMode === "table" ||
    webglFailed ||
    (deviceProfile !== null && deviceProfile.tier === "fallback");
  const paused = !tabVisible || !inView || useTableFallback;

  return (
    <div className="flex flex-col gap-8">
      {/* Barra de controles, filtros e alternância 3D / Tabela */}
      <div className="grid grid-cols-1 gap-4 border-y border-cosmos-border py-5 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-3">
          <label
            htmlFor="starmap-search"
            className="block font-mono text-[11px] text-cosmos-text-subtle"
          >
            BUSCAR ESTRELA OU PLANETA
          </label>
          <input
            id="starmap-search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Ex.: TRAPPIST-1, Proxima, Kepler..."
            className="mt-1.5 h-9 w-full rounded-control border border-cosmos-border-strong bg-cosmos-surface px-3 text-sm text-cosmos-text placeholder:text-cosmos-text-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent"
          />
        </div>

        <div className="lg:col-span-3">
          <label
            htmlFor="starmap-dist"
            className="block font-mono text-[11px] text-cosmos-text-subtle"
          >
            DISTÂNCIA MÁXIMA
          </label>
          <select
            id="starmap-dist"
            value={maxDistanceLy}
            onChange={(event) => setMaxDistanceLy(Number(event.target.value))}
            className="mt-1.5 h-9 w-full rounded-control border border-cosmos-border-strong bg-cosmos-surface px-3 font-mono text-xs text-cosmos-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent"
          >
            {DISTANCE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:col-span-3">
          <div>
            <label
              htmlFor="starmap-planets"
              className="block font-mono text-[11px] text-cosmos-text-subtle"
            >
              MÍN. PLANETAS
            </label>
            <select
              id="starmap-planets"
              value={minPlanets}
              onChange={(event) => setMinPlanets(Number(event.target.value))}
              className="mt-1.5 h-9 w-full rounded-control border border-cosmos-border-strong bg-cosmos-surface px-2.5 font-mono text-xs text-cosmos-text"
            >
              <option value={1}>1+ planetas</option>
              <option value={2}>2+ planetas</option>
              <option value={3}>3+ planetas</option>
              <option value={4}>4+ planetas</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="starmap-spectral"
              className="block font-mono text-[11px] text-cosmos-text-subtle"
            >
              TIPO ESTELAR
            </label>
            <select
              id="starmap-spectral"
              value={spectralFilter}
              onChange={(event) =>
                setSpectralFilter(
                  event.target.value as StarSpectralGroup | "all"
                )
              }
              className="mt-1.5 h-9 w-full rounded-control border border-cosmos-border-strong bg-cosmos-surface px-2.5 font-mono text-xs text-cosmos-text"
            >
              {SPECTRAL_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:col-span-3 lg:justify-end">
          {!useTableFallback && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSelectedStar(null);
                setResetSignal((prev) => prev + 1);
              }}
            >
              Voltar ao Sol
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              setViewMode((prev) => (prev === "3d" ? "table" : "3d"))
            }
          >
            {useTableFallback ? "Ver mapa 3D" : "Ver tabela (sem 3D)"}
          </Button>
        </div>
      </div>

      {/* Resumo de telemetria */}
      <div className="flex flex-wrap items-baseline justify-between gap-3 font-mono text-xs text-cosmos-text-subtle">
        <span>
          Exibindo{" "}
          <strong className="font-medium text-cosmos-text">
            {formatNumberPtBr(renderedStars.length)}
          </strong>{" "}
          de {formatNumberPtBr(dataset.stars.length)} estrelas com planetas
          catalogados
        </span>
        <span>
          Fonte: NASA Exoplanet Archive (TAP) · Atualizado em{" "}
          {formatSaoPauloClock(dataset.fetchedAtIso)} (BRT)
        </span>
      </div>

      {/* Área principal: Mapa 3D (ou tabela) + Painel lateral editorial da estrela */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {useTableFallback ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[11px] text-cosmos-text-subtle">
                  {webglFailed
                    ? "MODO TABELA (WEBGL INDISPONÍVEL)"
                    : "LISTA ORDENÁVEL DAS ESTRELAS HOSPEDEIRAS"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { key: "distance", label: "Distância" },
                      { key: "planets", label: "Nº planetas" },
                      { key: "temp", label: "Temperatura" },
                      { key: "name", label: "Nome" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      aria-pressed={tableSort === opt.key}
                      onClick={() => setTableSort(opt.key)}
                      className={cn(
                        "rounded-control border px-2 py-1 font-mono text-[11px]",
                        tableSort === opt.key
                          ? "border-cosmos-accent bg-cosmos-accent/12 text-cosmos-text"
                          : "border-cosmos-border bg-cosmos-surface text-cosmos-text-muted"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto border-t border-cosmos-border">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-cosmos-border font-mono text-[11px] text-cosmos-text-subtle">
                      <th scope="col" className="py-2.5 pr-3 font-normal">
                        ESTRELA
                      </th>
                      <th scope="col" className="py-2.5 pr-3 font-normal">
                        TIPO
                      </th>
                      <th
                        scope="col"
                        className="py-2.5 pr-3 text-right font-normal"
                      >
                        TEMP.
                      </th>
                      <th
                        scope="col"
                        className="py-2.5 pr-3 text-right font-normal"
                      >
                        DISTÂNCIA
                      </th>
                      <th scope="col" className="py-2.5 text-right font-normal">
                        PLANETAS
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cosmos-border/75 font-mono text-xs">
                    {sortedTableStars.slice(0, tableLimit).map((star) => {
                      const active = selectedStar?.id === star.id;
                      return (
                        <tr
                          key={star.id}
                          className={cn(
                            "cursor-pointer transition-colors hover:bg-cosmos-surface/70",
                            active && "bg-cosmos-accent/8"
                          )}
                          onClick={() => setSelectedStar(star)}
                        >
                          <td className="py-2.5 pr-3 font-sans">
                            <button
                              type="button"
                              onClick={() => setSelectedStar(star)}
                              className="text-left font-medium text-cosmos-text hover:text-cosmos-accent"
                            >
                              {star.name}
                            </button>
                          </td>
                          <td className="py-2.5 pr-3 text-cosmos-text-muted">
                            {star.spectralType ?? star.spectralGroup}
                          </td>
                          <td className="py-2.5 pr-3 text-right text-cosmos-text-muted">
                            {star.starTempK
                              ? `${formatNumberPtBr(star.starTempK)} K`
                              : "—"}
                          </td>
                          <td className="py-2.5 pr-3 text-right text-cosmos-text">
                            {formatNumberPtBr(star.distanceLightYears, 1)} al
                          </td>
                          <td className="py-2.5 text-right text-cosmos-accent">
                            {star.planetCount}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {sortedTableStars.length > tableLimit && (
                <div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setTableLimit((prev) => prev + 40)}
                  >
                    Carregar mais estrelas (
                    {sortedTableStars.length - tableLimit} restantes)
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div
              ref={mapRef}
              className="relative h-[540px] w-full overflow-hidden rounded-control border border-cosmos-border bg-cosmos-bg"
            >
              {!ready && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Skeleton
                    variant="block"
                    className="h-32 w-56"
                    label="Renderizando mapa estelar 3D..."
                  />
                </div>
              )}

              {deviceProfile && (
                <div
                  className={`h-full w-full transition-opacity duration-300 ${
                    ready ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <StarNeighborhoodCanvas
                    stars={renderedStars}
                    selectedStarId={selectedStar?.id ?? null}
                    onSelectStar={setSelectedStar}
                    resetSignal={resetSignal}
                    reducedMotion={prefersReducedMotion}
                    paused={paused}
                    deviceProfile={deviceProfile}
                    onReady={handleReady}
                    onContextError={handleError}
                  />
                </div>
              )}

              <div className="pointer-events-none absolute top-3 left-3 font-mono text-[11px] text-cosmos-text-subtle">
                Arraste para orbitar · Roda do mouse para zoom · Clique em uma
                estrela
              </div>
              <div className="pointer-events-none absolute bottom-3 left-3 font-mono text-[10px] text-cosmos-text-subtle">
                Anéis: 10 · 50 · 100 · 500 anos-luz (plano equatorial ICRS)
              </div>
            </div>
          )}
        </div>

        {/* Painel editorial lateral da estrela selecionada */}
        <aside
          aria-label="Detalhes da estrela selecionada"
          className="flex flex-col gap-5 border-t border-cosmos-border pt-6 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6"
        >
          {selectedStar ? (
            <>
              <div>
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-block h-3 w-3 rounded-full border border-white/25"
                    style={{ backgroundColor: selectedStar.colorHex }}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs text-cosmos-text-subtle">
                    ESTRELA HOSPEDEIRA
                  </span>
                </div>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-cosmos-text">
                  {selectedStar.name}
                </h2>
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-y border-cosmos-border py-4 font-mono text-xs">
                <div>
                  <dt className="text-[10px] text-cosmos-text-subtle">
                    TIPO ESPECTRAL
                  </dt>
                  <dd className="mt-0.5 text-cosmos-text">
                    {selectedStar.spectralType ?? selectedStar.spectralGroup}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] text-cosmos-text-subtle">
                    TEMPERATURA
                  </dt>
                  <dd className="mt-0.5 text-cosmos-text">
                    {selectedStar.starTempK
                      ? `${formatNumberPtBr(selectedStar.starTempK)} K`
                      : "Não catalogada"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] text-cosmos-text-subtle">
                    DISTÂNCIA
                  </dt>
                  <dd className="mt-0.5 text-cosmos-accent">
                    {formatNumberPtBr(selectedStar.distanceLightYears, 1)} al (
                    {formatNumberPtBr(selectedStar.distanceParsecs, 2)} pc)
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] text-cosmos-text-subtle">
                    RAIO ESTELAR
                  </dt>
                  <dd className="mt-0.5 text-cosmos-text">
                    {selectedStar.starRadiusSolar
                      ? `${formatNumberPtBr(selectedStar.starRadiusSolar, 2)} R☉`
                      : "—"}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[10px] text-cosmos-text-subtle">
                    COORDENADAS ICRS
                  </dt>
                  <dd className="mt-0.5 text-cosmos-text-muted">
                    RA {selectedStar.ra.toFixed(4)}° · Dec{" "}
                    {selectedStar.dec.toFixed(4)}°
                  </dd>
                </div>
              </dl>

              <div>
                <p className="font-mono text-[11px] text-cosmos-text-subtle">
                  EXOPLANETAS CATALOGADOS ({selectedStar.planets.length})
                </p>
                <ul className="mt-3 divide-y divide-cosmos-border/75">
                  {selectedStar.planets.map((planet) => (
                    <li key={planet.slug}>
                      <Link
                        href={`/exoplanetas/${planet.slug}`}
                        className="group flex items-baseline justify-between gap-3 py-2.5 text-sm"
                      >
                        <div>
                          <span className="font-medium text-cosmos-text transition-colors group-hover:text-cosmos-accent">
                            {planet.name}
                          </span>
                          <span className="mt-0.5 block font-mono text-[11px] text-cosmos-text-subtle">
                            {formatNumberPtBr(planet.radiusEarth, 2)} R⊕ ·{" "}
                            {planet.equilibriumTempK} K
                          </span>
                        </div>
                        <span className="font-mono text-xs text-cosmos-text-muted group-hover:text-cosmos-accent">
                          Ficha →
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <div className="text-sm text-cosmos-text-muted">
              <p className="font-mono text-xs text-cosmos-text-subtle">
                NENHUMA ESTRELA SELECIONADA
              </p>
              <p className="mt-2 leading-relaxed">
                Clique em qualquer ponto luminoso no mapa 3D ou use a busca
                acima para inspecionar a estrela e os exoplanetas descobertos ao
                redor dela.
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* Nota científica obrigatória sobre viés observacional */}
      <div className="grid grid-cols-1 gap-6 border-t border-cosmos-border pt-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-xs text-cosmos-text-subtle">
            Metodologia e limites
          </p>
          <h2 className="mt-1.5 text-xl font-semibold tracking-[-0.02em] text-cosmos-text">
            O que este mapa mostra — e o que não mostra
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-6 text-sm leading-relaxed text-cosmos-text-muted sm:grid-cols-2 lg:col-span-8">
          <div>
            <p className="font-mono text-[11px] text-cosmos-text">
              O QUE MOSTRA
            </p>
            <p className="mt-2">
              Posições tridimensionais reais das estrelas com exoplanetas
              confirmados no NASA Exoplanet Archive (tabela{" "}
              <code>pscomppars</code>), convertidas de ascensão reta (
              <code>ra</code>), declinação (<code>dec</code>) e distância em
              parsecs (<code>sy_dist</code>) com o Sol na origem.
            </p>
          </div>
          <div>
            <p className="font-mono text-[11px] text-cosmos-accent">
              O QUE NÃO MOSTRA (VIÉS DE DETECÇÃO)
            </p>
            <p className="mt-2">
              Este mapa <strong>não</strong> exibe todas as estrelas da
              vizinhança solar — apenas aquelas onde já detectamos planetas com
              raio e temperatura catalogados. Por isso, você notará um cone
              denso de estrelas em uma direção específica: é o campo de visão
              onde o telescópio Kepler observou continuamente por anos.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

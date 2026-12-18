"use client";

import { ArrowRight, LayoutGrid, Search, Table } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { EarthScaleIndicator } from "@/components/exoplanets/EarthScaleIndicator";
import { ExoplanetFallbackSvg } from "@/components/exoplanets/ExoplanetFallbackSvg";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatNumberPtBr } from "@/lib/dashboard/format";
import type {
  ExoplanetsData,
  ExoplanetSizeCategory,
  ExoplanetSortKey,
  ExoplanetTemperatureBand,
} from "@/types/nasa";

export interface ExoplanetFilterState {
  q: string;
  size: ExoplanetSizeCategory | "";
  temp: ExoplanetTemperatureBand | "";
  maxDist: string;
  year: string;
  sort: ExoplanetSortKey;
  dir: "asc" | "desc";
  page: number;
}

export interface ExoplanetsCatalogProps {
  data: ExoplanetsData;
  filters: ExoplanetFilterState;
  availableYears: number[];
}

const TEMP_LABELS: Record<ExoplanetTemperatureBand, string> = {
  frio: "Frio (< 220 K)",
  temperado: "Temperado (220–330 K)",
  quente: "Quente (> 330 K)",
};

function buildUrl(next: ExoplanetFilterState): string {
  const params = new URLSearchParams();
  if (next.q.trim()) params.set("q", next.q.trim());
  if (next.size) params.set("size", next.size);
  if (next.temp) params.set("temp", next.temp);
  if (next.maxDist) params.set("maxDist", next.maxDist);
  if (next.year) params.set("year", next.year);
  if (next.sort !== "distance") params.set("sort", next.sort);
  if (next.dir !== "asc" || next.sort !== "distance")
    params.set("dir", next.dir);
  if (next.page > 1) params.set("page", String(next.page));

  const qs = params.toString();
  return qs ? `/exoplanetas?${qs}` : "/exoplanetas";
}

export function ExoplanetsCatalog({
  data,
  filters,
  availableYears,
}: ExoplanetsCatalogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchInput, setSearchInput] = useState(filters.q);
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  function navigateWith(patch: Partial<ExoplanetFilterState>) {
    const merged: ExoplanetFilterState = {
      ...filters,
      ...patch,
      page: patch.page ?? 1,
    };
    startTransition(() => {
      router.replace(buildUrl(merged), { scroll: false });
    });
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigateWith({ q: searchInput });
  }

  function handleSort(key: ExoplanetSortKey) {
    if (filters.sort === key) {
      navigateWith({ dir: filters.dir === "asc" ? "desc" : "asc" });
      return;
    }
    const defaultDir =
      key === "name" || key === "distance" || key === "radius" ? "asc" : "desc";
    navigateWith({ sort: key, dir: defaultDir });
  }

  function handleReset() {
    setSearchInput("");
    startTransition(() => {
      router.replace("/exoplanetas", { scroll: false });
    });
  }

  const hasActiveFilters = Boolean(
    filters.q ||
    filters.size ||
    filters.temp ||
    filters.maxDist ||
    filters.year ||
    filters.sort !== "distance" ||
    filters.dir !== "asc"
  );

  return (
    <div className="flex flex-col gap-7">
      {/* Barra de busca ampla + linha de pílulas de filtro (idêntica à Tela 8 da referência) */}
      <div className="max-w-3xl space-y-4">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-cosmos-text-muted"
            aria-hidden="true"
          />
          <input
            id="exo-search"
            type="search"
            aria-label="Buscar planeta ou estrela"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Buscar planeta..."
            className="h-12 w-full rounded-control border border-cosmos-border bg-cosmos-surface/90 pr-24 pl-11 text-sm text-cosmos-text backdrop-blur-md placeholder:text-cosmos-text-muted/75 focus:border-cosmos-accent focus:outline-none"
          />
          <button
            type="submit"
            className="absolute top-1.5 right-1.5 h-9 rounded-lg border border-cosmos-border bg-cosmos-elevated px-4 text-xs font-semibold text-cosmos-text transition-colors hover:border-cosmos-accent"
          >
            Buscar
          </button>
        </form>

        {/* Linha de pílulas: Todos · Pequenos · Super-Terras · Gigantes · Temperatura ▾ · Distância ▾ */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigateWith({ size: "" })}
            className={cn(
              "inline-flex h-8 items-center rounded-full border px-4 text-xs font-medium transition-all",
              filters.size === ""
                ? "cosmos-btn-glow border-cosmos-accent/60 font-semibold text-cosmos-text"
                : "border-cosmos-border bg-cosmos-surface/80 text-cosmos-text-muted hover:border-cosmos-accent/45 hover:text-cosmos-text"
            )}
          >
            Todos
          </button>

          {(
            [
              ["terrestre", "Pequenos"],
              ["super-terra", "Super-Terras"],
              ["netuniano", "Netunianos"],
              ["gigante-gasoso", "Gigantes"],
            ] as const
          ).map(([key, label]) => {
            const active = filters.size === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => navigateWith({ size: active ? "" : key })}
                className={cn(
                  "inline-flex h-8 items-center rounded-full border px-4 text-xs font-medium transition-all",
                  active
                    ? "cosmos-btn-glow border-cosmos-accent/60 font-semibold text-cosmos-text"
                    : "border-cosmos-border bg-cosmos-surface/80 text-cosmos-text-muted hover:border-cosmos-accent/45 hover:text-cosmos-text"
                )}
              >
                {label}
              </button>
            );
          })}

          <select
            id="exo-temp"
            aria-label="Filtrar por temperatura"
            value={filters.temp}
            onChange={(event) =>
              navigateWith({
                temp: event.target.value as ExoplanetTemperatureBand | "",
              })
            }
            className="h-8 rounded-full border border-cosmos-border bg-cosmos-surface/85 px-3.5 text-xs text-cosmos-text-muted focus:border-cosmos-accent focus:text-cosmos-text focus:outline-none"
          >
            <option value="">Temperatura</option>
            {(Object.keys(TEMP_LABELS) as ExoplanetTemperatureBand[]).map(
              (key) => (
                <option key={key} value={key}>
                  {TEMP_LABELS[key]}
                </option>
              )
            )}
          </select>

          <select
            id="exo-dist"
            aria-label="Filtrar por distância máxima"
            value={filters.maxDist}
            onChange={(event) => navigateWith({ maxDist: event.target.value })}
            className="h-8 rounded-full border border-cosmos-border bg-cosmos-surface/85 px-3.5 text-xs text-cosmos-text-muted focus:border-cosmos-accent focus:text-cosmos-text focus:outline-none"
          >
            <option value="">Distância</option>
            <option value="50">Até 50 anos-luz</option>
            <option value="200">Até 200 anos-luz</option>
            <option value="1000">Até 1 000 anos-luz</option>
          </select>

          <select
            id="exo-year"
            aria-label="Filtrar por ano de descoberta"
            value={filters.year}
            onChange={(event) => navigateWith({ year: event.target.value })}
            className="h-8 rounded-full border border-cosmos-border bg-cosmos-surface/85 px-3.5 text-xs text-cosmos-text-muted focus:border-cosmos-accent focus:text-cosmos-text focus:outline-none"
          >
            <option value="">Ano</option>
            {availableYears.map((yr) => (
              <option key={yr} value={String(yr)}>
                {yr}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Barra secundária de contagem, ordenação e alternância Cards 3D / Tabela */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-cosmos-text-muted">
          <span>
            <strong className="font-semibold text-cosmos-text">
              {formatNumberPtBr(data.totalFiltered)}
            </strong>{" "}
            de {formatNumberPtBr(data.totalCatalog)} mundos confirmados (NASA)
          </span>
          {isPending && (
            <span className="text-cosmos-accent">Atualizando...</span>
          )}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="text-cosmos-accent hover:underline"
            >
              Limpar filtros
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Modo de visualização"
            className="inline-flex rounded-full border border-cosmos-border bg-cosmos-surface/85 p-0.5"
          >
            <button
              type="button"
              aria-pressed={viewMode === "cards"}
              onClick={() => setViewMode("cards")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                viewMode === "cards"
                  ? "bg-cosmos-cta text-cosmos-text"
                  : "text-cosmos-text-muted hover:text-cosmos-text"
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "table"}
              onClick={() => setViewMode("table")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                viewMode === "table"
                  ? "bg-cosmos-cta text-cosmos-text"
                  : "text-cosmos-text-muted hover:text-cosmos-text"
              )}
            >
              <Table className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tabela</span>
            </button>
          </div>

          <div
            role="group"
            aria-label="Ordenar catálogo"
            className="hidden flex-wrap items-center gap-1 sm:flex"
          >
            {(
              [
                { key: "distance", label: "Distância" },
                { key: "radius", label: "Raio" },
                { key: "temp", label: "Temp." },
                { key: "year", label: "Ano" },
              ] as const
            ).map((opt) => {
              const active = filters.sort === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSort(opt.key)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors",
                    active
                      ? "border-cosmos-accent bg-cosmos-elevated text-cosmos-accent"
                      : "border-cosmos-border bg-cosmos-surface/60 text-cosmos-text-muted hover:text-cosmos-text"
                  )}
                >
                  {opt.label}
                  {active ? (filters.dir === "asc" ? " ↑" : " ↓") : ""}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Estado vazio para filtros */}
      {data.exoplanets.length === 0 ? (
        <div className="py-10">
          <p className="text-base text-cosmos-text-muted">
            Nenhum exoplaneta corresponde aos filtros selecionados.
          </p>
          <div className="mt-4">
            <Button variant="secondary" size="sm" onClick={handleReset}>
              Limpar filtros
            </Button>
          </div>
        </div>
      ) : (
        <>
          {viewMode === "cards" ? (
            <div
              className={cn(
                "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3",
                isPending && "opacity-60"
              )}
            >
              {data.exoplanets.map((planet) => (
                <Link
                  key={planet.slug}
                  href={`/exoplanetas/${planet.slug}`}
                  className="cosmos-glass group flex flex-col justify-between overflow-hidden rounded-panel p-5 transition-all duration-200 hover:-translate-y-1 hover:border-cosmos-accent/55"
                >
                  {/* Esfera planetária centralizada em destaque (idêntica aos cards da Tela 8) */}
                  <div className="relative h-44 w-full overflow-hidden rounded-control">
                    <ExoplanetFallbackSvg planet={planet} />
                  </div>

                  <div className="mt-4 flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-lg font-bold text-cosmos-text transition-colors group-hover:text-cosmos-accent">
                        {planet.name}
                      </h2>
                      <p className="mt-0.5 font-mono text-xs text-cosmos-text-muted">
                        {formatNumberPtBr(planet.radiusEarth, 2)}× Terra
                        {planet.distanceLightYears !== null
                          ? ` · ${formatNumberPtBr(planet.distanceLightYears, 1)} al`
                          : ""}
                      </p>
                    </div>

                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-cosmos-border bg-cosmos-surface text-cosmos-text-muted transition-all group-hover:border-cosmos-accent group-hover:text-cosmos-accent">
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <>
              {/* Tabela editorial em superfície translúcida (md+) */}
              <div
                className={cn(
                  "cosmos-glass hidden overflow-x-auto rounded-card p-5 transition-opacity md:block",
                  isPending && "opacity-60"
                )}
              >
                <table className="w-full border-collapse text-left text-sm">
                  <caption className="sr-only">
                    Catálogo de exoplanetas confirmados da NASA com indicador
                    visual de escala em relação à Terra, raio, temperatura de
                    equilíbrio, distância, ano e método de descoberta.
                  </caption>
                  <thead>
                    <tr className="border-b border-cosmos-border font-mono text-[11px] text-cosmos-text-subtle">
                      <th scope="col" className="py-2.5 pr-3 font-normal">
                        ESCALA
                      </th>
                      <th
                        scope="col"
                        aria-sort={
                          filters.sort === "name"
                            ? filters.dir === "asc"
                              ? "ascending"
                              : "descending"
                            : "none"
                        }
                        className="py-2.5 pr-4 font-normal"
                      >
                        PLANETA
                      </th>
                      <th scope="col" className="py-2.5 pr-4 font-normal">
                        ESTRELA
                      </th>
                      <th
                        scope="col"
                        aria-sort={
                          filters.sort === "radius"
                            ? filters.dir === "asc"
                              ? "ascending"
                              : "descending"
                            : "none"
                        }
                        className="py-2.5 pr-4 text-right font-normal whitespace-nowrap"
                      >
                        RAIO (R⊕)
                      </th>
                      <th
                        scope="col"
                        aria-sort={
                          filters.sort === "temp"
                            ? filters.dir === "asc"
                              ? "ascending"
                              : "descending"
                            : "none"
                        }
                        className="py-2.5 pr-4 text-right font-normal whitespace-nowrap"
                      >
                        TEMP. EQUIL.
                      </th>
                      <th
                        scope="col"
                        aria-sort={
                          filters.sort === "distance"
                            ? filters.dir === "asc"
                              ? "ascending"
                              : "descending"
                            : "none"
                        }
                        className="py-2.5 pr-4 text-right font-normal whitespace-nowrap"
                      >
                        DISTÂNCIA
                      </th>
                      <th
                        scope="col"
                        aria-sort={
                          filters.sort === "year"
                            ? filters.dir === "asc"
                              ? "ascending"
                              : "descending"
                            : "none"
                        }
                        className="py-2.5 pr-4 text-right font-normal"
                      >
                        ANO
                      </th>
                      <th scope="col" className="py-2.5 text-right font-normal">
                        MÉTODO
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cosmos-border/75">
                    {data.exoplanets.map((planet) => (
                      <tr
                        key={planet.slug}
                        className="transition-colors hover:bg-cosmos-surface/75"
                      >
                        <td className="py-3 pr-3 align-middle">
                          <EarthScaleIndicator
                            radiusEarth={planet.radiusEarth}
                            temperatureBand={planet.temperatureBand}
                            planetName={planet.name}
                          />
                        </td>
                        <td className="py-3 pr-4 align-middle">
                          <Link
                            href={`/exoplanetas/${planet.slug}`}
                            className="font-medium text-cosmos-text underline decoration-cosmos-border-strong underline-offset-2 transition-colors hover:text-cosmos-accent"
                          >
                            {planet.name}
                          </Link>
                        </td>
                        <td className="py-3 pr-4 align-middle text-xs text-cosmos-text-muted">
                          {planet.hostStar}
                        </td>
                        <td className="py-3 pr-4 text-right align-middle font-mono text-xs whitespace-nowrap text-cosmos-text">
                          {formatNumberPtBr(planet.radiusEarth, 2)} R⊕
                        </td>
                        <td className="py-3 pr-4 text-right align-middle font-mono text-xs whitespace-nowrap">
                          <span className="text-cosmos-text">
                            {formatNumberPtBr(planet.equilibriumTempC)} °C
                          </span>
                          <span className="ml-1.5 text-[11px] text-cosmos-text-subtle">
                            ({planet.equilibriumTempK} K)
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-right align-middle font-mono text-xs whitespace-nowrap text-cosmos-text-muted">
                          {planet.distanceLightYears !== null
                            ? `${formatNumberPtBr(planet.distanceLightYears, 1)} al`
                            : "—"}
                        </td>
                        <td className="py-3 pr-4 text-right align-middle font-mono text-xs text-cosmos-text-muted">
                          {planet.discoveryYear ?? "—"}
                        </td>
                        <td className="py-3 text-right align-middle text-xs text-cosmos-text-subtle">
                          {planet.discoveryMethod ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Lista empilhada em mobile (360px+) */}
              <ul
                className={cn(
                  "divide-y divide-cosmos-border md:hidden",
                  isPending && "opacity-60"
                )}
              >
                {data.exoplanets.map((planet) => (
                  <li key={`${planet.slug}-m`} className="py-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <Link
                          href={`/exoplanetas/${planet.slug}`}
                          className="text-base font-medium text-cosmos-text underline decoration-cosmos-border-strong underline-offset-2"
                        >
                          {planet.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-cosmos-text-subtle">
                          Estrela: {planet.hostStar}
                        </p>
                      </div>
                      <EarthScaleIndicator
                        radiusEarth={planet.radiusEarth}
                        temperatureBand={planet.temperatureBand}
                        planetName={planet.name}
                      />
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                      <div>
                        <dt className="font-mono text-[10px] text-cosmos-text-subtle">
                          RAIO
                        </dt>
                        <dd className="font-mono text-cosmos-text">
                          {formatNumberPtBr(planet.radiusEarth, 2)} R⊕
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10px] text-cosmos-text-subtle">
                          TEMP. EQUILÍBRIO
                        </dt>
                        <dd className="font-mono text-cosmos-text">
                          {formatNumberPtBr(planet.equilibriumTempC)} °C (
                          {planet.equilibriumTempK} K)
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10px] text-cosmos-text-subtle">
                          DISTÂNCIA
                        </dt>
                        <dd className="font-mono text-cosmos-text-muted">
                          {planet.distanceLightYears !== null
                            ? `${formatNumberPtBr(planet.distanceLightYears, 1)} al`
                            : "—"}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10px] text-cosmos-text-subtle">
                          DESCOBERTA
                        </dt>
                        <dd className="font-mono text-cosmos-text-muted">
                          {planet.discoveryYear ?? "—"} ·{" "}
                          {planet.discoveryMethod ?? "—"}
                        </dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>
            </>
          )}

          {/* Paginação */}
          {data.totalPages > 1 && (
            <nav
              aria-label="Paginação do catálogo de exoplanetas"
              className="flex flex-wrap items-center justify-between gap-3 border-t border-cosmos-border pt-5"
            >
              <span className="font-mono text-xs text-cosmos-text-subtle">
                Página{" "}
                <strong className="font-medium text-cosmos-text">
                  {data.page}
                </strong>{" "}
                de {formatNumberPtBr(data.totalPages)}
              </span>

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={data.page <= 1 || isPending}
                  onClick={() => navigateWith({ page: data.page - 1 })}
                >
                  Anterior
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={data.page >= data.totalPages || isPending}
                  onClick={() => navigateWith({ page: data.page + 1 })}
                >
                  Próxima
                </Button>
              </div>
            </nav>
          )}
        </>
      )}
    </div>
  );
}

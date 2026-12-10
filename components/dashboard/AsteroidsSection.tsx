"use client";

import { useMemo, useState } from "react";
import { AsteroidsDistanceChart } from "@/components/dashboard/AsteroidsDistanceChart";
import { RollingNumber } from "@/components/signature/LiveTypography";
import { Badge, Button, Container, Skeleton } from "@/components/ui";
import { cn } from "@/lib/cn";
import { getAsteroidSizeComparison } from "@/lib/dashboard/asteroid-scale";
import {
  formatCompactKm,
  formatIsoDatePtBr,
  formatNumberPtBr,
  formatSaoPauloClock,
} from "@/lib/dashboard/format";
import type { ApiResponse, AsteroidItem, AsteroidsData } from "@/types/nasa";

type SortKey = "date" | "distance" | "size";
type SortDir = "asc" | "desc";

const INITIAL_VISIBLE_ROWS = 12;

export interface AsteroidsSectionProps {
  initialData: AsteroidsData | null;
  initialError: string | null;
  initialUpdatedAt: string;
}

export function AsteroidsSection({
  initialData,
  initialError,
  initialUpdatedAt,
}: AsteroidsSectionProps) {
  const [data, setData] = useState<AsteroidsData | null>(initialData);
  const [error, setError] = useState<string | null>(initialError);
  const [updatedAt, setUpdatedAt] = useState<string>(initialUpdatedAt);
  const [isLoading, setIsLoading] = useState(false);

  const [sortKey, setSortKey] = useState<SortKey>("distance");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [showAll, setShowAll] = useState(false);

  async function retryFetch() {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/asteroids");
      const payload = (await response.json()) as ApiResponse<AsteroidsData>;
      if (!payload.ok) {
        setError(
          payload.error.hint
            ? `${payload.error.message} ${payload.error.hint}`
            : payload.error.message
        );
        return;
      }
      setData(payload.data);
      setUpdatedAt(payload.meta.fetchedAt);
    } catch {
      setError(
        "Não foi possível consultar a lista de asteroides próximos no momento."
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleSort(nextKey: SortKey) {
    if (sortKey === nextKey) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(nextKey);
    // Padrão intuitivo: menor distância, data mais próxima ou maior tamanho primeiro
    setSortDir(nextKey === "size" ? "desc" : "asc");
  }

  const sortedAsteroids = useMemo<AsteroidItem[]>(() => {
    if (!data) return [];
    const list = data.byDate.flatMap((day) => day.asteroids);
    const factor = sortDir === "asc" ? 1 : -1;

    return [...list].sort((a, b) => {
      if (sortKey === "date") {
        const cmp = a.approachDate.localeCompare(b.approachDate);
        return cmp !== 0 ? cmp * factor : a.missDistanceKm - b.missDistanceKm;
      }
      if (sortKey === "size") {
        return (
          (a.estimatedDiameterMaxMeters - b.estimatedDiameterMaxMeters) * factor
        );
      }
      return (a.missDistanceKm - b.missDistanceKm) * factor;
    });
  }, [data, sortKey, sortDir]);

  const visibleAsteroids = showAll
    ? sortedAsteroids
    : sortedAsteroids.slice(0, INITIAL_VISIBLE_ROWS);

  return (
    <Container
      as="section"
      aria-labelledby="asteroids-heading"
      className="py-6 sm:py-8"
    >
      <div className="cosmos-glass grid grid-cols-1 gap-8 rounded-card p-5 sm:p-8 lg:grid-cols-12">
        {/* Coluna esquerda: contexto e explicação correta de PHA */}
        <div className="flex flex-col gap-5 lg:col-span-4">
          <div>
            <p className="font-mono text-xs text-cosmos-text-muted">
              NeoWs · NASA
            </p>
            <h2
              id="asteroids-heading"
              className="mt-2 text-2xl leading-[1.15] font-semibold tracking-[-0.025em] text-cosmos-text sm:text-3xl"
            >
              Asteroides próximos
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cosmos-text-muted">
              Objetos catalogados com aproximação orbital da Terra nos próximos
              sete dias.
            </p>
          </div>

          <div className="border-t border-cosmos-border pt-4">
            <p className="font-mono text-[11px] text-cosmos-text-subtle">
              O QUE SIGNIFICA &ldquo;POTENCIALMENTE PERIGOSO&rdquo; (PHA)?
            </p>
            <p className="mt-2 text-sm leading-relaxed text-cosmos-text-muted">
              É uma classificação técnica da NASA para objetos grandes (a partir
              de cerca de 140 metros) cuja órbita passa a menos de 0,05 UA (~7,5
              milhões de km) da órbita da Terra.{" "}
              <strong className="font-medium text-cosmos-text">
                Isso indica prioridade de monitoramento e não significa risco de
                impacto.
              </strong>
            </p>
          </div>

          <div className="border-t border-cosmos-border pt-4">
            <p className="font-mono text-[11px] text-cosmos-text-subtle">
              UNIDADES DE REFERÊNCIA
            </p>
            <p className="mt-1.5 font-mono text-xs leading-relaxed text-cosmos-text-muted">
              1 LD (Distância Lunar) ≈ 384 400 km — distância média entre a
              Terra e a Lua.
              <br />M = milhões (ex.: 1,75 M km = 1,75 milhão de km).
            </p>
          </div>

          <p className="font-mono text-[11px] text-cosmos-text-subtle">
            Atualizado em {formatSaoPauloClock(updatedAt)} (BRT)
          </p>
        </div>

        {/* Coluna direita: telemetria, gráfico SVG e tabela editorial */}
        <div className="flex flex-col gap-6 lg:col-span-8">
          {isLoading ? (
            <div className="flex flex-col gap-4" aria-busy="true">
              <Skeleton
                variant="block"
                className="h-48 w-full"
                label="Atualizando dados de asteroides..."
              />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : error ? (
            <div
              role="alert"
              className="border-l-2 border-cosmos-danger py-2 pl-4"
            >
              <p className="font-mono text-xs text-cosmos-danger">
                FALHA AO CARREGAR NEOWS
              </p>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-cosmos-text-muted">
                {error}
              </p>
              <div className="mt-4">
                <Button variant="secondary" size="sm" onClick={retryFetch}>
                  Tentar novamente
                </Button>
              </div>
            </div>
          ) : data && sortedAsteroids.length === 0 ? (
            <p className="text-sm text-cosmos-text-subtle">
              Nenhum asteroide listado pela NASA para o intervalo consultado.
            </p>
          ) : data ? (
            <>
              {/* Faixa de telemetria resumida (sem cards) */}
              <div className="grid grid-cols-2 divide-y divide-cosmos-border border-y border-cosmos-border sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                <div className="py-3.5 pr-4">
                  <p className="font-mono text-[11px] text-cosmos-text-subtle">
                    TOTAL (7 DIAS)
                  </p>
                  <p className="mt-1 font-mono text-xl font-medium text-cosmos-text">
                    <RollingNumber value={data.totalCount} />
                  </p>
                </div>
                <div className="py-3.5 sm:px-4">
                  <p className="font-mono text-[11px] text-cosmos-text-subtle">
                    CLASSIFICADOS PHA
                  </p>
                  <p
                    className={cn(
                      "mt-1 font-mono text-xl font-medium",
                      data.hazardousCount > 0
                        ? "text-cosmos-danger"
                        : "text-cosmos-text"
                    )}
                  >
                    <RollingNumber value={data.hazardousCount} />
                  </p>
                </div>
                <div className="py-3.5 pr-4 sm:px-4">
                  <p className="font-mono text-[11px] text-cosmos-text-subtle">
                    MAIS PRÓXIMO
                  </p>
                  <p className="mt-1 font-mono text-xl font-medium text-cosmos-accent">
                    {data.closestAsteroid ? (
                      <RollingNumber
                        value={data.closestAsteroid.missDistanceLunar}
                        decimals={1}
                        suffix=" LD"
                      />
                    ) : (
                      "—"
                    )}
                  </p>
                </div>
                <div className="py-3.5 sm:pl-4">
                  <p className="font-mono text-[11px] text-cosmos-text-subtle">
                    MAIOR (ESTIMATIVA MÁX.)
                  </p>
                  <p className="mt-1 font-mono text-xl font-medium text-cosmos-text">
                    {data.largestAsteroid ? (
                      <RollingNumber
                        value={Math.round(
                          data.largestAsteroid.estimatedDiameterMaxMeters
                        )}
                        suffix=" m"
                      />
                    ) : (
                      "—"
                    )}
                  </p>
                </div>
              </div>

              {/* Gráfico próprio em SVG */}
              <AsteroidsDistanceChart byDate={data.byDate} />

              {/* Controles de ordenação */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-mono text-[11px] text-cosmos-text-subtle">
                  {formatIsoDatePtBr(data.startDate)} —{" "}
                  {formatIsoDatePtBr(data.endDate)}
                </p>

                <div
                  role="group"
                  aria-label="Ordenar tabela de asteroides"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  <span className="mr-1 font-mono text-[11px] text-cosmos-text-subtle">
                    Ordenar:
                  </span>
                  {(
                    [
                      { key: "distance", label: "Distância" },
                      { key: "date", label: "Data" },
                      { key: "size", label: "Tamanho" },
                    ] as const
                  ).map((option) => {
                    const active = sortKey === option.key;
                    return (
                      <button
                        key={option.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleSort(option.key)}
                        className={cn(
                          "rounded-control border px-2.5 py-1 font-mono text-[11px] transition-colors",
                          active
                            ? "border-cosmos-accent bg-cosmos-accent/12 text-cosmos-text"
                            : "border-cosmos-border bg-cosmos-surface text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
                        )}
                      >
                        {option.label}
                        {active ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tabela editorial em desktop (md+) */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left text-sm">
                  <caption className="sr-only">
                    Asteroides com aproximação da Terra entre{" "}
                    {formatIsoDatePtBr(data.startDate)} e{" "}
                    {formatIsoDatePtBr(data.endDate)}, com diâmetro estimado,
                    velocidade, distância em distâncias lunares e classificação
                    da NASA.
                  </caption>
                  <thead>
                    <tr className="border-b border-cosmos-border font-mono text-[11px] text-cosmos-text-subtle">
                      <th scope="col" className="py-2.5 pr-4 font-normal">
                        ASTEROIDE
                      </th>
                      <th
                        scope="col"
                        aria-sort={
                          sortKey === "date"
                            ? sortDir === "asc"
                              ? "ascending"
                              : "descending"
                            : "none"
                        }
                        className="py-2.5 pr-4 font-normal"
                      >
                        DATA
                      </th>
                      <th
                        scope="col"
                        aria-sort={
                          sortKey === "size"
                            ? sortDir === "asc"
                              ? "ascending"
                              : "descending"
                            : "none"
                        }
                        className="py-2.5 pr-4 text-right font-normal"
                      >
                        DIÂMETRO EST.
                      </th>
                      <th
                        scope="col"
                        className="py-2.5 pr-4 text-right font-normal"
                      >
                        VELOCIDADE
                      </th>
                      <th
                        scope="col"
                        aria-sort={
                          sortKey === "distance"
                            ? sortDir === "asc"
                              ? "ascending"
                              : "descending"
                            : "none"
                        }
                        className="py-2.5 pr-4 text-right font-normal"
                      >
                        DISTÂNCIA
                      </th>
                      <th
                        scope="col"
                        className="py-2.5 text-right font-normal whitespace-nowrap"
                      >
                        CLASSIFICAÇÃO
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cosmos-border/75">
                    {visibleAsteroids.map((item) => {
                      const scale = getAsteroidSizeComparison(
                        item.estimatedDiameterAvgMeters
                      );
                      return (
                        <tr
                          key={`${item.id}-${item.approachDate}`}
                          className="transition-colors hover:bg-cosmos-surface/70"
                        >
                          <td className="py-3.5 pr-4 align-top">
                            <a
                              href={item.jplUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium text-cosmos-text underline decoration-cosmos-border-strong underline-offset-2 hover:text-cosmos-accent"
                            >
                              {item.name}
                            </a>
                            <p className="mt-0.5 text-xs text-cosmos-text-subtle">
                              {scale.label}
                            </p>
                          </td>
                          <td className="py-3.5 pr-4 align-top font-mono text-xs whitespace-nowrap text-cosmos-text-muted">
                            {formatIsoDatePtBr(item.approachDate)}
                          </td>
                          <td className="py-3.5 pr-4 text-right align-top font-mono text-xs whitespace-nowrap text-cosmos-text">
                            {formatNumberPtBr(
                              Math.round(item.estimatedDiameterMinMeters)
                            )}
                            –
                            {formatNumberPtBr(
                              Math.round(item.estimatedDiameterMaxMeters)
                            )}{" "}
                            m
                          </td>
                          <td className="py-3.5 pr-4 text-right align-top font-mono text-xs whitespace-nowrap text-cosmos-text-muted">
                            {formatNumberPtBr(
                              Math.round(item.relativeVelocityKmPerHour)
                            )}{" "}
                            km/h
                          </td>
                          <td className="py-3.5 pr-4 text-right align-top font-mono text-xs whitespace-nowrap">
                            <span className="text-cosmos-text">
                              {formatNumberPtBr(item.missDistanceLunar, 2)} LD
                            </span>
                            <span className="mt-0.5 block text-[11px] text-cosmos-text-subtle">
                              {formatCompactKm(item.missDistanceKm)}
                            </span>
                          </td>
                          <td className="py-3.5 text-right align-top whitespace-nowrap">
                            {item.isPotentiallyHazardous ? (
                              <Badge variant="danger">PHA</Badge>
                            ) : (
                              <span className="font-mono text-[11px] text-cosmos-text-subtle">
                                Não PHA
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Lista empilhada legível em mobile (360px+) */}
              <ul className="divide-y divide-cosmos-border md:hidden">
                {visibleAsteroids.map((item) => {
                  const scale = getAsteroidSizeComparison(
                    item.estimatedDiameterAvgMeters
                  );
                  return (
                    <li
                      key={`${item.id}-${item.approachDate}-m`}
                      className="py-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <a
                            href={item.jplUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-cosmos-text underline decoration-cosmos-border-strong underline-offset-2"
                          >
                            {item.name}
                          </a>
                          <p className="mt-0.5 text-xs text-cosmos-text-subtle">
                            {scale.label}
                          </p>
                        </div>
                        {item.isPotentiallyHazardous ? (
                          <Badge variant="danger">PHA</Badge>
                        ) : (
                          <span className="font-mono text-[11px] text-cosmos-text-subtle">
                            Não PHA
                          </span>
                        )}
                      </div>

                      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                        <div>
                          <dt className="font-mono text-[10px] text-cosmos-text-subtle">
                            DATA
                          </dt>
                          <dd className="font-mono text-cosmos-text-muted">
                            {formatIsoDatePtBr(item.approachDate)}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[10px] text-cosmos-text-subtle">
                            DIÂMETRO
                          </dt>
                          <dd className="font-mono text-cosmos-text">
                            {formatNumberPtBr(
                              Math.round(item.estimatedDiameterMinMeters)
                            )}
                            –
                            {formatNumberPtBr(
                              Math.round(item.estimatedDiameterMaxMeters)
                            )}{" "}
                            m
                          </dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[10px] text-cosmos-text-subtle">
                            VELOCIDADE
                          </dt>
                          <dd className="font-mono text-cosmos-text-muted">
                            {formatNumberPtBr(
                              Math.round(item.relativeVelocityKmPerHour)
                            )}{" "}
                            km/h
                          </dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[10px] text-cosmos-text-subtle">
                            DISTÂNCIA
                          </dt>
                          <dd className="font-mono text-cosmos-text">
                            {formatNumberPtBr(item.missDistanceLunar, 2)} LD ·{" "}
                            {formatCompactKm(item.missDistanceKm)}
                          </dd>
                        </div>
                      </dl>
                    </li>
                  );
                })}
              </ul>

              {sortedAsteroids.length > INITIAL_VISIBLE_ROWS && (
                <div className="flex items-center justify-between border-t border-cosmos-border pt-4">
                  <span className="font-mono text-[11px] text-cosmos-text-subtle">
                    Exibindo {visibleAsteroids.length} de{" "}
                    {sortedAsteroids.length} asteroides
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowAll((prev) => !prev)}
                  >
                    {showAll
                      ? "Mostrar menos"
                      : `Mostrar todos (${sortedAsteroids.length})`}
                  </Button>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    </Container>
  );
}

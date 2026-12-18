"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { RollingNumber } from "@/components/signature/LiveTypography";
import { Badge, Button, Container, Skeleton } from "@/components/ui";

const LiveSunCanvas = dynamic(
  () =>
    import("@/components/signature/LiveSunCanvas").then(
      (mod) => mod.LiveSunCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <Skeleton
        variant="block"
        className="h-56 w-full"
        label="Carregando fotosfera solar..."
      />
    ),
  }
);
import { cn } from "@/lib/cn";
import {
  formatNumberPtBr,
  formatSaoPauloClock,
  formatUtcDateTime,
} from "@/lib/dashboard/format";
import type { ApiResponse, SpaceWeatherData } from "@/types/nasa";

type EventFilter = "all" | "flr" | "cme";

interface UnifiedWeatherEvent {
  id: string;
  kind: "flr" | "cme";
  kindLabel: string;
  timestampUtc: string;
  metric: string;
  isEarthDirected: boolean;
  earthNote: string;
  link: string | null;
}

const INITIAL_VISIBLE_EVENTS = 15;

export interface SpaceWeatherSectionProps {
  initialData: SpaceWeatherData | null;
  initialError: string | null;
  initialUpdatedAt: string;
}

export function SpaceWeatherSection({
  initialData,
  initialError,
  initialUpdatedAt,
}: SpaceWeatherSectionProps) {
  const [data, setData] = useState<SpaceWeatherData | null>(initialData);
  const [error, setError] = useState<string | null>(initialError);
  const [updatedAt, setUpdatedAt] = useState<string>(initialUpdatedAt);
  const [isLoading, setIsLoading] = useState(false);

  const [filter, setFilter] = useState<EventFilter>("all");
  const [showAll, setShowAll] = useState(false);

  async function retryFetch() {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/space-weather");
      const payload = (await response.json()) as ApiResponse<SpaceWeatherData>;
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
      setError("Não foi possível consultar os eventos de clima espacial.");
    } finally {
      setIsLoading(false);
    }
  }

  const events = useMemo<UnifiedWeatherEvent[]>(() => {
    if (!data) return [];

    const flareEvents: UnifiedWeatherEvent[] = data.flares.map((flr) => ({
      id: `flr-${flr.id}`,
      kind: "flr",
      kindLabel: "Erupção solar (FLR)",
      timestampUtc: flr.peakTime ?? flr.beginTime,
      metric: `Classe ${flr.classType}`,
      isEarthDirected: flr.category === "X" || flr.category === "M",
      earthNote:
        flr.category === "X"
          ? "Potencial interferência em rádio/GPS"
          : flr.category === "M"
            ? "Efeito moderado em rádio polar"
            : "Sem impacto relevante esperado",
      link: flr.link,
    }));

    const cmeEvents: UnifiedWeatherEvent[] = data.cmes.map((cme) => ({
      id: `cme-${cme.id}`,
      kind: "cme",
      kindLabel: "Ejeção de massa coronal (CME)",
      timestampUtc: cme.startTime,
      metric:
        cme.speedKmPerSec !== null
          ? `${formatNumberPtBr(Math.round(cme.speedKmPerSec))} km/s`
          : "Velocidade não medida",
      isEarthDirected: cme.trajectoryStatus === "earth-directed",
      earthNote:
        cme.trajectoryStatus === "earth-directed"
          ? "Direcionada à Terra"
          : cme.trajectoryStatus === "no-impact-predicted"
            ? "Sem impacto previsto"
            : "Sem análise de trajetória",
      link: cme.link,
    }));

    return [...flareEvents, ...cmeEvents]
      .filter((item) => filter === "all" || item.kind === filter)
      .sort((a, b) => b.timestampUtc.localeCompare(a.timestampUtc));
  }, [data, filter]);

  const visibleEvents = showAll
    ? events
    : events.slice(0, INITIAL_VISIBLE_EVENTS);

  const flrUnavailable = data ? !data.flrAvailable : false;
  const usingNoaaFlrFallback = data?.flareSource === "noaa-swpc";

  // Calcula intensidade solar real para o shader GLSL do Sol (M/X ou CME direcionada à Terra)
  const sunTelemetry = useMemo(() => {
    const hasEarthCme = (data?.summary.earthDirectedCmes ?? 0) > 0;
    const strongest = data?.summary.strongestFlareClass ?? null;
    const hasX =
      strongest?.toUpperCase().startsWith("X") ||
      data?.flares.some((f) => f.category === "X");
    const hasM =
      strongest?.toUpperCase().startsWith("M") ||
      data?.flares.some((f) => f.category === "M");

    const activityLevel = hasX ? 1.0 : hasEarthCme ? 0.85 : hasM ? 0.62 : 0.16;
    const strongestClassLabel = strongest
      ? `CLASSE MÁX. ${strongest}`
      : hasEarthCme
        ? "CME EM TRÂNSITO"
        : "ATIVIDADE CALMA";

    return { activityLevel, hasEarthCme, strongestClassLabel };
  }, [data]);

  return (
    <Container
      as="section"
      aria-labelledby="space-weather-heading"
      className="py-6 sm:py-8"
    >
      <div className="cosmos-glass grid grid-cols-1 gap-8 rounded-card p-5 sm:p-8 lg:grid-cols-12">
        {/* Coluna esquerda: explicação educativa de FLR, classes e CME */}
        <div className="flex flex-col gap-5 lg:col-span-4">
          <div>
            <p className="font-mono text-xs text-cosmos-text-muted">
              DONKI · NOAA SWPC
            </p>
            <h2
              id="space-weather-heading"
              className="mt-2 text-2xl leading-[1.15] font-semibold tracking-[-0.025em] text-cosmos-text sm:text-3xl"
            >
              Clima espacial
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cosmos-text-muted">
              Atividade solar registrada pela NASA nos últimos 30 dias (horários
              originais em UTC).
            </p>
          </div>

          <LiveSunCanvas
            activityLevel={sunTelemetry.activityLevel}
            hasEarthDirectedCme={sunTelemetry.hasEarthCme}
            strongestClassLabel={sunTelemetry.strongestClassLabel}
          />

          <div className="border-t border-cosmos-border pt-4">
            <p className="font-mono text-[11px] text-cosmos-text-subtle">
              ERUPÇÃO SOLAR (FLR)
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-cosmos-text-muted">
              Liberação súbita de energia e radiação na superfície do Sol.
              Eventos intensos podem afetar comunicações de rádio de alta
              frequência e sinais de GPS.
            </p>
            <p className="mt-2 font-mono text-[11px] leading-relaxed text-cosmos-text-subtle">
              Escala: A e B (fundo) · C (fraca) · M (moderada) · X (intensa).
              Cada letra equivale a 10× mais energia que a anterior.
            </p>
          </div>

          <div className="border-t border-cosmos-border pt-4">
            <p className="font-mono text-[11px] text-cosmos-text-subtle">
              EJEÇÃO DE MASSA CORONAL (CME)
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-cosmos-text-muted">
              Grande nuvem de plasma e campo magnético ejetada pelo Sol. Quando
              atinge a Terra, pode gerar tempestades geomagnéticas, afetar
              satélites e intensificar auroras polares.
            </p>
            <p className="mt-2 font-mono text-[11px] leading-relaxed text-cosmos-text-subtle">
              Critério de trajetória: lido das simulações WSA-ENLIL no campo{" "}
              <code>cmeAnalyses → enlilList</code> do DONKI (
              <code>isEarthGB</code> ou impacto em <code>Earth</code>). Quando
              não há simulação publicada, exibimos &ldquo;Sem análise de
              trajetória&rdquo;.
            </p>
          </div>

          <p className="font-mono text-[11px] text-cosmos-text-subtle">
            Atualizado em {formatSaoPauloClock(updatedAt)} (BRT)
          </p>
        </div>

        {/* Coluna direita: resumo, aviso de estado vazio e tabela cronológica */}
        <div className="flex flex-col gap-6 lg:col-span-8">
          {isLoading ? (
            <div className="flex flex-col gap-4" aria-busy="true">
              <Skeleton
                variant="block"
                className="h-24 w-full"
                label="Atualizando clima espacial..."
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
                FALHA AO CARREGAR DONKI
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
          ) : data ? (
            <>
              {/* Avisos parciais, se apenas um endpoint DONKI falhou */}
              {data.warnings.length > 0 && (
                <div className="border-l-2 border-cosmos-accent py-1 pl-4 text-xs text-cosmos-text-muted">
                  {data.warnings.map((warning) => (
                    <p key={warning}>{warning}</p>
                  ))}
                </div>
              )}

              {/* Faixa de resumo */}
              <div className="grid grid-cols-2 divide-y divide-cosmos-border border-y border-cosmos-border sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                <div className="py-3.5 pr-4">
                  <p className="font-mono text-[11px] text-cosmos-text-subtle">
                    {usingNoaaFlrFallback
                      ? "ERUPÇÕES (7 DIAS)"
                      : "ERUPÇÕES (FLR)"}
                  </p>
                  <p className="mt-1 font-mono text-xl font-medium text-cosmos-text">
                    {flrUnavailable
                      ? "—"
                      : formatNumberPtBr(data.summary.totalFlares)}
                  </p>
                  {usingNoaaFlrFallback && (
                    <p className="mt-1 font-mono text-[10px] text-cosmos-text-subtle">
                      Fonte: NOAA SWPC —{" "}
                      {data.flareWindowLabel ?? "últimos 7 dias"}
                    </p>
                  )}
                </div>
                <div className="py-3.5 sm:px-4">
                  <p className="font-mono text-[11px] text-cosmos-text-subtle">
                    EJEÇÕES (CME)
                  </p>
                  <p className="mt-1 font-mono text-xl font-medium text-cosmos-text">
                    <RollingNumber value={data.summary.totalCmes} />
                  </p>
                </div>
                <div className="py-3.5 pr-4 sm:px-4">
                  <p className="font-mono text-[11px] text-cosmos-text-subtle">
                    CLASSE MÁXIMA
                  </p>
                  <p className="mt-1 font-mono text-xl font-medium text-cosmos-text">
                    {data.summary.strongestFlareClass ?? "—"}
                  </p>
                </div>
                <div className="py-3.5 sm:pl-4">
                  <p className="font-mono text-[11px] text-cosmos-text-subtle">
                    CME PARA TERRA
                  </p>
                  <p
                    className={cn(
                      "mt-1 font-mono text-xl font-medium",
                      data.summary.earthDirectedCmes > 0
                        ? "text-cosmos-accent"
                        : "text-cosmos-text"
                    )}
                  >
                    <RollingNumber value={data.summary.earthDirectedCmes} />
                  </p>
                </div>
              </div>

              {/* Estado vazio informativo apenas quando FLR respondeu com sucesso e veio vazio */}
              {data.flares.length === 0 && !flrUnavailable && (
                <p className="border-l-2 border-cosmos-border-strong py-1 pl-4 text-sm text-cosmos-text-muted">
                  Nenhuma erupção solar registrada pela NASA nos últimos 30
                  dias.
                </p>
              )}

              {/* Filtro por tipo de evento */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-mono text-[11px] text-cosmos-text-subtle">
                  {usingNoaaFlrFallback
                    ? `CME (NASA): ${data.startDate} até ${data.endDate} · FLR: Fonte NOAA SWPC — ${data.flareWindowLabel ?? "últimos 7 dias"} (UTC)`
                    : `${data.startDate} até ${data.endDate} (UTC)`}
                </p>
                <div
                  role="group"
                  aria-label="Filtrar eventos de clima espacial"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {(
                    [
                      { key: "all", label: "Todos" },
                      {
                        key: "flr",
                        label: flrUnavailable
                          ? "Erupções (indisponível)"
                          : `Erupções (${data.summary.totalFlares})`,
                      },
                      {
                        key: "cme",
                        label: `CMEs (${data.summary.totalCmes})`,
                      },
                    ] as const
                  ).map((option) => {
                    const active = filter === option.key;
                    return (
                      <button
                        key={option.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setFilter(option.key);
                          setShowAll(false);
                        }}
                        className={cn(
                          "rounded-control border px-2.5 py-1 font-mono text-[11px] transition-colors",
                          active
                            ? "border-cosmos-accent bg-cosmos-accent/12 text-cosmos-text"
                            : "border-cosmos-border bg-cosmos-surface text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
                        )}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {visibleEvents.length === 0 ? (
                <p className="py-6 text-sm text-cosmos-text-subtle">
                  {filter === "flr"
                    ? flrUnavailable
                      ? "Dados de erupções solares indisponíveis no momento."
                      : "Nenhuma erupção solar registrada nos últimos 30 dias."
                    : "Nenhum evento solar encontrado para este filtro."}
                </p>
              ) : (
                <>
                  {/* Tabela editorial em desktop (md+) */}
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full border-collapse text-left text-sm">
                      <caption className="sr-only">
                        Eventos cronológicos de clima espacial (erupções solares
                        e ejeções de massa coronal) dos últimos 30 dias em
                        horário UTC.
                      </caption>
                      <thead>
                        <tr className="border-b border-cosmos-border font-mono text-[11px] text-cosmos-text-subtle">
                          <th scope="col" className="py-2.5 pr-4 font-normal">
                            EVENTO
                          </th>
                          <th scope="col" className="py-2.5 pr-4 font-normal">
                            DATA / HORA (UTC)
                          </th>
                          <th
                            scope="col"
                            className="py-2.5 pr-4 text-right font-normal"
                          >
                            CLASSE / VELOCIDADE
                          </th>
                          <th
                            scope="col"
                            className="py-2.5 text-right font-normal"
                          >
                            TRAJETÓRIA / IMPACTO
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-cosmos-border/75">
                        {visibleEvents.map((event) => (
                          <tr
                            key={event.id}
                            className="transition-colors hover:bg-cosmos-surface/70"
                          >
                            <td className="py-3 pr-4">
                              {event.link ? (
                                <a
                                  href={event.link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-medium text-cosmos-text underline decoration-cosmos-border-strong underline-offset-2 hover:text-cosmos-accent"
                                >
                                  {event.kindLabel}
                                </a>
                              ) : (
                                <span className="font-medium text-cosmos-text">
                                  {event.kindLabel}
                                </span>
                              )}
                            </td>
                            <td className="py-3 pr-4 font-mono text-xs whitespace-nowrap text-cosmos-text-muted">
                              {formatUtcDateTime(event.timestampUtc)}
                            </td>
                            <td className="py-3 pr-4 text-right font-mono text-xs whitespace-nowrap text-cosmos-text">
                              {event.metric}
                            </td>
                            <td className="py-3 text-right whitespace-nowrap">
                              {event.isEarthDirected ? (
                                <Badge variant="accent">
                                  {event.earthNote}
                                </Badge>
                              ) : (
                                <span className="font-mono text-[11px] text-cosmos-text-subtle">
                                  {event.earthNote}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Lista empilhada em mobile (360px+) */}
                  <ul className="divide-y divide-cosmos-border md:hidden">
                    {visibleEvents.map((event) => (
                      <li key={`${event.id}-m`} className="py-3.5">
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-sm font-medium text-cosmos-text">
                            {event.kindLabel}
                          </span>
                          <span className="font-mono text-xs text-cosmos-text">
                            {event.metric}
                          </span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-cosmos-text-muted">
                            {formatUtcDateTime(event.timestampUtc)}
                          </span>
                          {event.isEarthDirected ? (
                            <Badge variant="accent">{event.earthNote}</Badge>
                          ) : (
                            <span className="font-mono text-[11px] text-cosmos-text-subtle">
                              {event.earthNote}
                            </span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>

                  {events.length > INITIAL_VISIBLE_EVENTS && (
                    <div className="flex items-center justify-between border-t border-cosmos-border pt-4">
                      <span className="font-mono text-[11px] text-cosmos-text-subtle">
                        Exibindo {visibleEvents.length} de {events.length}{" "}
                        eventos
                      </span>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setShowAll((prev) => !prev)}
                      >
                        {showAll
                          ? "Mostrar menos"
                          : `Mostrar todos (${events.length})`}
                      </Button>
                    </div>
                  )}
                </>
              )}
            </>
          ) : null}
        </div>
      </div>
    </Container>
  );
}

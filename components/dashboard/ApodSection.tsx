"use client";

import { useState } from "react";
import { FocusRevealImage } from "@/components/signature/MicroInteractions";
import { Button, Container, Skeleton } from "@/components/ui";
import { buildApodSimpleSummary } from "@/lib/dashboard/apod-summary";
import { formatIsoDatePtBr, formatSaoPauloClock } from "@/lib/dashboard/format";
import type { ApiResponse, ApodData } from "@/types/nasa";

const APOD_MIN_DATE = "1995-06-16";

export interface ApodSectionProps {
  initialData: ApodData | null;
  initialError: string | null;
  initialUpdatedAt: string;
  todayIso: string;
}

export function ApodSection({
  initialData,
  initialError,
  initialUpdatedAt,
  todayIso,
}: ApodSectionProps) {
  const [data, setData] = useState<ApodData | null>(initialData);
  const [error, setError] = useState<string | null>(initialError);
  const [updatedAt, setUpdatedAt] = useState<string>(initialUpdatedAt);
  const [selectedDate, setSelectedDate] = useState<string>(
    initialData?.date ?? todayIso
  );
  const [isLoading, setIsLoading] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  async function loadApod(date?: string) {
    setIsLoading(true);
    setError(null);

    try {
      const query = date ? `?date=${encodeURIComponent(date)}` : "";
      const response = await fetch(`/api/apod${query}`, {
        signal: AbortSignal.timeout(12_000),
      });
      const payload = (await response.json()) as ApiResponse<ApodData>;

      if (!payload.ok) {
        setError(
          payload.error.hint
            ? `${payload.error.message} ${payload.error.hint}`
            : payload.error.message
        );
        return;
      }

      setData(payload.data);
      setSelectedDate(payload.data.date);
      setUpdatedAt(payload.meta.fetchedAt);
      setShowSummary(false);
    } catch {
      setError(
        "Não foi possível consultar a Imagem Astronômica do Dia no momento. Verifique sua conexão e tente novamente."
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleDateChange(nextDate: string) {
    setSelectedDate(nextDate);
    if (nextDate && nextDate >= APOD_MIN_DATE && nextDate <= todayIso) {
      void loadApod(nextDate);
    }
  }

  const summary = data ? buildApodSimpleSummary(data) : null;

  return (
    <Container
      as="section"
      aria-labelledby="apod-heading"
      className="py-6 sm:py-8"
    >
      {/* Destaque principal de revista científica (fiel ao painel 6 da referência) */}
      <div className="cosmos-glass overflow-hidden rounded-card p-5 sm:p-8">
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-cosmos-border pb-5 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs text-cosmos-text-muted">
              APOD · NASA · Atualizado em {formatSaoPauloClock(updatedAt)} (BRT)
            </p>
            <h2
              id="apod-heading"
              className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.025em] text-cosmos-text sm:text-3xl"
            >
              Imagem astronômica do dia
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="apod-date-input"
              className="font-mono text-[11px] text-cosmos-text-subtle"
            >
              Data:
            </label>
            <input
              id="apod-date-input"
              type="date"
              min={APOD_MIN_DATE}
              max={todayIso}
              value={selectedDate}
              onChange={(event) => handleDateChange(event.target.value)}
              disabled={isLoading}
              className="h-9 rounded-control border border-cosmos-border bg-cosmos-bg px-3.5 font-mono text-xs text-cosmos-text focus:border-cosmos-accent disabled:opacity-50"
            />
            {selectedDate !== todayIso && (
              <Button
                variant="secondary"
                size="sm"
                disabled={isLoading}
                onClick={() => {
                  setSelectedDate(todayIso);
                  void loadApod();
                }}
              >
                Mais recente
              </Button>
            )}
          </div>
        </div>

        <div>
          {isLoading ? (
            <div
              className="grid grid-cols-1 gap-6 lg:grid-cols-12"
              aria-busy="true"
            >
              <Skeleton
                variant="block"
                className="aspect-[16/10] h-auto w-full rounded-card lg:col-span-7"
                label="Carregando Imagem Astronômica do Dia..."
              />
              <div className="flex flex-col gap-3 lg:col-span-5">
                <Skeleton className="h-7 w-3/4" />
                <Skeleton className="w-full" />
                <Skeleton className="w-5/6" />
              </div>
            </div>
          ) : error ? (
            <div
              role="alert"
              className="rounded-control border border-cosmos-danger/35 bg-cosmos-danger/10 p-5"
            >
              <p className="font-mono text-xs text-cosmos-danger">
                SERVIÇO APOD INDISPONÍVEL
              </p>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-cosmos-text-muted">
                {error}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    void loadApod(
                      selectedDate !== todayIso ? selectedDate : undefined
                    )
                  }
                >
                  Tentar novamente
                </Button>
                <span className="font-mono text-[11px] text-cosmos-text-subtle">
                  Você também pode consultar outra data acima.
                </span>
              </div>
            </div>
          ) : data ? (
            <article className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              {/* Fotografia astronômica em destaque (7 colunas) */}
              <figure className="flex flex-col gap-3 lg:col-span-7">
                {data.staleNotice && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-cosmos-accent/35 bg-cosmos-accent/10 px-4 py-2.5">
                    <p className="text-xs leading-relaxed text-cosmos-text-muted">
                      {data.staleNotice}
                    </p>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => void loadApod()}
                    >
                      Tentar novamente
                    </Button>
                  </div>
                )}

                <div className="overflow-hidden rounded-card border border-cosmos-border bg-cosmos-bg">
                  {data.mediaType === "video" ? (
                    data.embedUrl ? (
                      <div className="aspect-video w-full">
                        <iframe
                          src={data.embedUrl}
                          title={data.title}
                          className="h-full w-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    ) : data.thumbnailUrl ? (
                      <a
                        href={data.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={data.thumbnailUrl}
                          alt={`Miniatura do vídeo astronômico: ${data.title}`}
                          className="aspect-video w-full object-cover"
                        />
                      </a>
                    ) : (
                      <div className="flex aspect-video items-center justify-center p-6 text-center">
                        <a
                          href={data.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-xs text-cosmos-accent underline underline-offset-4"
                        >
                          Abrir vídeo externo da NASA ({data.title})
                        </a>
                      </div>
                    )
                  ) : (
                    <FocusRevealImage>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={data.url}
                        alt={`Imagem astronômica da NASA de ${formatIsoDatePtBr(data.date)}: ${data.title}`}
                        className="max-h-[30rem] w-full bg-cosmos-bg object-cover"
                        decoding="async"
                      />
                    </FocusRevealImage>
                  )}
                </div>

                <figcaption className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-[11px] text-cosmos-text-subtle">
                  <span>
                    {data.copyright
                      ? `Crédito: ${data.copyright}`
                      : "Crédito: NASA / domínio público"}
                  </span>
                  <div className="flex items-center gap-4">
                    {data.sourceKind === "nasa-image-library" &&
                      data.sourceUrl && (
                        <a
                          href={data.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cosmos-accent underline decoration-cosmos-border underline-offset-2 hover:text-cosmos-accent"
                        >
                          Página na NASA ↗
                        </a>
                      )}
                    {data.hdUrl && data.mediaType === "image" && (
                      <a
                        href={data.hdUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cosmos-accent underline decoration-cosmos-border underline-offset-2 hover:text-cosmos-accent"
                      >
                        Alta resolução ↗
                      </a>
                    )}
                  </div>
                </figcaption>
              </figure>

              {/* Coluna editorial direita (5 colunas) */}
              <div className="flex flex-col gap-5 lg:col-span-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-tag border border-cosmos-border bg-cosmos-elevated px-2.5 py-0.5 font-mono text-[11px] text-cosmos-text-muted">
                    {formatIsoDatePtBr(data.date)}
                  </span>
                  {data.sourceKind === "nasa-image-library" &&
                    data.sourceLabel && (
                      <span className="font-mono text-[11px] text-cosmos-accent">
                        {data.sourceLabel}
                      </span>
                    )}
                </div>

                <h3 className="font-display text-2xl leading-[1.15] font-semibold tracking-[-0.025em] text-cosmos-text sm:text-3xl">
                  {data.title}
                </h3>

                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    aria-expanded={showSummary}
                    aria-controls="apod-simple-summary"
                    onClick={() => setShowSummary((prev) => !prev)}
                  >
                    {showSummary
                      ? "Ocultar resumo didático"
                      : "Resumo didático (PT-BR)"}
                  </Button>
                </div>

                {showSummary && summary && (
                  <div
                    id="apod-simple-summary"
                    className="rounded-control border border-cosmos-accent bg-cosmos-elevated p-4"
                  >
                    <p className="font-mono text-[10px] text-cosmos-text-muted">
                      Resumo didático
                    </p>
                    <div className="mt-2 flex flex-col gap-2 text-sm leading-relaxed text-cosmos-text">
                      {summary.sentences.map((sentence) => (
                        <p key={sentence}>{sentence}</p>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-cosmos-text-subtle">
                    {summary?.isEnglishOriginal
                      ? "Descrição original da NASA (inglês)"
                      : "Descrição científica"}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-cosmos-text-muted">
                    {data.explanation}
                  </p>
                </div>
              </div>
            </article>
          ) : null}
        </div>
      </div>
    </Container>
  );
}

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
      className="border-t border-cosmos-border py-12 sm:py-16"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Coluna esquerda: contexto e seletor de data */}
        <div className="flex flex-col gap-5 lg:col-span-4">
          <div>
            <p className="font-mono text-xs text-cosmos-text-subtle">
              APOD · NASA
            </p>
            <h2
              id="apod-heading"
              className="mt-2 text-2xl leading-[1.15] font-semibold tracking-[-0.025em] text-cosmos-text sm:text-3xl"
            >
              Imagem astronômica do dia
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cosmos-text-muted">
              Fotografia ou vídeo selecionado diariamente por astrônomos da NASA
              desde junho de 1995.
            </p>
          </div>

          <div className="flex flex-col gap-2 border-t border-cosmos-border pt-4">
            <label
              htmlFor="apod-date-input"
              className="font-mono text-[11px] text-cosmos-text-subtle"
            >
              CONSULTAR OUTRA DATA (DESDE 16/06/1995)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                id="apod-date-input"
                type="date"
                min={APOD_MIN_DATE}
                max={todayIso}
                value={selectedDate}
                onChange={(event) => handleDateChange(event.target.value)}
                disabled={isLoading}
                className="h-9 rounded-control border border-cosmos-border-strong bg-cosmos-surface px-3 font-mono text-xs text-cosmos-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent disabled:opacity-50"
              />
              {selectedDate !== todayIso && (
                <Button
                  variant="ghost"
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

          <p className="font-mono text-[11px] text-cosmos-text-subtle">
            Atualizado em {formatSaoPauloClock(updatedAt)} (BRT)
          </p>
        </div>

        {/* Coluna direita: mídia, resumo e explicação */}
        <div className="lg:col-span-8">
          {isLoading ? (
            <div className="flex flex-col gap-4" aria-busy="true">
              <Skeleton
                variant="block"
                className="aspect-[16/10] h-auto w-full"
                label="Carregando Imagem Astronômica do Dia..."
              />
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="w-full" />
              <Skeleton className="w-5/6" />
            </div>
          ) : error ? (
            <div
              role="alert"
              className="border-l-2 border-cosmos-danger py-2 pl-4"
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
                  Você também pode tentar selecionar outra data ao lado.
                </span>
              </div>
            </div>
          ) : data ? (
            <article className="flex flex-col gap-6">
              {/* Rótulo explícito quando exibindo fallback da NASA Image and Video Library */}
              {data.sourceKind === "nasa-image-library" && data.sourceLabel && (
                <p className="font-mono text-xs text-cosmos-accent">
                  {data.sourceLabel}
                </p>
              )}

              {/* Aviso de fallback (stale-if-error ou NASA Image Library) quando a NASA está instável */}
              {data.staleNotice && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-l-2 border-cosmos-accent py-1.5 pl-4">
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

              {/* Mídia em destaque */}
              <figure className="flex flex-col gap-2.5">
                <div className="overflow-hidden rounded-control border border-cosmos-border bg-cosmos-surface">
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
                        className="max-h-[34rem] w-full bg-cosmos-bg object-contain"
                        decoding="async"
                      />
                    </FocusRevealImage>
                  )}
                </div>

                <figcaption className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-[11px] text-cosmos-text-subtle">
                  <span>
                    {data.copyright
                      ? `Crédito / Copyright: ${data.copyright}`
                      : "Crédito: NASA / domínio público"}
                  </span>
                  <div className="flex items-center gap-4">
                    <span>{formatIsoDatePtBr(data.date)}</span>
                    {data.sourceKind === "nasa-image-library" &&
                      data.sourceUrl && (
                        <a
                          href={data.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cosmos-text-muted underline decoration-cosmos-border-strong underline-offset-2 transition-colors hover:text-cosmos-accent"
                        >
                          Página na NASA
                        </a>
                      )}
                    {data.hdUrl && data.mediaType === "image" && (
                      <a
                        href={data.hdUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cosmos-text-muted underline decoration-cosmos-border-strong underline-offset-2 transition-colors hover:text-cosmos-accent"
                      >
                        Alta resolução
                      </a>
                    )}
                  </div>
                </figcaption>
              </figure>

              {/* Título e toggle de resumo */}
              <div className="flex flex-col gap-4 border-t border-cosmos-border pt-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <h3 className="text-xl font-semibold tracking-[-0.02em] text-cosmos-text sm:text-2xl">
                    {data.title}
                  </h3>
                  <Button
                    variant="secondary"
                    size="sm"
                    aria-expanded={showSummary}
                    aria-controls="apod-simple-summary"
                    onClick={() => setShowSummary((prev) => !prev)}
                  >
                    {showSummary
                      ? "Ocultar explicação resumida"
                      : "Explicação resumida"}
                  </Button>
                </div>

                {showSummary && summary && (
                  <div
                    id="apod-simple-summary"
                    className="border-l-2 border-cosmos-accent py-1 pl-4"
                  >
                    <p className="font-mono text-[11px] text-cosmos-accent">
                      RESUMO DIDÁTICO (PT-BR)
                    </p>
                    <div className="mt-2 flex flex-col gap-2 text-sm leading-relaxed text-cosmos-text">
                      {summary.sentences.map((sentence) => (
                        <p key={sentence}>{sentence}</p>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <p className="font-mono text-[11px] text-cosmos-text-subtle">
                    {summary?.isEnglishOriginal
                      ? "TEXTO ORIGINAL DA NASA (EM INGLÊS)"
                      : "DESCRIÇÃO DA NASA"}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-cosmos-text-muted sm:text-base">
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

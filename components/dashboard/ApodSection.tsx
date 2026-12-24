"use client";

import { ArrowRight, Play } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { FocusRevealImage } from "@/components/signature/MicroInteractions";
import { Button, Container, Skeleton } from "@/components/ui";
import { cn } from "@/lib/cn";
import { buildApodSimpleSummary } from "@/lib/dashboard/apod-summary";
import { formatIsoDatePtBr, formatSaoPauloClock } from "@/lib/dashboard/format";
import { isOptimizedImageUrl } from "@/lib/dashboard/image-hosts";
import type { ApiResponse, ApodData } from "@/types/nasa";

const APOD_MIN_DATE = "1995-06-16";

const NASA_FEATURED_GALLERY: readonly {
  id: string;
  title: string;
  date: string;
  explanation: string;
  url: string;
  credit: string;
}[] = [
  {
    id: "carina-jwst",
    title: "Penhascos Cósmicos na Nebulosa de Carina",
    date: "2025-07-12",
    explanation:
      "O Telescópio Espacial James Webb revelou berçários estelares antes ocultos pela poeira cósmica na borda da região NGC 3324, a cerca de 7.600 anos-luz da Terra.",
    url: "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e002039/GSFC_20171208_Archive_e002039~medium.jpg",
    credit: "NASA / ESA / CSA / STScI",
  },
  {
    id: "spiral-galaxy",
    title: "Uma galáxia em espiral deslumbrante",
    date: "2025-11-02",
    explanation:
      "Braços espirais repletos de estrelas jovens azuis e faixas de poeira interestelar registrados em alta nitidez pelos observatórios espaciais da NASA.",
    url: "https://images-assets.nasa.gov/image/PIA15416/PIA15416~medium.jpg",
    credit: "NASA / JPL-Caltech",
  },
  {
    id: "pillars-eagle",
    title: "Região de formação estelar no infravermelho",
    date: "2025-09-18",
    explanation:
      "Núcleo luminoso e braços espirais repletos de regiões de formação de estrelas massivas observados no infravermelho pela NASA.",
    url: "https://images-assets.nasa.gov/image/PIA09579/PIA09579~medium.jpg",
    credit: "NASA / JPL-Caltech",
  },
  {
    id: "deep-field",
    title: "Campo profundo de galáxias distantes",
    date: "2025-08-04",
    explanation:
      "Milhares de galáxias em diferentes estágios da história cósmica reunidas em uma única exposição profunda.",
    url: "https://images-assets.nasa.gov/image/PIA19341/PIA19341~medium.jpg",
    credit: "NASA / JPL / Hubble",
  },
  {
    id: "trappist-system",
    title: "Sistema planetário TRAPPIST-1 em destaque",
    date: "2025-06-22",
    explanation:
      "Conceito artístico baseado nas medições de trânsito do Spitzer e Kepler mostrando os sete mundos rochosos ao redor da anã ultrafria TRAPPIST-1.",
    url: "https://images-assets.nasa.gov/image/PIA21422/PIA21422~medium.jpg",
    credit: "NASA / JPL-Caltech (Conceito artístico)",
  },
];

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
  const [expandedText, setExpandedText] = useState(false);
  const [selectedGalleryId, setSelectedGalleryId] = useState<string | null>(
    null
  );
  const [videoActivated, setVideoActivated] = useState(false);

  async function loadApod(date?: string) {
    setIsLoading(true);
    setError(null);
    setSelectedGalleryId(null);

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
      setExpandedText(false);
      setVideoActivated(false);
    } catch {
      setError(
        "Não foi possível consultar a Imagem Astronômica do Dia no momento."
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

  const galleryItem = selectedGalleryId
    ? NASA_FEATURED_GALLERY.find((g) => g.id === selectedGalleryId)
    : null;

  const summary = data ? buildApodSimpleSummary(data) : null;

  return (
    <Container
      as="section"
      aria-labelledby="apod-heading"
      className="py-4 sm:py-6"
    >
      <div className="space-y-6">
        {/* Card principal dividido (Imagem à esquerda + Matéria à direita — idêntico à Tela 6) */}
        <div className="cosmos-glass overflow-hidden rounded-panel p-5 sm:p-7">
          {isLoading ? (
            <div
              className="grid grid-cols-1 gap-7 lg:grid-cols-12"
              aria-busy="true"
            >
              <Skeleton
                variant="block"
                className="aspect-[16/10] h-auto w-full rounded-panel lg:col-span-7"
                label="Carregando imagem da NASA..."
              />
              <div className="flex flex-col justify-center gap-3 lg:col-span-5">
                <Skeleton className="h-6 w-36" />
                <Skeleton className="h-9 w-4/5" />
                <Skeleton className="w-full" />
                <Skeleton className="w-5/6" />
              </div>
            </div>
          ) : galleryItem ? (
            <article className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-center">
              <figure className="lg:col-span-7">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-panel border border-cosmos-border bg-cosmos-bg">
                  <Image
                    src={galleryItem.url}
                    alt={galleryItem.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    quality={75}
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-2.5 flex items-center justify-between font-mono text-[11px] text-cosmos-text-muted">
                  <span>Crédito: {galleryItem.credit}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedGalleryId(null)}
                    className="text-cosmos-accent hover:underline"
                  >
                    Voltar à imagem do dia
                  </button>
                </figcaption>
              </figure>

              <div className="flex flex-col items-start gap-4 lg:col-span-5">
                <span className="rounded-full border border-cosmos-border bg-cosmos-surface/90 px-3.5 py-1 font-mono text-xs text-cosmos-text-muted">
                  {formatIsoDatePtBr(galleryItem.date)}
                </span>
                <h2
                  id="apod-heading"
                  className="font-display text-2xl leading-tight font-bold text-cosmos-text sm:text-3xl"
                >
                  {galleryItem.title}
                </h2>
                <p className="text-sm leading-relaxed text-cosmos-text-muted">
                  {galleryItem.explanation}
                </p>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setSelectedGalleryId(null)}
                >
                  <span>Ver APOD de hoje</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </article>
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
              <div className="mt-4">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => void loadApod()}
                >
                  Tentar novamente
                </Button>
              </div>
            </div>
          ) : data ? (
            <article className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-center">
              <figure className="flex flex-col gap-2.5 lg:col-span-7">
                <div className="overflow-hidden rounded-panel border border-cosmos-border bg-cosmos-bg">
                  {data.mediaType === "video" && data.embedUrl ? (
                    videoActivated ? (
                      <div className="aspect-video w-full">
                        <iframe
                          src={data.embedUrl}
                          title={data.title}
                          className="h-full w-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setVideoActivated(true)}
                        aria-label={`Reproduzir vídeo da NASA: ${data.title}`}
                        className="group relative flex aspect-video w-full items-center justify-center overflow-hidden bg-cosmos-bg text-left"
                      >
                        {data.thumbnailUrl && (
                          <Image
                            src={data.thumbnailUrl}
                            alt={`Miniatura do vídeo ${data.title}`}
                            fill
                            priority
                            unoptimized={
                              !isOptimizedImageUrl(data.thumbnailUrl)
                            }
                            sizes="(max-width: 1024px) 100vw, 58vw"
                            quality={75}
                            className="object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-2 rounded-full border-2 border-cosmos-ink bg-cosmos-gold px-5 py-2.5 font-display text-sm font-black text-cosmos-ink shadow-ink-sm transition-transform group-hover:scale-105">
                          <Play className="h-4 w-4" aria-hidden="true" />
                          Reproduzir vídeo
                        </span>
                      </button>
                    )
                  ) : (
                    <FocusRevealImage>
                      <div className="relative aspect-[16/10] max-h-[27rem] w-full bg-cosmos-bg">
                        <Image
                          src={data.thumbnailUrl ?? data.url}
                          alt={`Imagem astronômica da NASA de ${formatIsoDatePtBr(data.date)}: ${data.title}`}
                          fill
                          priority
                          unoptimized={
                            !isOptimizedImageUrl(data.thumbnailUrl ?? data.url)
                          }
                          sizes="(max-width: 1024px) 100vw, 58vw"
                          quality={75}
                          className="object-cover"
                        />
                      </div>
                    </FocusRevealImage>
                  )}
                </div>

                <figcaption className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-cosmos-text-muted">
                  <span>
                    {data.copyright
                      ? `Crédito: ${data.copyright}`
                      : "Crédito: NASA / acervo oficial"}
                  </span>
                  <div className="flex items-center gap-3">
                    <span>Atualizado {formatSaoPauloClock(updatedAt)} BRT</span>
                    {data.hdUrl && data.mediaType === "image" && (
                      <a
                        href={data.hdUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cosmos-accent hover:underline"
                      >
                        HD ↗
                      </a>
                    )}
                  </div>
                </figcaption>
              </figure>

              <div className="flex flex-col items-start gap-4 lg:col-span-5">
                <div className="flex w-full flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-cosmos-border bg-cosmos-surface/90 px-3.5 py-1 font-mono text-xs text-cosmos-text-muted">
                    {formatIsoDatePtBr(data.date)}
                  </span>

                  <input
                    id="apod-date-input"
                    type="date"
                    aria-label="Consultar outra data do APOD"
                    min={APOD_MIN_DATE}
                    max={todayIso}
                    value={selectedDate}
                    onChange={(event) => handleDateChange(event.target.value)}
                    disabled={isLoading}
                    className="h-8 rounded-full border border-cosmos-border bg-cosmos-bg/85 px-3 font-mono text-[11px] text-cosmos-text focus:border-cosmos-accent"
                  />
                </div>

                <h2
                  id="apod-heading"
                  className="font-display text-2xl leading-[1.14] font-bold text-cosmos-text sm:text-3xl"
                >
                  {data.title}
                </h2>

                {data.staleNotice && (
                  <p className="rounded-control border border-cosmos-accent/30 bg-cosmos-cta/15 px-3 py-2 text-xs text-cosmos-text-muted">
                    {data.staleNotice}
                  </p>
                )}

                <p
                  className={cn(
                    "text-sm leading-relaxed text-cosmos-text-muted",
                    !expandedText && "line-clamp-4"
                  )}
                >
                  {expandedText
                    ? data.explanation
                    : (summary?.sentences.join(" ") ?? data.explanation)}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => setExpandedText((v) => !v)}
                  >
                    <span>{expandedText ? "Mostrar resumo" : "Ler mais"}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>

                  {data.sourceUrl && (
                    <a
                      href={data.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-cosmos-accent hover:underline"
                    >
                      Fonte NASA ↗
                    </a>
                  )}
                </div>
              </div>
            </article>
          ) : null}
        </div>

        {/* Faixa horizontal com 5 miniaturas espaciais (idêntica à base da Tela 6) */}
        <div
          aria-label="Galeria de destaques recentes da NASA"
          className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5"
        >
          {NASA_FEATURED_GALLERY.map((item) => {
            const active = selectedGalleryId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setSelectedGalleryId((prev) =>
                    prev === item.id ? null : item.id
                  )
                }
                className={cn(
                  "cosmos-glass group relative aspect-[16/10] overflow-hidden rounded-control text-left transition-all hover:-translate-y-0.5",
                  active
                    ? "ring-2 ring-cosmos-accent"
                    : "hover:border-cosmos-accent/50"
                )}
              >
                <Image
                  src={item.url}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                  loading="lazy"
                  quality={60}
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-cosmos-bg/90 via-cosmos-bg/20 to-transparent" />
                <span className="absolute inset-x-2.5 bottom-2 line-clamp-1 text-[11px] font-medium text-cosmos-text">
                  {item.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </Container>
  );
}

import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ApodSection } from "@/components/dashboard/ApodSection";
import { AsteroidsSection } from "@/components/dashboard/AsteroidsSection";
import {
  ApodSectionSkeleton,
  AsteroidsSectionSkeleton,
  SpaceWeatherSectionSkeleton,
} from "@/components/dashboard/DashboardSkeletons";
import { SpaceWeatherSection } from "@/components/dashboard/SpaceWeatherSection";
import { Container } from "@/components/ui";
import { addUtcDays, formatUtcDate, NasaApiError } from "@/lib/nasa/client";
import { getApod, getAsteroids, getSpaceWeather } from "@/lib/nasa/services";
import type { ApodData, AsteroidsData, SpaceWeatherData } from "@/types/nasa";

export const metadata: Metadata = {
  title: "Hoje no espaço",
  description:
    "Painel diário com imagem astronômica do dia (APOD), asteroides próximos nos próximos 7 dias (NeoWs) e clima espacial (DONKI) com dados oficiais da NASA.",
};

function getFriendlyError(error: unknown, fallback: string): string {
  if (error instanceof NasaApiError) {
    return error.hint
      ? `${error.userMessage} ${error.hint}`
      : error.userMessage;
  }
  return fallback;
}

async function ApodServerBlock() {
  await connection();
  const now = new Date();
  const todayIso = formatUtcDate(now);
  const fetchedAt = now.toISOString();

  let initialData: ApodData | null = null;
  let initialError: string | null = null;

  try {
    initialData = await getApod(todayIso);
  } catch (error) {
    initialError = getFriendlyError(
      error,
      "O serviço APOD da NASA está temporariamente instável. Tente novamente em instantes."
    );
  }

  return (
    <ApodSection
      initialData={initialData}
      initialError={initialError}
      initialUpdatedAt={fetchedAt}
      todayIso={todayIso}
    />
  );
}

async function AsteroidsServerBlock() {
  await connection();
  const now = new Date();
  const startDate = formatUtcDate(now);
  const endDate = addUtcDays(startDate, 6);
  const fetchedAt = now.toISOString();

  let initialData: AsteroidsData | null = null;
  let initialError: string | null = null;

  try {
    initialData = await getAsteroids(startDate, endDate);
  } catch (error) {
    initialError = getFriendlyError(
      error,
      "Não foi possível carregar os asteroides próximos da NASA no momento."
    );
  }

  return (
    <AsteroidsSection
      initialData={initialData}
      initialError={initialError}
      initialUpdatedAt={fetchedAt}
    />
  );
}

async function SpaceWeatherServerBlock() {
  await connection();
  const now = new Date();
  const endDate = formatUtcDate(now);
  const startDate = addUtcDays(endDate, -30);
  const fetchedAt = now.toISOString();

  let initialData: SpaceWeatherData | null = null;
  let initialError: string | null = null;

  try {
    initialData = await getSpaceWeather(startDate, endDate);
  } catch (error) {
    initialError = getFriendlyError(
      error,
      "Não foi possível carregar o boletim de clima espacial da NASA no momento."
    );
  }

  return (
    <SpaceWeatherSection
      initialData={initialData}
      initialError={initialError}
      initialUpdatedAt={fetchedAt}
    />
  );
}

export default function HojePage() {
  return (
    <div className="flex flex-1 flex-col pb-16">
      {/* Cabeçalho de revista científica digital (fiel ao painel 6 da referência) */}
      <Container as="section" className="pt-8 pb-8 sm:pt-12 sm:pb-10">
        <div className="flex flex-col justify-between gap-6 border-b border-cosmos-border pb-8 lg:flex-row lg:items-end">
          <div className="max-w-reading space-y-3">
            <p className="font-mono text-xs text-cosmos-text-muted">
              Boletim diário · NASA APOD · NeoWs · DONKI e NOAA
            </p>
            <h1 className="font-display text-3xl font-semibold text-cosmos-text sm:text-5xl">
              Hoje no espaço
            </h1>
            <p className="text-base leading-relaxed text-cosmos-text-muted">
              As últimas imagens astronômicas, aproximações de asteroides e
              atividade solar capturadas em tempo real pelas missões e
              observatórios espaciais.
            </p>
          </div>

          <nav
            aria-label="Seções do boletim diário"
            className="flex flex-wrap items-center gap-2 font-mono text-xs"
          >
            <a
              href="#apod-heading"
              className="rounded-control border border-cosmos-border bg-cosmos-surface px-3.5 py-2 text-cosmos-text-muted transition-colors hover:border-cosmos-border-strong hover:text-cosmos-accent"
            >
              Imagem do dia
            </a>
            <a
              href="#asteroids-heading"
              className="rounded-control border border-cosmos-border bg-cosmos-surface px-3.5 py-2 text-cosmos-text-muted transition-colors hover:border-cosmos-border-strong hover:text-cosmos-accent"
            >
              Asteroides próximos
            </a>
            <a
              href="#space-weather-heading"
              className="rounded-control border border-cosmos-border bg-cosmos-surface px-3.5 py-2 text-cosmos-text-muted transition-colors hover:border-cosmos-border-strong hover:text-cosmos-accent"
            >
              Clima espacial
            </a>
          </nav>
        </div>
      </Container>

      {/* Bloco 1 — Imagem do Dia */}
      <Suspense fallback={<ApodSectionSkeleton />}>
        <ApodServerBlock />
      </Suspense>

      {/* Bloco 2 — Asteroides Próximos */}
      <Suspense fallback={<AsteroidsSectionSkeleton />}>
        <AsteroidsServerBlock />
      </Suspense>

      {/* Bloco 3 — Clima Espacial */}
      <Suspense fallback={<SpaceWeatherSectionSkeleton />}>
        <SpaceWeatherSectionServerWrapper />
      </Suspense>
    </div>
  );
}

function SpaceWeatherSectionServerWrapper() {
  return <SpaceWeatherServerBlock />;
}

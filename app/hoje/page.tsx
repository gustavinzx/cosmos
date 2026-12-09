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
import { Container, SectionTitle } from "@/components/ui";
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
    <div className="flex flex-1 flex-col pb-12">
      {/* Cabeçalho editorial */}
      <Container as="section" className="py-10 sm:py-16">
        <SectionTitle
          as="h1"
          layout="split"
          meta="APOD · NeoWs · DONKI"
          title="Hoje no espaço"
          description="Boletim diário alimentado diretamente pelas APIs públicas da NASA: fotografia astronômica do dia, aproximações de asteroides nos próximos sete dias e atividade solar recente."
        />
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
        <SpaceWeatherServerBlock />
      </Suspense>
    </div>
  );
}

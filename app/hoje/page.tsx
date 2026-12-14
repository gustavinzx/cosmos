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
import { IssLiveSection } from "@/components/dashboard/IssLiveSection";
import { SpaceWeatherSection } from "@/components/dashboard/SpaceWeatherSection";
import { UpcomingLaunchesSection } from "@/components/dashboard/UpcomingLaunchesSection";
import { Container, Skeleton } from "@/components/ui";
import { addUtcDays, formatUtcDate, NasaApiError } from "@/lib/nasa/client";
import { getApod, getAsteroids, getSpaceWeather } from "@/lib/nasa/services";
import {
  getJplCloseApproaches,
  getLiveIssTelemetry,
  getUpcomingLaunches,
  type IssTelemetryData,
  type JplCloseApproachData,
  type UpcomingLaunchesData,
} from "@/lib/space/live-apis";
import type { ApodData, AsteroidsData, SpaceWeatherData } from "@/types/nasa";

export const metadata: Metadata = {
  title: "Hoje no Espaço — Imagens da NASA, Asteroides e Clima Espacial",
  description:
    "As últimas imagens astronômicas da NASA, aproximações de asteroides próximos (NeoWs) e atividade solar em tempo real (DONKI e NOAA).",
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

async function IssServerBlock() {
  await connection();
  let initialData: IssTelemetryData | null = null;
  let initialError: string | null = null;
  try {
    initialData = await getLiveIssTelemetry();
  } catch {
    initialError =
      "Não foi possível consultar a posição instantânea da ISS no momento.";
  }
  return (
    <IssLiveSection initialData={initialData} initialError={initialError} />
  );
}

async function LaunchesAndCadServerBlock() {
  await connection();
  let launches: UpcomingLaunchesData | null = null;
  let launchesError: string | null = null;
  let jplCad: JplCloseApproachData | null = null;

  const [launchesRes, cadRes] = await Promise.allSettled([
    getUpcomingLaunches(),
    getJplCloseApproaches(),
  ]);

  if (launchesRes.status === "fulfilled") {
    launches = launchesRes.value;
  } else {
    launchesError =
      "Agenda de lançamentos da Launch Library 2 temporariamente em manutenção ou limite público.";
  }

  if (cadRes.status === "fulfilled") {
    jplCad = cadRes.value;
  }

  return (
    <UpcomingLaunchesSection
      launches={launches}
      launchesError={launchesError}
      jplCad={jplCad}
    />
  );
}

export default function HojePage() {
  return (
    <div className="flex flex-1 flex-col pb-20">
      {/* Cabeçalho idêntico à Tela 6 da referência */}
      <Container as="section" className="pt-8 pb-4 sm:pt-10 sm:pb-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-[-0.025em] text-cosmos-text sm:text-5xl">
              Hoje no Espaço
            </h1>
            <p className="mt-1.5 text-sm text-cosmos-text-muted sm:text-base">
              As últimas notícias, registros astronômicos e imagens da NASA
            </p>
          </div>

          <nav
            aria-label="Seções de Hoje no Espaço"
            className="flex flex-wrap items-center gap-2 text-xs"
          >
            <a
              href="#apod-heading"
              className="rounded-full border border-cosmos-accent/45 bg-cosmos-cta/20 px-3.5 py-1.5 font-medium text-cosmos-text"
            >
              Destaque do dia
            </a>
            <a
              href="#iss-live-heading"
              className="rounded-full border border-cosmos-border bg-cosmos-surface/80 px-3.5 py-1.5 text-cosmos-text-muted transition-colors hover:border-cosmos-accent/50 hover:text-cosmos-text"
            >
              ISS ao vivo
            </a>
            <a
              href="#launches-heading"
              className="rounded-full border border-cosmos-border bg-cosmos-surface/80 px-3.5 py-1.5 text-cosmos-text-muted transition-colors hover:border-cosmos-accent/50 hover:text-cosmos-text"
            >
              Lançamentos
            </a>
            <a
              href="#asteroids-heading"
              className="rounded-full border border-cosmos-border bg-cosmos-surface/80 px-3.5 py-1.5 text-cosmos-text-muted transition-colors hover:border-cosmos-accent/50 hover:text-cosmos-text"
            >
              Asteroides NeoWs
            </a>
            <a
              href="#space-weather-heading"
              className="rounded-full border border-cosmos-border bg-cosmos-surface/80 px-3.5 py-1.5 text-cosmos-text-muted transition-colors hover:border-cosmos-accent/50 hover:text-cosmos-text"
            >
              Clima Solar
            </a>
          </nav>
        </div>
      </Container>

      <Suspense fallback={<ApodSectionSkeleton />}>
        <ApodServerBlock />
      </Suspense>

      <Suspense
        fallback={
          <Container className="py-8">
            <Skeleton className="h-[340px] w-full rounded-panel" />
          </Container>
        }
      >
        <IssServerBlock />
      </Suspense>

      <Suspense
        fallback={
          <Container className="py-8">
            <Skeleton className="h-[380px] w-full rounded-panel" />
          </Container>
        }
      >
        <LaunchesAndCadServerBlock />
      </Suspense>

      <Suspense fallback={<AsteroidsSectionSkeleton />}>
        <AsteroidsServerBlock />
      </Suspense>

      <Suspense fallback={<SpaceWeatherSectionSkeleton />}>
        <SpaceWeatherServerBlock />
      </Suspense>
    </div>
  );
}

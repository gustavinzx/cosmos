"use client";

import { useEffect, useMemo, useState } from "react";
import {
  computeSolarAlertLevel,
  type SolarAlertState,
} from "@/lib/nave/ship-graph";
import type {
  IssTelemetryData,
  UpcomingLaunchesData,
} from "@/lib/space/live-parsers";
import type {
  ApiResponse,
  ApodData,
  AsteroidsData,
  SpaceWeatherData,
} from "@/types/nasa";

export interface CosmosLiveTelemetry {
  apod: ApodData | null;
  asteroids: AsteroidsData | null;
  spaceWeather: SpaceWeatherData | null;
  iss: IssTelemetryData | null;
  launches: UpcomingLaunchesData | null;
  loadingLive: boolean;
  solarAlert: SolarAlertState;
}

/**
 * Carrega telemetria real NASA/NOAA/ISS/Launch Library 2 em paralelo com falha segura.
 */
export function useCosmosLiveTelemetry(): CosmosLiveTelemetry {
  const [apod, setApod] = useState<ApodData | null>(null);
  const [asteroids, setAsteroids] = useState<AsteroidsData | null>(null);
  const [spaceWeather, setSpaceWeather] = useState<SpaceWeatherData | null>(
    null
  );
  const [iss, setIss] = useState<IssTelemetryData | null>(null);
  const [launches, setLaunches] = useState<UpcomingLaunchesData | null>(null);
  const [loadingLive, setLoadingLive] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function loadLive() {
      setLoadingLive(true);
      const [apodRes, astRes, swRes, issRes, launchRes] =
        await Promise.allSettled([
          fetch("/api/apod").then(
            (r) => r.json() as Promise<ApiResponse<ApodData>>
          ),
          fetch("/api/asteroids").then(
            (r) => r.json() as Promise<ApiResponse<AsteroidsData>>
          ),
          fetch("/api/space-weather").then(
            (r) => r.json() as Promise<ApiResponse<SpaceWeatherData>>
          ),
          fetch("/api/iss").then(
            (r) => r.json() as Promise<ApiResponse<IssTelemetryData>>
          ),
          fetch("/api/launches").then(
            (r) => r.json() as Promise<ApiResponse<UpcomingLaunchesData>>
          ),
        ]);
      if (cancelled) return;
      if (apodRes.status === "fulfilled" && apodRes.value?.ok)
        setApod(apodRes.value.data);
      if (astRes.status === "fulfilled" && astRes.value?.ok)
        setAsteroids(astRes.value.data);
      if (swRes.status === "fulfilled" && swRes.value?.ok)
        setSpaceWeather(swRes.value.data);
      if (issRes.status === "fulfilled" && issRes.value?.ok)
        setIss(issRes.value.data);
      if (launchRes.status === "fulfilled" && launchRes.value?.ok)
        setLaunches(launchRes.value.data);
      setLoadingLive(false);
    }
    void loadLive();
    return () => {
      cancelled = true;
    };
  }, []);

  const solarAlert: SolarAlertState = useMemo(() => {
    const strongest = spaceWeather?.flares[0]?.classType ?? null;
    const earthCmes =
      spaceWeather?.cmes.filter((c) => c.isEarthDirected).length ?? 0;
    return computeSolarAlertLevel(strongest, earthCmes);
  }, [spaceWeather]);

  return {
    apod,
    asteroids,
    spaceWeather,
    iss,
    launches,
    loadingLive,
    solarAlert,
  };
}

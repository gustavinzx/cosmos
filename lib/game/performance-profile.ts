export type PerformanceTier = "low" | "medium" | "high";

export interface PerformanceProfile {
  tier: PerformanceTier;
  label: string;
  dpr: [number, number];
  antialias: boolean;
  starCount: number;
  planetSegments: number;
  asteroidCount: number;
  galaxyPoints: number;
  useEnvironment: boolean;
  useAtmoShaders: boolean;
  useExtraSurfaceModels: boolean;
  powerPreference: "default" | "high-performance";
}

export interface DeviceCapabilitySample {
  isMobileViewport: boolean;
  hardwareConcurrency?: number;
  deviceMemoryGb?: number;
  prefersReducedMotion?: boolean;
  forceLiteMode?: boolean;
}

export function computePerformanceProfile(
  sample: DeviceCapabilitySample
): PerformanceProfile {
  const cores = sample.hardwareConcurrency ?? 8;
  const mem = sample.deviceMemoryGb ?? 8;

  if (
    sample.forceLiteMode ||
    sample.prefersReducedMotion ||
    cores <= 4 ||
    mem <= 4
  ) {
    return {
      tier: "low",
      label: "Leve (Otimizado)",
      dpr: [0.75, 1],
      antialias: false,
      starCount: 700,
      planetSegments: 24,
      asteroidCount: 36,
      galaxyPoints: 260,
      useEnvironment: false,
      useAtmoShaders: false,
      useExtraSurfaceModels: false,
      powerPreference: "default",
    };
  }

  if (sample.isMobileViewport || cores <= 6 || mem <= 6) {
    return {
      tier: "medium",
      label: "Equilibrado (Mobile/Laptop)",
      dpr: [1, 1.25],
      antialias: true,
      starCount: 1300,
      planetSegments: 34,
      asteroidCount: 60,
      galaxyPoints: 480,
      useEnvironment: true,
      useAtmoShaders: true,
      useExtraSurfaceModels: true,
      powerPreference: "default",
    };
  }

  return {
    tier: "high",
    label: "Ultra Estúdio",
    dpr: [1, 1.5],
    antialias: true,
    starCount: 2200,
    planetSegments: 46,
    asteroidCount: 88,
    galaxyPoints: 760,
    useEnvironment: true,
    useAtmoShaders: true,
    useExtraSurfaceModels: true,
    powerPreference: "high-performance",
  };
}

export function detectBrowserPerformanceProfile(
  forceLiteMode: boolean,
  prefersReducedMotion: boolean
): PerformanceProfile {
  if (typeof window === "undefined") {
    return computePerformanceProfile({
      isMobileViewport: false,
      forceLiteMode,
      prefersReducedMotion,
    });
  }

  const nav = navigator as Navigator & { deviceMemory?: number };
  return computePerformanceProfile({
    isMobileViewport: window.innerWidth < 820,
    hardwareConcurrency: navigator.hardwareConcurrency,
    deviceMemoryGb: nav.deviceMemory,
    prefersReducedMotion,
    forceLiteMode,
  });
}

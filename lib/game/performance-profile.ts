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
      label: "Leve (Ultra Rápido)",
      dpr: [0.75, 0.85],
      antialias: false,
      starCount: 450,
      planetSegments: 22,
      asteroidCount: 28,
      galaxyPoints: 220,
      useEnvironment: false,
      useAtmoShaders: false,
      useExtraSurfaceModels: false,
      powerPreference: "default",
    };
  }

  if (sample.isMobileViewport || cores <= 6 || mem <= 6) {
    return {
      tier: "medium",
      label: "Equilibrado (60 FPS)",
      dpr: [1, 1],
      antialias: false,
      starCount: 750,
      planetSegments: 30,
      asteroidCount: 48,
      galaxyPoints: 380,
      useEnvironment: false,
      useAtmoShaders: true,
      useExtraSurfaceModels: true,
      powerPreference: "default",
    };
  }

  return {
    tier: "high",
    label: "Alto Desempenho",
    dpr: [1, 1],
    antialias: true,
    starCount: 1100,
    planetSegments: 36,
    asteroidCount: 64,
    galaxyPoints: 560,
    useEnvironment: false,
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

export type SolarRenderTier = "high" | "low" | "fallback";

export interface SolarDeviceProfile {
  webglSupported: boolean;
  tier: SolarRenderTier;
  dpr: [number, number];
  antialias: boolean;
  sphereSegments: number;
  enableClouds: boolean;
  starCount: number;
}

interface NavigatorWithExtras extends Navigator {
  deviceMemory?: number;
  connection?: {
    saveData?: boolean;
    effectiveType?: string;
  };
}

function checkWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

let cachedClientProfile: SolarDeviceProfile | null = null;

export function getClientSolarDeviceProfile(): SolarDeviceProfile {
  if (cachedClientProfile) return cachedClientProfile;
  cachedClientProfile = detectSolarDeviceProfile();
  return cachedClientProfile;
}

export function detectSolarDeviceProfile(): SolarDeviceProfile {
  if (typeof window === "undefined") {
    return {
      webglSupported: true,
      tier: "high",
      dpr: [1, 1.5],
      antialias: true,
      sphereSegments: 40,
      enableClouds: true,
      starCount: 1400,
    };
  }

  const webglSupported = checkWebGLSupport();
  if (!webglSupported) {
    return {
      webglSupported: false,
      tier: "fallback",
      dpr: [1, 1],
      antialias: false,
      sphereSegments: 24,
      enableClouds: false,
      starCount: 0,
    };
  }

  const nav = navigator as NavigatorWithExtras;
  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;
  const saveData = Boolean(nav.connection?.saveData);
  const slowNet =
    nav.connection?.effectiveType === "slow-2g" ||
    nav.connection?.effectiveType === "2g";

  // Em conexão muito lenta ou modo economia de dados, usar fallback estático leve
  if (saveData || slowNet) {
    return {
      webglSupported: true,
      tier: "fallback",
      dpr: [1, 1],
      antialias: false,
      sphereSegments: 24,
      enableClouds: false,
      starCount: 0,
    };
  }

  const isLowPower = cores <= 4 || memory <= 4 || window.innerWidth < 768;

  if (isLowPower) {
    return {
      webglSupported: true,
      tier: "low",
      dpr: [1, 1.2],
      antialias: false,
      sphereSegments: 24,
      enableClouds: false,
      starCount: 600,
    };
  }

  return {
    webglSupported: true,
    tier: "high",
    dpr: [1, 1.5],
    antialias: true,
    sphereSegments: 40,
    enableClouds: true,
    starCount: 1400,
  };
}

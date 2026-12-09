// ============================================================================
// Envelope padrão das respostas dos Route Handlers (/app/api/*)
// ============================================================================

export interface ApiSuccessResponse<T> {
  ok: true;
  data: T;
  meta: {
    source: string;
    fetchedAt: string;
    revalidateSeconds: number;
  };
}

export interface ApiErrorResponse {
  ok: false;
  error: {
    code:
      | "MISSING_API_KEY"
      | "INVALID_PARAMS"
      | "NASA_RATE_LIMIT"
      | "NASA_UPSTREAM_ERROR"
      | "NASA_TIMEOUT"
      | "INVALID_RESPONSE"
      | "INTERNAL_ERROR";
    message: string;
    hint?: string;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

// ============================================================================
// 1. APOD — Astronomy Picture of the Day (/api/apod)
// ============================================================================

export type ApodMediaType = "image" | "video" | "other";

export interface NasaApodRaw {
  date: string;
  title: string;
  explanation: string;
  media_type: string;
  url: string;
  hdurl?: string;
  thumbnail_url?: string;
  copyright?: string;
  service_version?: string;
}

export type ApodSourceKind = "apod" | "apod-stale" | "nasa-image-library";

export interface ApodData {
  date: string;
  title: string;
  explanation: string;
  mediaType: ApodMediaType;
  url: string;
  hdUrl: string | null;
  thumbnailUrl: string | null;
  embedUrl: string | null;
  copyright: string | null;
  serviceVersion: string | null;
  sourceKind?: ApodSourceKind;
  sourceLabel?: string | null;
  sourceUrl?: string | null;
  staleNotice?: string | null;
}

// ============================================================================
// 2. Asteroides próximos da Terra — NeoWs (/api/asteroids)
// ============================================================================

export interface NasaNeoCloseApproachRaw {
  close_approach_date: string;
  close_approach_date_full?: string;
  epoch_date_close_approach: number;
  relative_velocity: {
    kilometers_per_second: string;
    kilometers_per_hour: string;
    miles_per_hour: string;
  };
  miss_distance: {
    astronomical: string;
    lunar: string;
    kilometers: string;
    miles: string;
  };
  orbiting_body: string;
}

export interface NasaNeoItemRaw {
  id: string;
  neo_reference_id: string;
  name: string;
  nasa_jpl_url: string;
  absolute_magnitude_h: number;
  estimated_diameter: {
    meters: {
      estimated_diameter_min: number;
      estimated_diameter_max: number;
    };
    kilometers: {
      estimated_diameter_min: number;
      estimated_diameter_max: number;
    };
  };
  is_potentially_hazardous_asteroid: boolean;
  is_sentry_object: boolean;
  close_approach_data: NasaNeoCloseApproachRaw[];
}

export interface NasaNeoFeedRaw {
  element_count: number;
  near_earth_objects: Record<string, NasaNeoItemRaw[]>;
}

export interface AsteroidItem {
  id: string;
  name: string;
  jplUrl: string;
  approachDate: string;
  approachDateFull: string | null;
  estimatedDiameterMinMeters: number;
  estimatedDiameterMaxMeters: number;
  estimatedDiameterAvgMeters: number;
  relativeVelocityKmPerHour: number;
  relativeVelocityKmPerSec: number;
  missDistanceKm: number;
  missDistanceLunar: number;
  missDistanceAstronomical: number;
  isPotentiallyHazardous: boolean;
  absoluteMagnitudeH: number;
  orbitingBody: string;
}

export interface AsteroidsByDate {
  date: string;
  count: number;
  hazardousCount: number;
  closestDistanceKm: number | null;
  asteroids: AsteroidItem[];
}

export interface AsteroidsData {
  startDate: string;
  endDate: string;
  totalCount: number;
  hazardousCount: number;
  closestAsteroid: AsteroidItem | null;
  largestAsteroid: AsteroidItem | null;
  byDate: AsteroidsByDate[];
}

// ============================================================================
// 3. Clima Espacial — DONKI FLR & CME (/api/space-weather)
// ============================================================================

export type SolarFlareCategory = "X" | "M" | "C" | "B" | "A" | "Desconhecida";

export interface NasaDonkiFlareRaw {
  flrID: string;
  beginTime: string;
  peakTime?: string | null;
  endTime?: string | null;
  classType?: string | null;
  sourceLocation?: string | null;
  activeRegionNum?: number | null;
  note?: string | null;
  link?: string | null;
}

export interface NasaDonkiEnlilImpactRaw {
  isGlancingBlow?: boolean;
  location?: string;
  arrivalTime?: string;
}

export interface NasaDonkiEnlilRaw {
  isEarthGB?: boolean | null;
  estimatedShockArrivalTime?: string | null;
  impactList?: NasaDonkiEnlilImpactRaw[] | null;
}

export interface NasaDonkiCmeAnalysisRaw {
  isMostAccurate?: boolean;
  speed?: number | null;
  halfAngle?: number | null;
  type?: string | null;
  enlilList?: NasaDonkiEnlilRaw[] | null;
}

export interface NasaDonkiCmeRaw {
  activityID: string;
  startTime: string;
  sourceLocation?: string | null;
  activeRegionNum?: number | null;
  note?: string | null;
  link?: string | null;
  cmeAnalyses?: NasaDonkiCmeAnalysisRaw[] | null;
}

export interface SolarFlare {
  id: string;
  classType: string;
  category: SolarFlareCategory;
  beginTime: string;
  peakTime: string | null;
  endTime: string | null;
  sourceLocation: string | null;
  activeRegionNum: number | null;
  note: string | null;
  link: string | null;
}

export type CmeTrajectoryStatus =
  "earth-directed" | "no-impact-predicted" | "no-analysis";

export interface CoronalMassEjection {
  id: string;
  startTime: string;
  sourceLocation: string | null;
  activeRegionNum: number | null;
  speedKmPerSec: number | null;
  halfAngleDeg: number | null;
  type: string | null;
  isEarthDirected: boolean;
  trajectoryStatus: CmeTrajectoryStatus;
  estimatedEarthArrival: string | null;
  note: string | null;
  link: string | null;
}

export interface SpaceWeatherSummary {
  totalFlares: number;
  totalCmes: number;
  strongestFlareClass: string | null;
  earthDirectedCmes: number;
}

export type SolarFlareSource = "nasa-donki" | "noaa-swpc" | "unavailable";

export interface SpaceWeatherData {
  startDate: string;
  endDate: string;
  flares: SolarFlare[];
  cmes: CoronalMassEjection[];
  flrAvailable: boolean;
  flareSource: SolarFlareSource;
  flareWindowLabel: string | null;
  cmeAvailable: boolean;
  summary: SpaceWeatherSummary;
  warnings: string[];
}

// ============================================================================
// 4. Exoplanetas — NASA Exoplanet Archive TAP (/api/exoplanets)
// ============================================================================

export interface NasaExoplanetRaw {
  pl_name: string | null;
  hostname: string | null;
  pl_rade: number | null;
  pl_bmasse: number | null;
  pl_bmassprov: string | null;
  pl_eqt: number | null;
  pl_orbper: number | null;
  pl_orbsmax: number | null;
  sy_dist: number | null;
  sy_pnum: number | null;
  ra: number | null;
  dec: number | null;
  st_teff: number | null;
  st_rad: number | null;
  st_spectype: string | null;
  disc_year: number | null;
  discoverymethod: string | null;
}

export type ExoplanetTemperatureBand = "frio" | "temperado" | "quente";

export type ExoplanetSizeCategory =
  "terrestre" | "super-terra" | "netuniano" | "gigante-gasoso";

export type ExoplanetSortKey = "year" | "name" | "radius" | "temp" | "distance";

export interface Exoplanet {
  name: string;
  slug: string;
  hostStar: string;
  radiusEarth: number;
  massEarth: number | null;
  /** Proveniência da massa no NASA Exoplanet Archive (ex.: "Mass", "Msini", "M-R relationship"). */
  massProvenance: string | null;
  equilibriumTempK: number;
  equilibriumTempC: number;
  orbitalPeriodDays: number | null;
  /** Semieixo maior orbital em Unidades Astronômicas (pl_orbsmax). */
  semiMajorAxisAu: number | null;
  distanceParsecs: number | null;
  distanceLightYears: number | null;
  /** Coordenadas e propriedades do sistema estelar (base do futuro mapa estelar). */
  ra: number | null;
  dec: number | null;
  systemPlanetCount: number | null;
  starTempK: number | null;
  starRadiusSolar: number | null;
  starSpectralType: string | null;
  discoveryYear: number | null;
  discoveryMethod: string | null;
  temperatureBand: ExoplanetTemperatureBand;
  sizeCategory: ExoplanetSizeCategory;
}

export interface ExoplanetsData {
  totalCatalog: number;
  totalFiltered: number;
  page: number;
  pageSize: number;
  totalPages: number;
  exoplanets: Exoplanet[];
}

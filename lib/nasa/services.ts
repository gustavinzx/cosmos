import { cacheLife, cacheTag } from "next/cache";
import nasaTapFallbackJson from "@/lib/exoplanets/nasa-tap-fallback.json";
import {
  loadLastGoodApod,
  saveLastGoodApod,
} from "@/lib/nasa/apod-stale-cache";
import { fetchNasaJson, getNasaApiKey, NasaApiError } from "@/lib/nasa/client";
import type {
  ApodData,
  ApodMediaType,
  AsteroidItem,
  AsteroidsByDate,
  AsteroidsData,
  CmeTrajectoryStatus,
  CoronalMassEjection,
  Exoplanet,
  ExoplanetsData,
  ExoplanetSizeCategory,
  ExoplanetSortKey,
  ExoplanetTemperatureBand,
  NasaApodRaw,
  NasaDonkiCmeRaw,
  NasaDonkiFlareRaw,
  NasaExoplanetRaw,
  NasaNeoFeedRaw,
  NasaNeoItemRaw,
  SolarFlare,
  SolarFlareCategory,
  SpaceWeatherData,
} from "@/types/nasa";

// Tempos de revalidação definidos na Etapa 2 (em segundos)
export const REVALIDATE_SECONDS = {
  apod: 3600, // 1 hora
  asteroids: 1800, // 30 minutos
  spaceWeather: 1800, // 30 minutos
  exoplanets: 86400, // 24 horas
} as const;

const PARSEC_TO_LIGHT_YEARS = 3.26156;

// ============================================================================
// 1. APOD — Astronomy Picture of the Day
// ============================================================================

function parseVideoMetadata(url: string): {
  embedUrl: string | null;
  fallbackThumbnail: string | null;
} {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    // YouTube (youtube.com/embed/ID, youtube.com/watch?v=ID, youtu.be/ID)
    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      let videoId: string | null = null;
      if (parsed.pathname.startsWith("/embed/")) {
        videoId = parsed.pathname.split("/")[2] ?? null;
      } else if (parsed.pathname === "/watch") {
        videoId = parsed.searchParams.get("v");
      }

      if (videoId) {
        return {
          embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
          fallbackThumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
        };
      }
    }

    if (host === "youtu.be") {
      const videoId = parsed.pathname.replace(/^\//, "").split("/")[0] ?? null;
      if (videoId) {
        return {
          embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
          fallbackThumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
        };
      }
    }

    // Vimeo (vimeo.com/ID ou player.vimeo.com/video/ID)
    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const match = parsed.pathname.match(/\/(?:video\/)?(\d+)/);
      if (match?.[1]) {
        return {
          embedUrl: `https://player.vimeo.com/video/${match[1]}`,
          fallbackThumbnail: null,
        };
      }
    }
  } catch {
    return { embedUrl: null, fallbackThumbnail: null };
  }

  return { embedUrl: url, fallbackThumbnail: null };
}

function normalizeApod(raw: NasaApodRaw): ApodData {
  const mediaType: ApodMediaType =
    raw.media_type === "image" || raw.media_type === "video"
      ? raw.media_type
      : "other";

  const videoInfo =
    mediaType === "video"
      ? parseVideoMetadata(raw.url)
      : { embedUrl: null, fallbackThumbnail: null };

  return {
    date: raw.date,
    title: raw.title.trim(),
    explanation: raw.explanation.trim(),
    mediaType,
    url: raw.url,
    hdUrl: raw.hdurl?.trim() || null,
    thumbnailUrl: raw.thumbnail_url?.trim() || videoInfo.fallbackThumbnail,
    embedUrl: videoInfo.embedUrl,
    copyright: raw.copyright?.trim().replace(/\s+/g, " ") || null,
    serviceVersion: raw.service_version?.trim() || null,
    sourceKind: "apod",
    sourceLabel: null,
    sourceUrl: "https://apod.nasa.gov/",
  };
}

interface NasaImageLibraryItemRaw {
  data?: Array<{
    nasa_id?: string;
    title?: string;
    description?: string;
    date_created?: string;
    center?: string;
    secondary_creator?: string;
  }>;
  links?: Array<{
    href?: string;
    rel?: string;
  }>;
}

interface NasaImageLibrarySearchRaw {
  collection?: {
    items?: NasaImageLibraryItemRaw[];
  };
}

async function fetchNasaImageLibraryHighlight(
  cacheDayKey: string
): Promise<ApodData | null> {
  "use cache";
  cacheLife({
    stale: 600,
    revalidate: REVALIDATE_SECONDS.apod,
    expire: 86_400,
  });
  cacheTag("cosmos-apod-image-library-fallback-v1");
  void cacheDayKey;

  const raw = await fetchNasaJson<NasaImageLibrarySearchRaw>(
    "https://images-api.nasa.gov/search?q=nebula&center=JPL&media_type=image&year_start=2022&page_size=12",
    {
      serviceLabel: "NASA Image and Video Library",
      timeoutMs: 3_000,
      retries: 0,
    }
  );

  const items = raw?.collection?.items ?? [];
  const validItems = items
    .map((item) => {
      const meta = item.data?.[0];
      const preview = item.links?.find((link) => link.rel === "preview")?.href;
      if (!meta?.nasa_id || !meta.title || !preview) return null;
      return {
        nasaId: meta.nasa_id,
        title: meta.title.trim(),
        description:
          meta.description?.trim() ||
          "Imagem oficial do acervo público da NASA.",
        date: (meta.date_created ?? "").slice(0, 10) || "2025-07-02",
        credit:
          meta.secondary_creator?.trim() ||
          (meta.center ? `NASA/${meta.center}` : "NASA"),
        previewUrl: preview.replace(/^http:/, "https:"),
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
    .sort((a, b) => b.date.localeCompare(a.date));

  const picked = validItems[0];
  if (!picked) return null;

  // Resolve imagem em resolução média quando disponível (mantendo fallback para preview)
  let imageUrl = picked.previewUrl;
  let hdUrl: string | null = null;
  try {
    const assetRaw = await fetchNasaJson<{
      collection?: { items?: Array<{ href?: string }> };
    }>(
      `https://images-api.nasa.gov/asset/${encodeURIComponent(picked.nasaId)}`,
      {
        serviceLabel: "NASA Image and Video Library (Asset)",
        timeoutMs: 2_500,
        retries: 0,
      }
    );
    const hrefs = (assetRaw.collection?.items ?? [])
      .map((entry) => entry.href?.replace(/^http:/, "https:"))
      .filter((href): href is string => Boolean(href));
    const medium = hrefs.find((href) => href.endsWith("~medium.jpg"));
    const large = hrefs.find((href) => href.endsWith("~large.jpg"));
    const orig = hrefs.find((href) => href.endsWith("~orig.jpg"));
    if (medium) imageUrl = medium;
    else if (large) imageUrl = large;
    hdUrl = large ?? orig ?? null;
  } catch {
    // Mantém previewUrl já validada
  }

  return {
    date: picked.date,
    title: picked.title,
    explanation: picked.description,
    mediaType: "image",
    url: imageUrl,
    hdUrl,
    thumbnailUrl: picked.previewUrl,
    embedUrl: null,
    copyright: `${picked.credit} (NASA Image and Video Library)`,
    serviceVersion: null,
    sourceKind: "nasa-image-library",
    sourceLabel:
      "Imagem em destaque da NASA — fonte: NASA Image and Video Library",
    sourceUrl: `https://images.nasa.gov/details/${encodeURIComponent(picked.nasaId)}`,
    staleNotice:
      "O serviço APOD da NASA está indisponível no momento. Exibindo imagem recente do acervo oficial da NASA Image and Video Library.",
  };
}

async function fetchFreshApod(
  cacheDayKey: string,
  requestedDate?: string
): Promise<ApodData> {
  "use cache";
  cacheLife({
    stale: 600,
    revalidate: REVALIDATE_SECONDS.apod,
    expire: 86_400,
  });
  cacheTag("cosmos-apod-v2");

  // `cacheDayKey` garante invalidação automática da chave de cache quando vira o dia UTC
  void cacheDayKey;

  const apiKey = getNasaApiKey();
  const params = new URLSearchParams({
    api_key: apiKey,
    thumbs: "true",
  });

  if (requestedDate) {
    params.set("date", requestedDate);
  }

  const raw = await fetchNasaJson<NasaApodRaw>(
    `https://api.nasa.gov/planetary/apod?${params.toString()}`,
    {
      serviceLabel: "APOD (Imagem do Dia)",
      timeoutMs: 2_500,
      retries: 0,
    }
  );

  if (!raw || typeof raw.title !== "string" || typeof raw.url !== "string") {
    throw new NasaApiError({
      code: "INVALID_RESPONSE",
      status: 502,
      userMessage: "Os dados da Imagem do Dia (APOD) vieram incompletos.",
    });
  }

  return normalizeApod(raw);
}

// Circuit-breaker em memória: como "use cache" não armazena erros lançados,
// evita que cada acesso a /hoje espere o timeout da NASA quando o APOD cai.
let apodUpstreamFailedAtMs = 0;
const APOD_FAILURE_COOLDOWN_MS = 10 * 60_000;

async function resolveApodFallback(
  cacheDayKey: string
): Promise<ApodData | null> {
  const stale = await loadLastGoodApod();
  if (stale) {
    return {
      ...stale,
      sourceKind: "apod-stale",
      staleNotice: `Exibindo a última imagem do APOD em cache (${stale.date}) — o serviço APOD da NASA está instável no momento.`,
    };
  }

  try {
    const highlight = await fetchNasaImageLibraryHighlight(cacheDayKey);
    if (highlight) {
      return highlight;
    }
  } catch {
    // Se o fallback também falhar, propaga o erro original do APOD
  }

  return null;
}

/**
 * Busca a Imagem Astronômica do Dia com fallback em camadas:
 * 1. APOD oficial da NASA (fonte primária, com cooldown de 10 min em falhas);
 * 2. Último APOD válido em cache local (stale-if-error);
 * 3. NASA Image and Video Library (rotulado explicitamente), quando APOD está fora do ar.
 */
export async function getApod(
  cacheDayKey: string,
  requestedDate?: string
): Promise<ApodData> {
  if (
    !requestedDate &&
    apodUpstreamFailedAtMs > 0 &&
    Date.now() - apodUpstreamFailedAtMs < APOD_FAILURE_COOLDOWN_MS
  ) {
    const fallback = await resolveApodFallback(cacheDayKey);
    if (fallback) {
      return fallback;
    }
  }

  try {
    const fresh = await fetchFreshApod(cacheDayKey, requestedDate);
    if (!requestedDate) {
      apodUpstreamFailedAtMs = 0;
      await saveLastGoodApod(fresh);
    }
    return { ...fresh, sourceKind: "apod", staleNotice: null };
  } catch (error) {
    if (!requestedDate) {
      apodUpstreamFailedAtMs = Date.now();
      const fallback = await resolveApodFallback(cacheDayKey);
      if (fallback) {
        return fallback;
      }
    }
    throw error;
  }
}

// ============================================================================
// 2. Asteroides próximos da Terra — NeoWs
// ============================================================================

function toFiniteNumber(value: string | number | null | undefined): number {
  const num =
    typeof value === "number" ? value : Number.parseFloat(value ?? "");
  return Number.isFinite(num) ? num : 0;
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function normalizeAsteroid(
  raw: NasaNeoItemRaw,
  fallbackDate: string
): AsteroidItem {
  const approach = raw.close_approach_data?.[0];
  const minMeters = roundTo(
    toFiniteNumber(raw.estimated_diameter?.meters?.estimated_diameter_min),
    1
  );
  const maxMeters = roundTo(
    toFiniteNumber(raw.estimated_diameter?.meters?.estimated_diameter_max),
    1
  );
  const avgMeters = roundTo((minMeters + maxMeters) / 2, 1);

  return {
    id: raw.id,
    name: raw.name.trim().replace(/^\((.+)\)$/, "$1"),
    jplUrl: raw.nasa_jpl_url,
    approachDate: approach?.close_approach_date ?? fallbackDate,
    approachDateFull: approach?.close_approach_date_full ?? null,
    estimatedDiameterMinMeters: minMeters,
    estimatedDiameterMaxMeters: maxMeters,
    estimatedDiameterAvgMeters: avgMeters,
    relativeVelocityKmPerHour: roundTo(
      toFiniteNumber(approach?.relative_velocity?.kilometers_per_hour),
      1
    ),
    relativeVelocityKmPerSec: roundTo(
      toFiniteNumber(approach?.relative_velocity?.kilometers_per_second),
      2
    ),
    missDistanceKm: roundTo(
      toFiniteNumber(approach?.miss_distance?.kilometers),
      0
    ),
    missDistanceLunar: roundTo(
      toFiniteNumber(approach?.miss_distance?.lunar),
      2
    ),
    missDistanceAstronomical: roundTo(
      toFiniteNumber(approach?.miss_distance?.astronomical),
      5
    ),
    isPotentiallyHazardous: Boolean(raw.is_potentially_hazardous_asteroid),
    absoluteMagnitudeH: roundTo(toFiniteNumber(raw.absolute_magnitude_h), 2),
    orbitingBody: approach?.orbiting_body ?? "Earth",
  };
}

function extractAsteroidCanonicalKey(name: string): string {
  const trimmed = name.trim();
  const innerParen = trimmed.match(/\(([^)]+)\)/);
  const candidate = innerParen ? innerParen[1] : trimmed;
  return candidate.replace(/\s+/g, " ").trim().toUpperCase();
}

function isNumberedAsteroid(name: string): boolean {
  return /^\d+\s+\(/.test(name.trim());
}

function deduplicateAsteroidsForDate(items: AsteroidItem[]): AsteroidItem[] {
  const byId = new Set<string>();
  const byDesignation = new Map<string, AsteroidItem>();

  for (const item of items) {
    if (byId.has(item.id)) continue;
    byId.add(item.id);

    const canonical = extractAsteroidCanonicalKey(item.name);
    const existing = byDesignation.get(canonical);

    if (!existing) {
      byDesignation.set(canonical, item);
      continue;
    }

    // Quando o NeoWs devolve duas entradas para o mesmo objeto (ex.: "871399 (2017 RD15)"
    // e "2017 RD15"), prioriza a designação oficial numerada
    if (isNumberedAsteroid(item.name) && !isNumberedAsteroid(existing.name)) {
      byDesignation.set(canonical, item);
    }
  }

  return Array.from(byDesignation.values()).sort(
    (a, b) => a.missDistanceKm - b.missDistanceKm
  );
}

export async function getAsteroids(
  startDate: string,
  endDate: string
): Promise<AsteroidsData> {
  "use cache";
  cacheLife({
    stale: 300,
    revalidate: REVALIDATE_SECONDS.asteroids,
    expire: 43_200,
  });
  cacheTag("cosmos-asteroids-v3");

  const apiKey = getNasaApiKey();
  const params = new URLSearchParams({
    start_date: startDate,
    end_date: endDate,
    api_key: apiKey,
  });

  const raw = await fetchNasaJson<NasaNeoFeedRaw>(
    `https://api.nasa.gov/neo/rest/v1/feed?${params.toString()}`,
    {
      serviceLabel: "NeoWs (Asteroides Próximos)",
      timeoutMs: 25_000,
    }
  );

  if (!raw || typeof raw.near_earth_objects !== "object") {
    throw new NasaApiError({
      code: "INVALID_RESPONSE",
      status: 502,
      userMessage: "Os dados de asteroides da NASA vieram em formato inválido.",
    });
  }

  const sortedDates = Object.keys(raw.near_earth_objects).sort();
  const allAsteroids: AsteroidItem[] = [];

  const byDate: AsteroidsByDate[] = sortedDates.map((date) => {
    const normalized = (raw.near_earth_objects[date] ?? []).map((item) =>
      normalizeAsteroid(item, date)
    );
    const items = deduplicateAsteroidsForDate(normalized);

    allAsteroids.push(...items);

    const hazardousCount = items.filter((a) => a.isPotentiallyHazardous).length;
    const closestDistanceKm = items.length > 0 ? items[0].missDistanceKm : null;

    return {
      date,
      count: items.length,
      hazardousCount,
      closestDistanceKm,
      asteroids: items,
    };
  });

  let closestAsteroid: AsteroidItem | null = null;
  let largestAsteroid: AsteroidItem | null = null;

  for (const asteroid of allAsteroids) {
    if (
      !closestAsteroid ||
      (asteroid.missDistanceKm > 0 &&
        asteroid.missDistanceKm < closestAsteroid.missDistanceKm)
    ) {
      closestAsteroid = asteroid;
    }

    if (
      !largestAsteroid ||
      asteroid.estimatedDiameterMaxMeters >
        largestAsteroid.estimatedDiameterMaxMeters
    ) {
      largestAsteroid = asteroid;
    }
  }

  return {
    startDate,
    endDate,
    totalCount: allAsteroids.length,
    hazardousCount: allAsteroids.filter((a) => a.isPotentiallyHazardous).length,
    closestAsteroid,
    largestAsteroid,
    byDate,
  };
}

// ============================================================================
// 3. Clima Espacial — DONKI (FLR + CME)
// ============================================================================

const FLARE_CATEGORY_RANK: Record<SolarFlareCategory, number> = {
  X: 5,
  M: 4,
  C: 3,
  B: 2,
  A: 1,
  Desconhecida: 0,
};

function parseFlareCategory(classType: string): SolarFlareCategory {
  const letter = classType.trim().charAt(0).toUpperCase();
  if (
    letter === "X" ||
    letter === "M" ||
    letter === "C" ||
    letter === "B" ||
    letter === "A"
  ) {
    return letter;
  }
  return "Desconhecida";
}

function flareStrengthScore(classType: string): number {
  const category = parseFlareCategory(classType);
  const numeric = Number.parseFloat(classType.trim().slice(1)) || 0;
  return FLARE_CATEGORY_RANK[category] * 1000 + numeric;
}

function normalizeFlare(raw: NasaDonkiFlareRaw): SolarFlare {
  const classType = raw.classType?.trim() || "Desconhecida";
  return {
    id: raw.flrID,
    classType,
    category: parseFlareCategory(classType),
    beginTime: raw.beginTime,
    peakTime: raw.peakTime ?? null,
    endTime: raw.endTime ?? null,
    sourceLocation: raw.sourceLocation?.trim() || null,
    activeRegionNum: raw.activeRegionNum ?? null,
    note: raw.note?.trim() || null,
    link: raw.link?.trim() || null,
  };
}

/**
 * Classificação de trajetória de CME a partir das simulações WSA-ENLIL do DONKI:
 * - `earth-directed`: quando qualquer análise em `cmeAnalyses[].enlilList[]` marca
 *   `isEarthGB === true` (glancing blow) ou contém `"Earth"` em `impactList[].location`.
 * - `no-impact-predicted`: quando há ao menos uma simulação em `enlilList` sem
 *   previsão de impacto na Terra.
 * - `no-analysis`: quando o DONKI ainda não publicou simulação ENLIL para o evento.
 */
function normalizeCme(raw: NasaDonkiCmeRaw): CoronalMassEjection {
  const analyses = raw.cmeAnalyses ?? [];
  const primaryAnalysis =
    analyses.find((a) => a.isMostAccurate) ?? analyses[0] ?? null;

  let isEarthDirected = false;
  let hasEnlilSimulation = false;
  let estimatedEarthArrival: string | null = null;

  for (const analysis of analyses) {
    const enlilEntries = analysis.enlilList ?? [];
    if (enlilEntries.length > 0) {
      hasEnlilSimulation = true;
    }

    for (const enlil of enlilEntries) {
      const earthImpact = enlil.impactList?.find((impact) =>
        impact.location?.toLowerCase().includes("earth")
      );

      if (enlil.isEarthGB || earthImpact) {
        isEarthDirected = true;
        estimatedEarthArrival =
          estimatedEarthArrival ??
          earthImpact?.arrivalTime ??
          enlil.estimatedShockArrivalTime ??
          null;
      }
    }
  }

  const trajectoryStatus: CmeTrajectoryStatus = isEarthDirected
    ? "earth-directed"
    : hasEnlilSimulation
      ? "no-impact-predicted"
      : "no-analysis";

  return {
    id: raw.activityID,
    startTime: raw.startTime,
    sourceLocation: raw.sourceLocation?.trim() || null,
    activeRegionNum: raw.activeRegionNum ?? null,
    speedKmPerSec:
      typeof primaryAnalysis?.speed === "number"
        ? roundTo(primaryAnalysis.speed, 1)
        : null,
    halfAngleDeg:
      typeof primaryAnalysis?.halfAngle === "number"
        ? roundTo(primaryAnalysis.halfAngle, 1)
        : null,
    type: primaryAnalysis?.type?.trim() || null,
    isEarthDirected,
    trajectoryStatus,
    estimatedEarthArrival,
    note: raw.note?.trim() || null,
    link: raw.link?.trim() || null,
  };
}

interface NoaaSwpcXrayFlareRaw {
  time_tag?: string;
  begin_time?: string | null;
  max_time?: string | null;
  end_time?: string | null;
  begin_class?: string | null;
  max_class?: string | null;
  current_class?: string | null;
  satellite?: number | null;
}

function normalizeNoaaFlare(
  raw: NoaaSwpcXrayFlareRaw,
  index: number
): SolarFlare | null {
  const beginTime = raw.begin_time?.trim() || raw.time_tag?.trim();
  const classType =
    raw.max_class?.trim() ||
    raw.current_class?.trim() ||
    raw.begin_class?.trim();

  if (!beginTime || !classType) return null;

  const satelliteLabel = raw.satellite ? `GOES-${raw.satellite}` : "GOES";
  return {
    id: `noaa-${satelliteLabel}-${beginTime}-${index}`,
    classType,
    category: parseFlareCategory(classType),
    beginTime,
    peakTime: raw.max_time?.trim() || beginTime,
    endTime: raw.end_time?.trim() || null,
    sourceLocation: null,
    activeRegionNum: null,
    note: `Observação em raios X via satélite ${satelliteLabel} (NOAA SWPC).`,
    link: "https://www.swpc.noaa.gov/products/goes-x-ray-flux",
  };
}

export async function getSpaceWeather(
  startDate: string,
  endDate: string
): Promise<SpaceWeatherData> {
  "use cache";
  cacheLife({
    stale: 300,
    revalidate: REVALIDATE_SECONDS.spaceWeather,
    expire: 43_200,
  });
  cacheTag("cosmos-space-weather-v3");

  const apiKey = getNasaApiKey();
  const baseParams = new URLSearchParams({
    startDate,
    endDate,
    api_key: apiKey,
  }).toString();

  const [flaresResult, cmesResult] = await Promise.allSettled([
    fetchNasaJson<NasaDonkiFlareRaw[]>(
      `https://api.nasa.gov/DONKI/FLR?${baseParams}`,
      {
        serviceLabel: "DONKI — Erupções Solares (FLR)",
        allowEmptyBody: true,
        timeoutMs: 12_000,
        retries: 1,
      }
    ),
    fetchNasaJson<NasaDonkiCmeRaw[]>(
      `https://api.nasa.gov/DONKI/CME?${baseParams}`,
      {
        serviceLabel: "DONKI — Ejeções de Massa Coronal (CME)",
        allowEmptyBody: true,
        timeoutMs: 20_000,
      }
    ),
  ]);

  const warnings: string[] = [];
  const donkiFlrAvailable =
    flaresResult.status === "fulfilled" && Array.isArray(flaresResult.value);
  const cmeAvailable =
    cmesResult.status === "fulfilled" && Array.isArray(cmesResult.value);

  let flares: SolarFlare[] = [];
  let flrAvailable = donkiFlrAvailable;
  let flareSource: SpaceWeatherData["flareSource"] = donkiFlrAvailable
    ? "nasa-donki"
    : "unavailable";
  let flareWindowLabel: string | null = donkiFlrAvailable
    ? "últimos 30 dias"
    : null;

  if (donkiFlrAvailable) {
    flares = flaresResult.value
      .map(normalizeFlare)
      .sort((a, b) => b.beginTime.localeCompare(a.beginTime));
  } else {
    // Fallback público do NOAA Space Weather Prediction Center (sem chave, domínio público EUA)
    let noaaOk = false;
    try {
      const noaaRaw = await fetchNasaJson<NoaaSwpcXrayFlareRaw[]>(
        "https://services.swpc.noaa.gov/json/goes/primary/xray-flares-7-day.json",
        {
          serviceLabel: "NOAA SWPC — GOES X-Ray Flares (7 dias)",
          timeoutMs: 10_000,
          retries: 1,
        }
      );

      if (Array.isArray(noaaRaw)) {
        flares = noaaRaw
          .map(normalizeNoaaFlare)
          .filter((item): item is SolarFlare => item !== null)
          .sort((a, b) => b.beginTime.localeCompare(a.beginTime));
        noaaOk = true;
        flrAvailable = true;
        flareSource = "noaa-swpc";
        flareWindowLabel = "últimos 7 dias";
      }
    } catch {
      noaaOk = false;
    }

    if (noaaOk) {
      warnings.push(
        "O endpoint de erupções solares da NASA (DONKI/FLR) está indisponível no momento. Exibindo erupções de raios X do NOAA SWPC (satélite GOES — últimos 7 dias)."
      );
    } else {
      warnings.push(
        "Dados de erupções solares (DONKI/FLR e fallback NOAA SWPC) indisponíveis no momento."
      );
    }
  }

  // Se todas as fontes falharem, propagar erro para não cachear resultado vazio
  if (!flrAvailable && !cmeAvailable) {
    throw flaresResult.status === "rejected"
      ? flaresResult.reason
      : new NasaApiError({
          code: "NASA_UPSTREAM_ERROR",
          status: 502,
          userMessage:
            "Não foi possível consultar os serviços de clima espacial no momento.",
        });
  }

  const rawCmes = cmeAvailable ? cmesResult.value : [];
  if (!cmeAvailable) {
    warnings.push(
      "Dados de ejeções de massa coronal (DONKI/CME) indisponíveis no momento."
    );
  }

  const cmes = rawCmes
    .map(normalizeCme)
    .sort((a, b) => b.startTime.localeCompare(a.startTime));

  let strongestFlareClass: string | null = null;
  let strongestScore = -1;
  for (const flare of flares) {
    const score = flareStrengthScore(flare.classType);
    if (score > strongestScore) {
      strongestScore = score;
      strongestFlareClass = flare.classType;
    }
  }

  return {
    startDate,
    endDate,
    flares,
    cmes,
    flrAvailable,
    flareSource,
    flareWindowLabel,
    cmeAvailable,
    summary: {
      totalFlares: flares.length,
      totalCmes: cmes.length,
      strongestFlareClass,
      earthDirectedCmes: cmes.filter((c) => c.isEarthDirected).length,
    },
    warnings,
  };
}

// ============================================================================
// 4. Exoplanetas — NASA Exoplanet Archive (TAP / pscomppars)
// ============================================================================

export function slugifyExoplanetName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function classifyTemperatureBand(tempK: number): ExoplanetTemperatureBand {
  if (tempK < 220) return "frio";
  if (tempK <= 330) return "temperado";
  return "quente";
}

function classifySizeCategory(radiusEarth: number): ExoplanetSizeCategory {
  if (radiusEarth <= 1.6) return "terrestre";
  if (radiusEarth <= 2.5) return "super-terra";
  if (radiusEarth <= 6) return "netuniano";
  return "gigante-gasoso";
}

function normalizeExoplanet(raw: NasaExoplanetRaw): Exoplanet | null {
  const name = raw.pl_name?.trim();
  const hostStar = raw.hostname?.trim();
  const radius = raw.pl_rade;
  const tempK = raw.pl_eqt;

  // Regra obrigatória: descartar exoplanetas sem raio ou sem temperatura válidos
  if (
    !name ||
    !hostStar ||
    typeof radius !== "number" ||
    !Number.isFinite(radius) ||
    radius <= 0 ||
    typeof tempK !== "number" ||
    !Number.isFinite(tempK) ||
    tempK <= 0
  ) {
    return null;
  }

  const radiusEarth = roundTo(radius, 2);
  const equilibriumTempK = Math.round(tempK);
  const massEarth =
    typeof raw.pl_bmasse === "number" &&
    Number.isFinite(raw.pl_bmasse) &&
    raw.pl_bmasse > 0
      ? roundTo(raw.pl_bmasse, 2)
      : null;
  const orbitalPeriodDays =
    typeof raw.pl_orbper === "number" &&
    Number.isFinite(raw.pl_orbper) &&
    raw.pl_orbper > 0
      ? roundTo(raw.pl_orbper, 2)
      : null;
  const semiMajorAxisAu =
    typeof raw.pl_orbsmax === "number" &&
    Number.isFinite(raw.pl_orbsmax) &&
    raw.pl_orbsmax > 0
      ? roundTo(raw.pl_orbsmax, 4)
      : null;
  const distanceParsecs =
    typeof raw.sy_dist === "number" &&
    Number.isFinite(raw.sy_dist) &&
    raw.sy_dist > 0
      ? roundTo(raw.sy_dist, 2)
      : null;

  return {
    name,
    slug: slugifyExoplanetName(name),
    hostStar,
    radiusEarth,
    massEarth,
    massProvenance: raw.pl_bmassprov?.trim() || null,
    equilibriumTempK,
    equilibriumTempC: Math.round(equilibriumTempK - 273.15),
    orbitalPeriodDays,
    semiMajorAxisAu,
    distanceParsecs,
    distanceLightYears:
      distanceParsecs !== null
        ? roundTo(distanceParsecs * PARSEC_TO_LIGHT_YEARS, 1)
        : null,
    ra:
      typeof raw.ra === "number" && Number.isFinite(raw.ra)
        ? roundTo(raw.ra, 4)
        : null,
    dec:
      typeof raw.dec === "number" && Number.isFinite(raw.dec)
        ? roundTo(raw.dec, 4)
        : null,
    systemPlanetCount:
      typeof raw.sy_pnum === "number" &&
      Number.isFinite(raw.sy_pnum) &&
      raw.sy_pnum > 0
        ? Math.round(raw.sy_pnum)
        : null,
    starTempK:
      typeof raw.st_teff === "number" &&
      Number.isFinite(raw.st_teff) &&
      raw.st_teff > 0
        ? Math.round(raw.st_teff)
        : null,
    starRadiusSolar:
      typeof raw.st_rad === "number" &&
      Number.isFinite(raw.st_rad) &&
      raw.st_rad > 0
        ? roundTo(raw.st_rad, 2)
        : null,
    starSpectralType: raw.st_spectype?.trim() || null,
    discoveryYear:
      typeof raw.disc_year === "number" && Number.isFinite(raw.disc_year)
        ? raw.disc_year
        : null,
    discoveryMethod: raw.discoverymethod?.trim() || null,
    temperatureBand: classifyTemperatureBand(equilibriumTempK),
    sizeCategory: classifySizeCategory(radiusEarth),
  };
}

export async function getExoplanetsCatalog(): Promise<Exoplanet[]> {
  "use cache";
  cacheLife({
    stale: 3600,
    revalidate: REVALIDATE_SECONDS.exoplanets,
    expire: 604_800,
  });
  cacheTag("cosmos-exoplanets-v3");

  const query = [
    "SELECT pl_name, hostname, pl_rade, pl_bmasse, pl_bmassprov, pl_eqt, pl_orbper, pl_orbsmax, sy_dist, sy_pnum, ra, dec, st_teff, st_rad, st_spectype, disc_year, discoverymethod",
    "FROM pscomppars",
    "WHERE pl_rade IS NOT NULL AND pl_rade > 0",
    "AND pl_eqt IS NOT NULL AND pl_eqt > 0",
    "ORDER BY disc_year DESC, pl_name ASC",
  ].join(" ");

  const params = new URLSearchParams({
    query,
    format: "json",
  });

  let raw: NasaExoplanetRaw[];
  try {
    const fetched = await fetchNasaJson<NasaExoplanetRaw[]>(
      `https://exoplanetarchive.ipac.caltech.edu/TAP/sync?${params.toString()}`,
      {
        serviceLabel: "NASA Exoplanet Archive (TAP)",
        timeoutMs: 15_000,
        retries: 1,
      }
    );
    raw = Array.isArray(fetched) && fetched.length > 0
      ? fetched
      : (nasaTapFallbackJson as NasaExoplanetRaw[]);
  } catch {
    // Snapshot verificado do NASA Exoplanet Archive (pscomppars) quando o servidor TAP da Caltech retorna 5xx/timeout
    raw = nasaTapFallbackJson as NasaExoplanetRaw[];
  }

  const seenNames = new Set<string>();
  const catalog: Exoplanet[] = [];

  for (const row of raw) {
    const normalized = normalizeExoplanet(row);
    if (!normalized) continue;

    const dedupeKey = normalized.name.toLowerCase();
    if (seenNames.has(dedupeKey)) continue;
    seenNames.add(dedupeKey);

    catalog.push(normalized);
  }

  return catalog;
}

export async function getExoplanetBySlug(
  slug: string
): Promise<Exoplanet | null> {
  const catalog = await getExoplanetsCatalog();
  const normalized = slug.trim().toLowerCase();
  return (
    catalog.find(
      (planet) =>
        planet.slug === normalized || planet.name.toLowerCase() === normalized
    ) ?? null
  );
}

/**
 * Retorna todos os exoplanetas catalogados da mesma estrela hospedeira (`hostname`),
 * ordenados do mais interno ao mais externo por semieixo maior (`pl_orbsmax`) ou período orbital.
 */
export async function getSystemExoplanets(
  hostStar: string
): Promise<Exoplanet[]> {
  const catalog = await getExoplanetsCatalog();
  const target = hostStar.trim().toLowerCase();
  return catalog
    .filter((planet) => planet.hostStar.toLowerCase() === target)
    .sort((a, b) => {
      const sa = a.semiMajorAxisAu ?? Number.POSITIVE_INFINITY;
      const sb = b.semiMajorAxisAu ?? Number.POSITIVE_INFINITY;
      if (sa !== sb) return sa - sb;
      const pa = a.orbitalPeriodDays ?? Number.POSITIVE_INFINITY;
      const pb = b.orbitalPeriodDays ?? Number.POSITIVE_INFINITY;
      if (pa !== pb) return pa - pb;
      return a.name.localeCompare(b.name);
    });
}

export interface ExoplanetsQueryOptions {
  search?: string;
  slug?: string;
  size?: ExoplanetSizeCategory;
  temperature?: ExoplanetTemperatureBand;
  maxDistanceLy?: number;
  year?: number;
  sort?: ExoplanetSortKey;
  dir?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export function filterAndPaginateExoplanets(
  catalog: Exoplanet[],
  options: ExoplanetsQueryOptions
): ExoplanetsData {
  const searchTerm = options.search?.trim().toLowerCase();
  const targetSlug = options.slug?.trim().toLowerCase();

  const filtered = catalog.filter((planet) => {
    if (
      targetSlug &&
      planet.slug !== targetSlug &&
      planet.name.toLowerCase() !== targetSlug
    ) {
      return false;
    }

    if (searchTerm) {
      const matchesName = planet.name.toLowerCase().includes(searchTerm);
      const matchesStar = planet.hostStar.toLowerCase().includes(searchTerm);
      if (!matchesName && !matchesStar) return false;
    }

    if (options.size && planet.sizeCategory !== options.size) {
      return false;
    }

    if (options.temperature && planet.temperatureBand !== options.temperature) {
      return false;
    }

    if (
      typeof options.maxDistanceLy === "number" &&
      Number.isFinite(options.maxDistanceLy) &&
      options.maxDistanceLy > 0
    ) {
      if (
        planet.distanceLightYears === null ||
        planet.distanceLightYears > options.maxDistanceLy
      ) {
        return false;
      }
    }

    if (
      typeof options.year === "number" &&
      Number.isFinite(options.year) &&
      planet.discoveryYear !== options.year
    ) {
      return false;
    }

    return true;
  });

  if (options.sort) {
    const dir = options.dir === "asc" ? 1 : -1;
    filtered.sort((a, b) => {
      switch (options.sort) {
        case "name":
          return a.name.localeCompare(b.name) * dir;
        case "radius":
          return (a.radiusEarth - b.radiusEarth) * dir;
        case "temp":
          return (a.equilibriumTempK - b.equilibriumTempK) * dir;
        case "distance": {
          const da = a.distanceLightYears ?? Number.POSITIVE_INFINITY;
          const db = b.distanceLightYears ?? Number.POSITIVE_INFINITY;
          if (da === db) return a.name.localeCompare(b.name);
          return (da - db) * dir;
        }
        case "year":
        default: {
          const ya = a.discoveryYear ?? 0;
          const yb = b.discoveryYear ?? 0;
          if (ya === yb) return a.name.localeCompare(b.name);
          return (ya - yb) * dir;
        }
      }
    });
  }

  const pageSize = Math.min(Math.max(options.limit ?? 24, 1), 200);
  const totalFiltered = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const page = Math.min(Math.max(options.page ?? 1, 1), totalPages);
  const startIndex = (page - 1) * pageSize;

  return {
    totalCatalog: catalog.length,
    totalFiltered,
    page,
    pageSize,
    totalPages,
    exoplanets: filtered.slice(startIndex, startIndex + pageSize),
  };
}

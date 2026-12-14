// ============================================================================
// TIPOS E PARSERS PUROS DAS APIS ESPACIAIS PÚBLICAS GRATUITAS (SEM CHAVE)
// ============================================================================

export interface IssTelemetryData {
  name: string;
  noradId: number;
  latitude: number;
  longitude: number;
  altitudeKm: number;
  velocityKmh: number;
  footprintKm: number;
  visibility: "daylight" | "eclipsed" | string;
  timestampIso: string;
  sourceUrl: string;
}

export interface UpcomingLaunchItem {
  id: string;
  name: string;
  missionName: string;
  missionDescription: string | null;
  orbitName: string | null;
  netIso: string;
  statusAbbrev: string;
  statusName: string;
  providerName: string;
  rocketName: string;
  padName: string;
  locationName: string;
  imageUrl: string | null;
}

export interface UpcomingLaunchesData {
  fetchedAtIso: string;
  sourceName: string;
  sourceUrl: string;
  items: UpcomingLaunchItem[];
}

export interface JplCloseApproachItem {
  designation: string;
  closeApproachUtc: string;
  distanceAu: number;
  distanceLunar: number;
  distanceKm: number;
  relativeVelocityKms: number;
  absMagnitudeH: number | null;
}

export interface JplCloseApproachData {
  fetchedAtIso: string;
  sourceUrl: string;
  totalCount: number;
  items: JplCloseApproachItem[];
}

export interface RawWhereTheIssResponse {
  name?: unknown;
  id?: unknown;
  latitude?: unknown;
  longitude?: unknown;
  altitude?: unknown;
  velocity?: unknown;
  visibility?: unknown;
  footprint?: unknown;
  timestamp?: unknown;
}

export interface RawLl2Response {
  results?: Array<{
    id?: unknown;
    name?: unknown;
    net?: unknown;
    image?: unknown;
    status?: { abbrev?: unknown; name?: unknown } | null;
    launch_service_provider?: { name?: unknown } | null;
    rocket?: {
      configuration?: { full_name?: unknown; name?: unknown } | null;
    } | null;
    mission?: {
      name?: unknown;
      description?: unknown;
      orbit?: { name?: unknown; abbrev?: unknown } | null;
    } | null;
    pad?: {
      name?: unknown;
      location?: { name?: unknown } | null;
    } | null;
  }>;
}

export interface RawJplCadResponse {
  count?: unknown;
  fields?: unknown;
  data?: unknown;
}

const AU_IN_KM = 149_597_870.7;
const LUNAR_DIST_IN_KM = 384_400;

export function parseIssResponse(
  raw: RawWhereTheIssResponse
): IssTelemetryData {
  const lat = Number(raw.latitude);
  const lon = Number(raw.longitude);
  const alt = Number(raw.altitude);
  const vel = Number(raw.velocity);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    !Number.isFinite(alt) ||
    !Number.isFinite(vel)
  ) {
    throw new Error("Telemetria inválida recebida da API Where the ISS at?");
  }

  const tsSec = Number(raw.timestamp);
  const timestampIso =
    Number.isFinite(tsSec) && tsSec > 0
      ? new Date(tsSec * 1000).toISOString()
      : new Date().toISOString();

  return {
    name: "Estação Espacial Internacional (ISS)",
    noradId: Number.isFinite(Number(raw.id)) ? Number(raw.id) : 25544,
    latitude: lat,
    longitude: lon,
    altitudeKm: alt,
    velocityKmh: vel,
    footprintKm: Number.isFinite(Number(raw.footprint))
      ? Number(raw.footprint)
      : 4500,
    visibility:
      typeof raw.visibility === "string" ? raw.visibility : "daylight",
    timestampIso,
    sourceUrl: "https://wheretheiss.at/",
  };
}

export function parseUpcomingLaunches(
  raw: RawLl2Response
): UpcomingLaunchItem[] {
  if (!Array.isArray(raw.results)) return [];

  return raw.results
    .map((item): UpcomingLaunchItem | null => {
      const id = typeof item.id === "string" ? item.id : "";
      const fullName =
        typeof item.name === "string" ? item.name : "Missão Orbital";
      const netIso = typeof item.net === "string" ? item.net : "";
      if (!id || !netIso) return null;

      const splitParts = fullName.split("|").map((s) => s.trim());
      const missionFromTitle =
        splitParts.length > 1 ? splitParts.slice(1).join(" · ") : fullName;

      const missionName =
        typeof item.mission?.name === "string" && item.mission.name.trim()
          ? item.mission.name.trim()
          : missionFromTitle;

      const rocketName =
        typeof item.rocket?.configuration?.full_name === "string"
          ? item.rocket.configuration.full_name
          : typeof item.rocket?.configuration?.name === "string"
            ? item.rocket.configuration.name
            : splitParts[0] || "Veículo lançador";

      const imageUrl =
        typeof item.image === "string" && item.image.startsWith("https://")
          ? item.image
          : null;

      return {
        id,
        name: fullName,
        missionName,
        missionDescription:
          typeof item.mission?.description === "string"
            ? item.mission.description
            : null,
        orbitName:
          typeof item.mission?.orbit?.name === "string"
            ? item.mission.orbit.name
            : null,
        netIso,
        statusAbbrev:
          typeof item.status?.abbrev === "string" ? item.status.abbrev : "TBD",
        statusName:
          typeof item.status?.name === "string"
            ? item.status.name
            : "Em programação",
        providerName:
          typeof item.launch_service_provider?.name === "string"
            ? item.launch_service_provider.name
            : "Agência espacial",
        rocketName,
        padName:
          typeof item.pad?.name === "string"
            ? item.pad.name
            : "Plataforma orbital",
        locationName:
          typeof item.pad?.location?.name === "string"
            ? item.pad.location.name
            : "Base de lançamento",
        imageUrl,
      };
    })
    .filter((x): x is UpcomingLaunchItem => x !== null);
}

export function parseJplCloseApproaches(
  raw: RawJplCadResponse
): JplCloseApproachData {
  const fields = Array.isArray(raw.fields)
    ? raw.fields.map((f) => String(f))
    : [];
  const rows = Array.isArray(raw.data) ? raw.data : [];

  const idxDes = fields.indexOf("des");
  const idxCd = fields.indexOf("cd");
  const idxDist = fields.indexOf("dist");
  const idxVrel = fields.indexOf("v_rel");
  const idxH = fields.indexOf("h");

  const items: JplCloseApproachItem[] = [];
  for (const row of rows) {
    if (!Array.isArray(row)) continue;
    const des = idxDes >= 0 ? String(row[idxDes] ?? "").trim() : "";
    const cd = idxCd >= 0 ? String(row[idxCd] ?? "").trim() : "";
    const distAu = idxDist >= 0 ? Number(row[idxDist]) : NaN;
    const vRel = idxVrel >= 0 ? Number(row[idxVrel]) : NaN;
    const hVal = idxH >= 0 && row[idxH] != null ? Number(row[idxH]) : NaN;

    if (!des || !Number.isFinite(distAu)) continue;
    const distanceKm = distAu * AU_IN_KM;
    items.push({
      designation: des,
      closeApproachUtc: cd,
      distanceAu: distAu,
      distanceKm,
      distanceLunar: distanceKm / LUNAR_DIST_IN_KM,
      relativeVelocityKms: Number.isFinite(vRel) ? vRel : 0,
      absMagnitudeH: Number.isFinite(hVal) ? hVal : null,
    });
  }

  return {
    fetchedAtIso: new Date().toISOString(),
    sourceUrl: "https://ssd-api.jpl.nasa.gov/doc/cad.html",
    totalCount: Number.isFinite(Number(raw.count))
      ? Number(raw.count)
      : items.length,
    items,
  };
}

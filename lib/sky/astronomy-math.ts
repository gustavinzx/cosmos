import {
  computePlanetHeliocentricPosition,
  dateToJulianDate,
} from "../solar/ephemeris.ts";
import type { PlanetId } from "../solar/planets.ts";

export { dateToJulianDate };

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const J2000_JD = 2451545.0;
const OBLIQUITY_J2000_DEG = 23.439291;
const SYNODIC_MONTH_DAYS = 29.530588853;
const NEW_MOON_REF_JD = 2451550.259722; // 2000-01-06T18:14:00Z

export function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/** Tempo Sideral Médio de Greenwich (GMST) em graus [0, 360). */
export function greenwichMeanSiderealTimeDeg(jd: number): number {
  const d = jd - J2000_JD;
  const t = d / 36525.0;
  return normalizeDeg(
    280.46061837 +
      360.98564736629 * d +
      0.000387933 * t * t -
      (t * t * t) / 38710000.0
  );
}

/** Tempo Sideral Local (LST) em graus [0, 360). */
export function localSiderealTimeDeg(jd: number, longitudeDeg: number): number {
  return normalizeDeg(greenwichMeanSiderealTimeDeg(jd) + longitudeDeg);
}

export interface HorizontalCoords {
  altitudeDeg: number;
  azimuthDeg: number;
}

/** Converte coordenadas equatoriais (RA/Dec) para horizontais (Alt/Az) do observador. */
export function equatorialToHorizontal(
  raDeg: number,
  decDeg: number,
  latDeg: number,
  lstDeg: number
): HorizontalCoords {
  const haRad = normalizeDeg(lstDeg - raDeg) * DEG_TO_RAD;
  const decRad = decDeg * DEG_TO_RAD;
  const latRad = latDeg * DEG_TO_RAD;

  const sinAlt =
    Math.sin(decRad) * Math.sin(latRad) +
    Math.cos(decRad) * Math.cos(latRad) * Math.cos(haRad);
  const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));

  const y = -Math.sin(haRad) * Math.cos(decRad);
  const x =
    Math.cos(latRad) * Math.sin(decRad) -
    Math.sin(latRad) * Math.cos(decRad) * Math.cos(haRad);
  const azDeg = normalizeDeg(Math.atan2(y, x) * RAD_TO_DEG);

  return {
    altitudeDeg: altRad * RAD_TO_DEG,
    azimuthDeg: azDeg,
  };
}

export function azimuthToCardinalPt(azDeg: number): string {
  const dirs = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"];
  const idx = Math.round(normalizeDeg(azDeg) / 45) % 8;
  return dirs[idx];
}

export function eclipticToEquatorial(
  lonDeg: number,
  latDeg: number
): { raDeg: number; decDeg: number } {
  const l = lonDeg * DEG_TO_RAD;
  const b = latDeg * DEG_TO_RAD;
  const eps = OBLIQUITY_J2000_DEG * DEG_TO_RAD;

  const sinDec =
    Math.sin(b) * Math.cos(eps) + Math.cos(b) * Math.sin(eps) * Math.sin(l);
  const decRad = Math.asin(Math.max(-1, Math.min(1, sinDec)));

  const y = Math.sin(l) * Math.cos(eps) - Math.tan(b) * Math.sin(eps);
  const x = Math.cos(l);
  const raDeg = normalizeDeg(Math.atan2(y, x) * RAD_TO_DEG);

  return { raDeg, decDeg: decRad * RAD_TO_DEG };
}

/** Posição equatorial aproximada do Sol (precisão ~0,01°). */
export function computeSunEquatorial(jd: number): {
  raDeg: number;
  decDeg: number;
} {
  const d = jd - J2000_JD;
  const g = normalizeDeg(357.529 + 0.98560028 * d) * DEG_TO_RAD;
  const q = normalizeDeg(280.459 + 0.98564736 * d);
  const lambda = normalizeDeg(q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g));
  return eclipticToEquatorial(lambda, 0);
}

/** Posição equatorial aproximada da Lua (precisão didática ~1–2°). */
export function computeMoonEquatorial(jd: number): {
  raDeg: number;
  decDeg: number;
} {
  const d = jd - J2000_JD;
  const l = normalizeDeg(218.316 + 13.176396 * d);
  const m = normalizeDeg(134.963 + 13.064993 * d) * DEG_TO_RAD;
  const f = normalizeDeg(93.272 + 13.22935 * d) * DEG_TO_RAD;

  const lon = normalizeDeg(l + 6.289 * Math.sin(m));
  const lat = 5.128 * Math.sin(f);
  return eclipticToEquatorial(lon, lat);
}

export interface MoonPhaseInfo {
  ageDays: number;
  phaseRatio: number;
  illuminationPct: number;
  phaseNamePt: string;
}

export function computeMoonPhase(date: Date): MoonPhaseInfo {
  const jd = dateToJulianDate(date);
  const cycles = (jd - NEW_MOON_REF_JD) / SYNODIC_MONTH_DAYS;
  const frac = ((cycles % 1) + 1) % 1;
  const ageDays = frac * SYNODIC_MONTH_DAYS;
  const illuminationPct = Math.round(
    ((1 - Math.cos(frac * Math.PI * 2)) / 2) * 100
  );

  let phaseNamePt = "Lua Nova";
  if (frac < 0.06 || frac >= 0.94) phaseNamePt = "Lua Nova";
  else if (frac < 0.22) phaseNamePt = "Crescente Côncava";
  else if (frac < 0.28) phaseNamePt = "Quarto Crescente";
  else if (frac < 0.44) phaseNamePt = "Crescente Gibosa";
  else if (frac < 0.56) phaseNamePt = "Lua Cheia";
  else if (frac < 0.72) phaseNamePt = "Minguante Gibosa";
  else if (frac < 0.78) phaseNamePt = "Quarto Minguante";
  else phaseNamePt = "Minguante Côncava";

  return { ageDays, phaseRatio: frac, illuminationPct, phaseNamePt };
}

export interface SkyBodyDefinition {
  id: string;
  namePt: string;
  kind: "sol" | "lua" | "planeta" | "estrela";
  raDeg: number;
  decDeg: number;
  magnitude: number;
  constellationPt?: string;
}

export const BRIGHT_SKY_STARS: readonly SkyBodyDefinition[] = [
  {
    id: "sirius",
    namePt: "Sirius",
    kind: "estrela",
    raDeg: 101.287,
    decDeg: -16.716,
    magnitude: -1.46,
    constellationPt: "Cão Maior",
  },
  {
    id: "canopus",
    namePt: "Canopus",
    kind: "estrela",
    raDeg: 95.988,
    decDeg: -52.696,
    magnitude: -0.74,
    constellationPt: "Quilha",
  },
  {
    id: "alpha-centauri",
    namePt: "Alfa Centauri",
    kind: "estrela",
    raDeg: 219.902,
    decDeg: -60.834,
    magnitude: -0.27,
    constellationPt: "Centauro",
  },
  {
    id: "arcturus",
    namePt: "Arcturus",
    kind: "estrela",
    raDeg: 213.915,
    decDeg: 19.182,
    magnitude: -0.05,
    constellationPt: "Boieiro",
  },
  {
    id: "vega",
    namePt: "Vega",
    kind: "estrela",
    raDeg: 279.235,
    decDeg: 38.784,
    magnitude: 0.03,
    constellationPt: "Lira",
  },
  {
    id: "rigel",
    namePt: "Rigel",
    kind: "estrela",
    raDeg: 78.634,
    decDeg: -8.202,
    magnitude: 0.13,
    constellationPt: "Órion",
  },
  {
    id: "procyon",
    namePt: "Procyon",
    kind: "estrela",
    raDeg: 114.825,
    decDeg: 5.225,
    magnitude: 0.34,
    constellationPt: "Cão Menor",
  },
  {
    id: "achernar",
    namePt: "Achernar",
    kind: "estrela",
    raDeg: 24.429,
    decDeg: -57.237,
    magnitude: 0.46,
    constellationPt: "Erídano",
  },
  {
    id: "betelgeuse",
    namePt: "Betelgeuse",
    kind: "estrela",
    raDeg: 88.793,
    decDeg: 7.407,
    magnitude: 0.5,
    constellationPt: "Órion",
  },
  {
    id: "hadar",
    namePt: "Hadar",
    kind: "estrela",
    raDeg: 210.956,
    decDeg: -60.373,
    magnitude: 0.61,
    constellationPt: "Centauro",
  },
  {
    id: "acrux",
    namePt: "Acrux",
    kind: "estrela",
    raDeg: 186.65,
    decDeg: -63.099,
    magnitude: 0.76,
    constellationPt: "Cruzeiro do Sul",
  },
  {
    id: "altair",
    namePt: "Altair",
    kind: "estrela",
    raDeg: 297.696,
    decDeg: 8.868,
    magnitude: 0.76,
    constellationPt: "Águia",
  },
  {
    id: "aldebaran",
    namePt: "Aldebarã",
    kind: "estrela",
    raDeg: 68.98,
    decDeg: 16.509,
    magnitude: 0.86,
    constellationPt: "Touro",
  },
  {
    id: "antares",
    namePt: "Antares",
    kind: "estrela",
    raDeg: 247.352,
    decDeg: -26.432,
    magnitude: 0.96,
    constellationPt: "Escorpião",
  },
  {
    id: "spica",
    namePt: "Spica",
    kind: "estrela",
    raDeg: 201.298,
    decDeg: -11.161,
    magnitude: 0.97,
    constellationPt: "Virgem",
  },
  {
    id: "fomalhaut",
    namePt: "Fomalhaut",
    kind: "estrela",
    raDeg: 344.413,
    decDeg: -29.622,
    magnitude: 1.16,
    constellationPt: "Peixe Austral",
  },
];

const VISIBLE_PLANET_META: readonly {
  id: PlanetId;
  namePt: string;
  approxMag: number;
}[] = [
  { id: "mercurio", namePt: "Mercúrio", approxMag: 0.0 },
  { id: "venus", namePt: "Vênus", approxMag: -4.0 },
  { id: "marte", namePt: "Marte", approxMag: 0.4 },
  { id: "jupiter", namePt: "Júpiter", approxMag: -2.3 },
  { id: "saturno", namePt: "Saturno", approxMag: 0.7 },
];

export interface ComputedSkyBody {
  id: string;
  namePt: string;
  kind: "sol" | "lua" | "planeta" | "estrela";
  altitudeDeg: number;
  azimuthDeg: number;
  cardinalPt: string;
  magnitude: number;
  constellationPt?: string;
}

/**
 * Calcula 100% no cliente as posições horizontais (Alt/Az) de Sol, Lua,
 * 5 planetas visíveis a olho nu e 16 estrelas brilhantes.
 */
export function computeVisibleSky(
  date: Date,
  latDeg: number,
  lonDeg: number
): ComputedSkyBody[] {
  const jd = dateToJulianDate(date);
  const lst = localSiderealTimeDeg(jd, lonDeg);

  const results: ComputedSkyBody[] = [];

  const sunEq = computeSunEquatorial(jd);
  const sunH = equatorialToHorizontal(sunEq.raDeg, sunEq.decDeg, latDeg, lst);
  results.push({
    id: "sol",
    namePt: "Sol",
    kind: "sol",
    altitudeDeg: sunH.altitudeDeg,
    azimuthDeg: sunH.azimuthDeg,
    cardinalPt: azimuthToCardinalPt(sunH.azimuthDeg),
    magnitude: -26.7,
  });

  const moonEq = computeMoonEquatorial(jd);
  const moonH = equatorialToHorizontal(
    moonEq.raDeg,
    moonEq.decDeg,
    latDeg,
    lst
  );
  results.push({
    id: "lua",
    namePt: "Lua",
    kind: "lua",
    altitudeDeg: moonH.altitudeDeg,
    azimuthDeg: moonH.azimuthDeg,
    cardinalPt: azimuthToCardinalPt(moonH.azimuthDeg),
    magnitude: -12.6,
  });

  // Planetas: posição heliocêntrica → vetor geocêntrico → equatorial → horizontal
  const earth = computePlanetHeliocentricPosition("terra", date);
  for (const pm of VISIBLE_PLANET_META) {
    const p = computePlanetHeliocentricPosition(pm.id, date);
    const gx = p.xAu - earth.xAu;
    const gy = p.yAu - earth.yAu;
    const gz = p.zAu - earth.zAu;
    const dist = Math.sqrt(gx * gx + gy * gy + gz * gz);
    const lon = normalizeDeg(Math.atan2(gy, gx) * RAD_TO_DEG);
    const lat = Math.asin(Math.max(-1, Math.min(1, gz / dist))) * RAD_TO_DEG;
    const eq = eclipticToEquatorial(lon, lat);
    const h = equatorialToHorizontal(eq.raDeg, eq.decDeg, latDeg, lst);
    results.push({
      id: pm.id,
      namePt: pm.namePt,
      kind: "planeta",
      altitudeDeg: h.altitudeDeg,
      azimuthDeg: h.azimuthDeg,
      cardinalPt: azimuthToCardinalPt(h.azimuthDeg),
      magnitude: pm.approxMag,
    });
  }

  for (const star of BRIGHT_SKY_STARS) {
    const h = equatorialToHorizontal(star.raDeg, star.decDeg, latDeg, lst);
    results.push({
      id: star.id,
      namePt: star.namePt,
      kind: "estrela",
      altitudeDeg: h.altitudeDeg,
      azimuthDeg: h.azimuthDeg,
      cardinalPt: azimuthToCardinalPt(h.azimuthDeg),
      magnitude: star.magnitude,
      constellationPt: star.constellationPt,
    });
  }

  return results.sort((a, b) => b.altitudeDeg - a.altitudeDeg);
}

export interface SkyCity {
  id: string;
  namePt: string;
  latDeg: number;
  lonDeg: number;
}

export const BRAZIL_SKY_CITIES: readonly SkyCity[] = [
  {
    id: "sao-paulo",
    namePt: "São Paulo (SP)",
    latDeg: -23.5505,
    lonDeg: -46.6333,
  },
  {
    id: "rio",
    namePt: "Rio de Janeiro (RJ)",
    latDeg: -22.9068,
    lonDeg: -43.1729,
  },
  {
    id: "brasilia",
    namePt: "Brasília (DF)",
    latDeg: -15.7975,
    lonDeg: -47.8919,
  },
  {
    id: "alcantara",
    namePt: "Alcântara (MA)",
    latDeg: -2.4086,
    lonDeg: -44.4142,
  },
  { id: "manaus", namePt: "Manaus (AM)", latDeg: -3.119, lonDeg: -60.0217 },
  { id: "recife", namePt: "Recife (PE)", latDeg: -8.0476, lonDeg: -34.877 },
  {
    id: "porto-alegre",
    namePt: "Porto Alegre (RS)",
    latDeg: -30.0346,
    lonDeg: -51.2177,
  },
];

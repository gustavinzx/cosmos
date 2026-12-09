/**
 * Efemérides planetárias aproximadas a partir dos elementos keplerianos oficiais do NASA/JPL.
 *
 * Fonte oficial:
 *   NASA/JPL Solar System Dynamics — "Approximate Positions of the Planets"
 *   (E. M. Standish, JPL/Caltech)
 *   https://ssd.jpl.nasa.gov/planets/approx_pos.html
 *
 * Referencial:
 *   Eclíptica média e equinócio de J2000.0 (JD 2451545.0 = 2000-01-01T12:00:00Z TDB).
 *
 * Tabela utilizada:
 *   Tabela 1 ("Keplerian elements and their rates, valid for the time-interval 1800 AD - 2050 AD").
 *   Para a Terra, o JPL publica o baricentro Terra-Lua (EM Bary), com diferença máxima
 *   de ~4 670 km (~0,00003 UA) em relação ao centro da Terra — imperceptível na escala do Sistema Solar.
 *
 * Precisão nominal informada pelo JPL (1800–2050):
 *   - Mercúrio: λ 15", φ 1", ρ 1 000 km
 *   - Vênus:    λ 20", φ 1", ρ 4 000 km
 *   - EM Bary:  λ 20", φ 8", ρ 6 000 km
 *   - Marte:    λ 40", φ 2", ρ 25 000 km
 *   - Júpiter:  λ 400", φ 10", ρ 600 000 km
 *   - Saturno:  λ 600", φ 25", ρ 1 500 000 km
 *   - Urano:    λ 50", φ 2", ρ 1 000 000 km
 *   - Netuno:   λ 10", φ 1", ρ 200 000 km
 *
 * Constantes físicas utilizadas:
 *   - 1 UA = 149 597 870,7 km (exato, Resolução IAU 2012 B2)
 *   - c    = 299 792,458 km/s (exato, Sistema Internacional de Unidades — SI)
 *   - Tempo-luz por UA = 499,004783836 s/UA (~8 min 19,0 s)
 */

import type { PlanetId } from "./planets.ts";

export const JPL_EPHEMERIS_SOURCE = {
  name: "NASA/JPL Solar System Dynamics — Approximate Positions of the Planets (Tabela 1, 1800–2050)",
  url: "https://ssd.jpl.nasa.gov/planets/approx_pos.html",
  minYear: 1800,
  maxYear: 2050,
} as const;

/** 1 Unidade Astronômica em quilômetros (IAU 2012 Resolução B2, valor exato). */
export const AU_IN_KM = 149_597_870.7;

/** Velocidade da luz no vácuo em km/s (SI, valor exato). */
export const SPEED_OF_LIGHT_KM_S = 299_792.458;

/** Tempo que a luz leva para percorrer 1 UA, em segundos (~499,0048 s). */
export const LIGHT_SECONDS_PER_AU = AU_IN_KM / SPEED_OF_LIGHT_KM_S;

/** Raio médio do Sol em km (IAU 2015 Resolução B3, raio solar nominal). */
export const SUN_MEAN_RADIUS_KM = 695_700;

/** Raio médio de cada planeta em km (NASA Planetary Fact Sheet). */
export const PLANET_MEAN_RADIUS_KM: Record<PlanetId, number> = {
  mercurio: 2_439.7,
  venus: 6_051.8,
  terra: 6_371.0,
  marte: 3_389.5,
  jupiter: 69_911,
  saturno: 58_232,
  urano: 25_362,
  netuno: 24_622,
};

export interface KeplerianElements {
  /** Semi-eixo maior a0 (UA) e taxa por século juliano (UA/Cy). */
  a0: number;
  aDot: number;
  /** Excentricidade e0 (adimensional) e taxa por século juliano (/Cy). */
  e0: number;
  eDot: number;
  /** Inclinação I0 (graus) e taxa (graus/Cy). */
  i0: number;
  iDot: number;
  /** Longitude média L0 (graus) e taxa (graus/Cy). */
  l0: number;
  lDot: number;
  /** Longitude do periélio ϖ0 (graus) e taxa (graus/Cy). */
  wBar0: number;
  wBarDot: number;
  /** Longitude do nó ascendente Ω0 (graus) e taxa (graus/Cy). */
  omega0: number;
  omegaDot: number;
  /** Erro nominal de distância em milhares de km informado pelo JPL (1800–2050). */
  nominalDistanceErrorThousandKm: number;
}

/**
 * Tabela 1 oficial do JPL (1800 AD – 2050 AD), referencial eclíptica e equinócio médios de J2000.
 */
export const JPL_TABLE_1_ELEMENTS: Record<PlanetId, KeplerianElements> = {
  mercurio: {
    a0: 0.38709927,
    aDot: 0.00000037,
    e0: 0.20563593,
    eDot: 0.00001906,
    i0: 7.00497902,
    iDot: -0.00594749,
    l0: 252.2503235,
    lDot: 149472.67411175,
    wBar0: 77.45779628,
    wBarDot: 0.16047689,
    omega0: 48.33076593,
    omegaDot: -0.12534081,
    nominalDistanceErrorThousandKm: 1,
  },
  venus: {
    a0: 0.72333566,
    aDot: 0.0000039,
    e0: 0.00677672,
    eDot: -0.00004107,
    i0: 3.39467605,
    iDot: -0.0007889,
    l0: 181.9790995,
    lDot: 58517.81538729,
    wBar0: 131.60246718,
    wBarDot: 0.00268329,
    omega0: 76.67984255,
    omegaDot: -0.27769418,
    nominalDistanceErrorThousandKm: 4,
  },
  terra: {
    // EM Bary (Earth/Moon Barycenter) na Tabela 1 do JPL
    a0: 1.00000261,
    aDot: 0.00000562,
    e0: 0.01671123,
    eDot: -0.00004392,
    i0: -0.00001531,
    iDot: -0.01294668,
    l0: 100.46457166,
    lDot: 35999.37244981,
    wBar0: 102.93768193,
    wBarDot: 0.32327364,
    omega0: 0.0,
    omegaDot: 0.0,
    nominalDistanceErrorThousandKm: 6,
  },
  marte: {
    a0: 1.52371034,
    aDot: 0.00001847,
    e0: 0.0933941,
    eDot: 0.00007882,
    i0: 1.84969142,
    iDot: -0.00813131,
    l0: -4.55343205,
    lDot: 19140.30268499,
    wBar0: -23.94362959,
    wBarDot: 0.44441088,
    omega0: 49.55953891,
    omegaDot: -0.29257343,
    nominalDistanceErrorThousandKm: 25,
  },
  jupiter: {
    a0: 5.202887,
    aDot: -0.00011607,
    e0: 0.04838624,
    eDot: -0.00013253,
    i0: 1.30439695,
    iDot: -0.00183714,
    l0: 34.39644051,
    lDot: 3034.74612775,
    wBar0: 14.72847983,
    wBarDot: 0.21252668,
    omega0: 100.47390909,
    omegaDot: 0.20469106,
    nominalDistanceErrorThousandKm: 600,
  },
  saturno: {
    a0: 9.53667594,
    aDot: -0.0012506,
    e0: 0.05386179,
    eDot: -0.00050991,
    i0: 2.48599187,
    iDot: 0.00193609,
    l0: 49.95424423,
    lDot: 1222.49362201,
    wBar0: 92.59887831,
    wBarDot: -0.41897216,
    omega0: 113.66242448,
    omegaDot: -0.28867794,
    nominalDistanceErrorThousandKm: 1500,
  },
  urano: {
    a0: 19.18916464,
    aDot: -0.00196176,
    e0: 0.04725744,
    eDot: -0.00004397,
    i0: 0.77263783,
    iDot: -0.00242939,
    l0: 313.23810451,
    lDot: 428.48202785,
    wBar0: 170.9542763,
    wBarDot: 0.40805281,
    omega0: 74.01692503,
    omegaDot: 0.04240589,
    nominalDistanceErrorThousandKm: 1000,
  },
  netuno: {
    a0: 30.06992276,
    aDot: 0.00026291,
    e0: 0.00859048,
    eDot: 0.00005105,
    i0: 1.77004347,
    iDot: 0.00035372,
    l0: -55.12002969,
    lDot: 218.45945325,
    wBar0: 44.96476227,
    wBarDot: -0.32241464,
    omega0: 131.78422574,
    omegaDot: -0.00508664,
    nominalDistanceErrorThousandKm: 200,
  },
};

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const J2000_JD = 2451545.0;
const JULIAN_CENTURY_DAYS = 36525.0;
const MS_PER_DAY = 86_400_000;
const UNIX_EPOCH_JD = 2440587.5;

/**
 * Converte uma data UTC (Date) para Dia Juliano (JD).
 * Para J2000.0 (2000-01-01T12:00:00.000Z), retorna exatamente 2451545.0.
 */
export function dateToJulianDate(date: Date): number {
  return date.getTime() / MS_PER_DAY + UNIX_EPOCH_JD;
}

/**
 * Verifica se a data está dentro do intervalo válido da Tabela 1 do JPL (1800–2050).
 */
export function isWithinJplValidRange(date: Date): boolean {
  const year = date.getUTCFullYear();
  return (
    year >= JPL_EPHEMERIS_SOURCE.minYear && year <= JPL_EPHEMERIS_SOURCE.maxYear
  );
}

/**
 * Normaliza ângulo em graus para o intervalo [-180, +180], conforme recomendado pelo JPL.
 */
export function normalizeAngleDegSigned(angleDeg: number): number {
  let a = ((((angleDeg + 180) % 360) + 360) % 360) - 180;
  if (a === -180) a = 180;
  return a;
}

/**
 * Resolve a Equação de Kepler M = E - e* sin(E) numericamente por Newton-Raphson.
 * @param meanAnomalyDeg Anomalia média M em graus, no intervalo [-180, +180].
 * @param eccentricity Excentricidade orbital e (0 <= e < 1).
 * @param toleranceDeg Tolerância de convergência em graus (JPL recomenda 1e-6 graus).
 * @returns Anomalia excêntrica E em radianos.
 */
export function solveKeplerEquation(
  meanAnomalyDeg: number,
  eccentricity: number,
  toleranceDeg = 1e-6
): number {
  const mDeg = normalizeAngleDegSigned(meanAnomalyDeg);
  const eStar = eccentricity * RAD_TO_DEG;
  let eDeg = mDeg + eStar * Math.sin(mDeg * DEG_TO_RAD);

  for (let iter = 0; iter < 30; iter += 1) {
    const eRad = eDeg * DEG_TO_RAD;
    const deltaM = mDeg - (eDeg - eStar * Math.sin(eRad));
    const deltaE = deltaM / (1 - eccentricity * Math.cos(eRad));
    eDeg += deltaE;
    if (Math.abs(deltaE) <= toleranceDeg) {
      break;
    }
  }

  return eDeg * DEG_TO_RAD;
}

export interface HeliocentricPosition {
  planetId: PlanetId;
  /** Coordenadas eclípticas heliocêntricas J2000 em UA. */
  xAu: number;
  yAu: number;
  zAu: number;
  /** Distância heliocêntrica ρ em UA. */
  distanceAu: number;
  /** Longitude eclíptica heliocêntrica λ em graus [0, 360). */
  longitudeDeg: number;
  /** Latitude eclíptica heliocêntrica φ em graus [-90, 90]. */
  latitudeDeg: number;
  /** Tempo de viagem da luz do Sol até o planeta nesta data, em segundos. */
  lightTimeSeconds: number;
}

/**
 * Calcula a posição heliocêntrica eclíptica J2000 de um planeta em uma data UTC.
 */
export function computePlanetHeliocentricPosition(
  planetId: PlanetId,
  date: Date
): HeliocentricPosition {
  const el = JPL_TABLE_1_ELEMENTS[planetId];
  const jd = dateToJulianDate(date);
  const t = (jd - J2000_JD) / JULIAN_CENTURY_DAYS;

  const a = el.a0 + el.aDot * t;
  const e = el.e0 + el.eDot * t;
  const iRad = (el.i0 + el.iDot * t) * DEG_TO_RAD;
  const lDeg = el.l0 + el.lDot * t;
  const wBarDeg = el.wBar0 + el.wBarDot * t;
  const omegaDeg = el.omega0 + el.omegaDot * t;

  const wRad = (wBarDeg - omegaDeg) * DEG_TO_RAD;
  const omegaRad = omegaDeg * DEG_TO_RAD;
  const mDeg = normalizeAngleDegSigned(lDeg - wBarDeg);

  const eccAnomalyRad = solveKeplerEquation(mDeg, e);

  // Coordenadas no plano orbital (x' na direção do periélio)
  const xPrime = a * (Math.cos(eccAnomalyRad) - e);
  const yPrime =
    a * Math.sqrt(Math.max(0, 1 - e * e)) * Math.sin(eccAnomalyRad);

  // Rotação para eclíptica média J2000
  const cosW = Math.cos(wRad);
  const sinW = Math.sin(wRad);
  const cosO = Math.cos(omegaRad);
  const sinO = Math.sin(omegaRad);
  const cosI = Math.cos(iRad);
  const sinI = Math.sin(iRad);

  const xAu =
    (cosW * cosO - sinW * sinO * cosI) * xPrime +
    (-sinW * cosO - cosW * sinO * cosI) * yPrime;
  const yAu =
    (cosW * sinO + sinW * cosO * cosI) * xPrime +
    (-sinW * sinO + cosW * cosO * cosI) * yPrime;
  const zAu = sinW * sinI * xPrime + cosW * sinI * yPrime;

  const distanceAu = Math.sqrt(xAu * xAu + yAu * yAu + zAu * zAu);
  const longitudeDeg =
    (((Math.atan2(yAu, xAu) * RAD_TO_DEG) % 360) + 360) % 360;
  const latitudeDeg =
    Math.asin(Math.max(-1, Math.min(1, zAu / distanceAu))) * RAD_TO_DEG;

  return {
    planetId,
    xAu,
    yAu,
    zAu,
    distanceAu,
    longitudeDeg,
    latitudeDeg,
    lightTimeSeconds: computeLightTimeSeconds(distanceAu),
  };
}

/**
 * Gera os pontos da elipse orbital completa de um planeta (em UA eclípticos J2000)
 * para a época da data informada, amostrando a anomalia excêntrica de 0 a 2π.
 */
export function computePlanetOrbitPathAu(
  planetId: PlanetId,
  date: Date,
  segments = 160
): Array<[number, number, number]> {
  const el = JPL_TABLE_1_ELEMENTS[planetId];
  const jd = dateToJulianDate(date);
  const t = (jd - J2000_JD) / JULIAN_CENTURY_DAYS;

  const a = el.a0 + el.aDot * t;
  const e = el.e0 + el.eDot * t;
  const iRad = (el.i0 + el.iDot * t) * DEG_TO_RAD;
  const wBarDeg = el.wBar0 + el.wBarDot * t;
  const omegaDeg = el.omega0 + el.omegaDot * t;

  const wRad = (wBarDeg - omegaDeg) * DEG_TO_RAD;
  const omegaRad = omegaDeg * DEG_TO_RAD;

  const cosW = Math.cos(wRad);
  const sinW = Math.sin(wRad);
  const cosO = Math.cos(omegaRad);
  const sinO = Math.sin(omegaRad);
  const cosI = Math.cos(iRad);
  const sinI = Math.sin(iRad);

  const m11 = cosW * cosO - sinW * sinO * cosI;
  const m12 = -sinW * cosO - cosW * sinO * cosI;
  const m21 = cosW * sinO + sinW * cosO * cosI;
  const m22 = -sinW * sinO + cosW * cosO * cosI;
  const m31 = sinW * sinI;
  const m32 = cosW * sinI;
  const sqrtOneMinusE2 = Math.sqrt(Math.max(0, 1 - e * e));

  const points: Array<[number, number, number]> = [];
  for (let s = 0; s <= segments; s += 1) {
    const eccRad = (s / segments) * Math.PI * 2;
    const xPrime = a * (Math.cos(eccRad) - e);
    const yPrime = a * sqrtOneMinusE2 * Math.sin(eccRad);
    points.push([
      m11 * xPrime + m12 * yPrime,
      m21 * xPrime + m22 * yPrime,
      m31 * xPrime + m32 * yPrime,
    ]);
  }
  return points;
}

/**
 * Converte coordenadas eclípticas heliocêntricas (x, y, z em UA) para o referencial
 * Y-up destro do Three.js: +X = +x_ecl, +Y = +z_ecl (norte eclíptico), -Z = +y_ecl.
 * Assim, vistos do norte eclíptico (+Y), os planetas orbitam no sentido anti-horário.
 */
export function eclipticAuToSceneCoords(
  xAu: number,
  yAu: number,
  zAu: number,
  realDistanceScale: boolean
): [number, number, number] {
  if (realDistanceScale) {
    // 1 UA = 4 unidades de cena (Netuno a ~30 UA fica em ~120 unidades)
    const unitPerAu = 4.0;
    return [xAu * unitPerAu, zAu * unitPerAu, -yAu * unitPerAu];
  }

  // Escala didática comprimida (logarítmica-suave preservando ângulos reais e inclinação!)
  const rAu = Math.sqrt(xAu * xAu + yAu * yAu + zAu * zAu);
  if (rAu === 0) return [0, 0, 0];
  const compressedR = 3.2 + Math.pow(rAu, 0.48) * 3.85;
  const factor = compressedR / rAu;
  return [xAu * factor, zAu * factor, -yAu * factor];
}

/**
 * Calcula o tempo-luz em segundos a partir da distância em UA.
 */
export function computeLightTimeSeconds(distanceAu: number): number {
  return Math.max(0, distanceAu) * LIGHT_SECONDS_PER_AU;
}

/**
 * Formata o tempo-luz em português técnico (ex.: "8 min 19 s", "4 h 10 min").
 */
export function formatLightTimePt(seconds: number): string {
  const totalSec = Math.round(seconds);
  if (totalSec < 60) {
    return `${totalSec} s`;
  }
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hours > 0) {
    return `${hours} h ${String(mins).padStart(2, "0")} min`;
  }
  return `${mins} min ${String(secs).padStart(2, "0")} s`;
}

/**
 * Calcula o raio em unidades de cena para o modo "Tamanhos reais" vs didático.
 * No modo de tamanhos reais + distâncias reais (1 UA = 4 unidades),
 * 1 unidade = AU_IN_KM / 4 ≈ 37 399 467,675 km.
 * O Sol (695 700 km) mede ~0,0186 unidades e a Terra (6 371 km) ~0,00017 unidades —
 * demonstrando fisicamente como o espaço do Sistema Solar é quase inteiramente vazio.
 */
export function computeRealSceneRadius(
  radiusKm: number,
  realDistanceScale: boolean
): number {
  const unitPerAu = realDistanceScale ? 4.0 : 12.0;
  return (radiusKm / AU_IN_KM) * unitPerAu;
}

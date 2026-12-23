import { COSMOS_COLORS } from "../design/tokens.ts";

export type SizeBodyCategory =
  "referencia" | "planeta" | "estrela" | "pequeno-corpo";

export type MeasurementStatus = "medido" | "estimado";

export interface CosmicSizeBody {
  id: string;
  namePt: string;
  category: SizeBodyCategory;
  diameterKm: number;
  status: MeasurementStatus;
  colorToken: string;
  rimToken: string;
  notePt: string;
  source: {
    name: string;
    url: string;
  };
}

export interface SizePreset {
  id: string;
  label: string;
  bodyAId: string;
  bodyBId: string;
}

/** Velocidade da luz no vácuo (km/s), valor exato pelo SI. */
export const SPEED_OF_LIGHT_KM_S = 299792.458;

export const COSMIC_SIZE_BODIES: readonly CosmicSizeBody[] = [
  {
    id: "onibus-escolar",
    namePt: "Ônibus Escolar",
    category: "referencia",
    diameterKm: 0.012,
    status: "estimado",
    colorToken: COSMOS_COLORS.sunGold,
    rimToken: COSMOS_COLORS.cream,
    notePt:
      "Comprimento típico de referência (~12 m) para ancorar a escala humana.",
    source: {
      name: "NASA — Scale of the Solar System",
      url: "https://science.nasa.gov/solar-system/",
    },
  },
  {
    id: "iss",
    namePt: "Estação Espacial Internacional (ISS)",
    category: "referencia",
    diameterKm: 0.109,
    status: "medido",
    colorToken: COSMOS_COLORS.cream,
    rimToken: COSMOS_COLORS.coldData,
    notePt:
      "Envergadura ponta a ponta dos painéis solares (~109 m) em órbita baixa.",
    source: {
      name: "NASA — International Space Station Facts",
      url: "https://www.nasa.gov/international-space-station/space-station-facts-and-figures/",
    },
  },
  {
    id: "bennu",
    namePt: "Asteroide Bennu",
    category: "pequeno-corpo",
    diameterKm: 0.49,
    status: "medido",
    colorToken: COSMOS_COLORS.textMuted,
    rimToken: COSMOS_COLORS.lineStrong,
    notePt: "Diâmetro médio (~490 m) medido pela sonda OSIRIS-REx da NASA.",
    source: {
      name: "NASA Science — Bennu",
      url: "https://science.nasa.gov/solar-system/asteroids/101955-bennu/",
    },
  },
  {
    id: "lua",
    namePt: "Lua",
    category: "pequeno-corpo",
    diameterKm: 3474.8,
    status: "medido",
    colorToken: COSMOS_COLORS.textMuted,
    rimToken: COSMOS_COLORS.text,
    notePt: "Diâmetro médio do satélite natural da Terra.",
    source: {
      name: "NASA Planetary Fact Sheet — Moon",
      url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html",
    },
  },
  {
    id: "marte",
    namePt: "Marte",
    category: "planeta",
    diameterKm: 6779,
    status: "medido",
    colorToken: COSMOS_COLORS.ignition,
    rimToken: COSMOS_COLORS.sunGold,
    notePt: "Diâmetro médio equatorial/volumétrico do planeta vermelho.",
    source: {
      name: "NASA Planetary Fact Sheet — Mars",
      url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html",
    },
  },
  {
    id: "terra",
    namePt: "Terra",
    category: "planeta",
    diameterKm: 12742,
    status: "medido",
    colorToken: COSMOS_COLORS.coldData,
    rimToken: COSMOS_COLORS.success,
    notePt:
      "Diâmetro médio volumétrico usado como referência planetária (1 D⊕).",
    source: {
      name: "NASA Planetary Fact Sheet — Earth",
      url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html",
    },
  },
  {
    id: "netuno",
    namePt: "Netuno",
    category: "planeta",
    diameterKm: 49244,
    status: "medido",
    colorToken: COSMOS_COLORS.lineStrong,
    rimToken: COSMOS_COLORS.coldData,
    notePt: "Gigante de gelo mais externo do Sistema Solar (~3,86× a Terra).",
    source: {
      name: "NASA Planetary Fact Sheet — Neptune",
      url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/neptunefact.html",
    },
  },
  {
    id: "jupiter",
    namePt: "Júpiter",
    category: "planeta",
    diameterKm: 139820,
    status: "medido",
    colorToken: COSMOS_COLORS.sunGold,
    rimToken: COSMOS_COLORS.ignition,
    notePt: "Maior planeta do Sistema Solar (~10,97× o diâmetro da Terra).",
    source: {
      name: "NASA Planetary Fact Sheet — Jupiter",
      url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/jupiterfact.html",
    },
  },
  {
    id: "sol",
    namePt: "Sol",
    category: "estrela",
    diameterKm: 1392700,
    status: "medido",
    colorToken: COSMOS_COLORS.sunGold,
    rimToken: COSMOS_COLORS.cream,
    notePt:
      "Estrela anã amarela (G2V) que concentra ~99,86% da massa do Sistema Solar.",
    source: {
      name: "NASA Sun Fact Sheet",
      url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html",
    },
  },
  {
    id: "sirius-a",
    namePt: "Sirius A",
    category: "estrela",
    diameterKm: 2380000,
    status: "medido",
    colorToken: COSMOS_COLORS.cream,
    rimToken: COSMOS_COLORS.coldData,
    notePt: "Estrela mais brilhante do céu noturno (~1,71× o diâmetro solar).",
    source: {
      name: "ESA Gaia Mission — Stellar Catalog",
      url: "https://www.cosmos.esa.int/web/gaia",
    },
  },
  {
    id: "betelgeuse",
    namePt: "Betelgeuse",
    category: "estrela",
    diameterKm: 1060000000,
    status: "estimado",
    colorToken: COSMOS_COLORS.ignition,
    rimToken: COSMOS_COLORS.alert,
    notePt:
      "Supergigante vermelha variável (~760× o Sol; raio oscila conforme pulsações).",
    source: {
      name: "NASA Science — Betelgeuse",
      url: "https://science.nasa.gov/universe/stars/",
    },
  },
  {
    id: "vy-canis-majoris",
    namePt: "VY Canis Majoris",
    category: "estrela",
    diameterKm: 1975000000,
    status: "estimado",
    colorToken: COSMOS_COLORS.alert,
    rimToken: COSMOS_COLORS.ignition,
    notePt:
      "Hipergigante vermelha (~1.420× o diâmetro solar; incerteza elevada por envelope de poeira).",
    source: {
      name: "ESA / Hubble — VY Canis Majoris",
      url: "https://esahubble.org/",
    },
  },
];

export const SIZE_PRESETS: readonly SizePreset[] = [
  {
    id: "onibus-iss",
    label: "Ônibus × ISS",
    bodyAId: "onibus-escolar",
    bodyBId: "iss",
  },
  { id: "iss-bennu", label: "ISS × Bennu", bodyAId: "iss", bodyBId: "bennu" },
  { id: "terra-lua", label: "Terra × Lua", bodyAId: "terra", bodyBId: "lua" },
  {
    id: "terra-jupiter",
    label: "Terra × Júpiter",
    bodyAId: "terra",
    bodyBId: "jupiter",
  },
  { id: "terra-sol", label: "Terra × Sol", bodyAId: "terra", bodyBId: "sol" },
  {
    id: "sol-vy",
    label: "Sol × VY Canis Majoris",
    bodyAId: "sol",
    bodyBId: "vy-canis-majoris",
  },
  {
    id: "terra-vy",
    label: "Terra × VY Canis Majoris",
    bodyAId: "terra",
    bodyBId: "vy-canis-majoris",
  },
];

export const MIN_VISIBLE_RADIUS_PX = 1.5;

export function getCosmicSizeBodyById(id: string): CosmicSizeBody | null {
  return COSMIC_SIZE_BODIES.find((body) => body.id === id) ?? null;
}

export interface SizeComparisonResult {
  bodyA: CosmicSizeBody;
  bodyB: CosmicSizeBody;
  larger: CosmicSizeBody;
  smaller: CosmicSizeBody;
  diameterRatio: number;
  volumeRatio: number;
  radiusAPx: number;
  radiusBPx: number;
  rawSmallerRadiusPx: number;
  isSubPixelClamped: boolean;
  lightCrossingSecA: number;
  lightCrossingSecB: number;
}

export function compareCosmicSizes(
  idA: string,
  idB: string,
  maxRadiusPx = 128
): SizeComparisonResult {
  const bodyA = getCosmicSizeBodyById(idA) ?? COSMIC_SIZE_BODIES[5];
  const bodyB = getCosmicSizeBodyById(idB) ?? COSMIC_SIZE_BODIES[8];

  const larger = bodyA.diameterKm >= bodyB.diameterKm ? bodyA : bodyB;
  const smaller = bodyA.diameterKm >= bodyB.diameterKm ? bodyB : bodyA;
  const diameterRatio = larger.diameterKm / smaller.diameterKm;
  const volumeRatio = diameterRatio ** 3;

  const maxDiam = larger.diameterKm;
  const rawA = (bodyA.diameterKm / maxDiam) * maxRadiusPx;
  const rawB = (bodyB.diameterKm / maxDiam) * maxRadiusPx;
  const rawSmallerRadiusPx = Math.min(rawA, rawB);
  const isSubPixelClamped = rawSmallerRadiusPx < MIN_VISIBLE_RADIUS_PX;

  return {
    bodyA,
    bodyB,
    larger,
    smaller,
    diameterRatio,
    volumeRatio,
    radiusAPx: Math.max(MIN_VISIBLE_RADIUS_PX, rawA),
    radiusBPx: Math.max(MIN_VISIBLE_RADIUS_PX, rawB),
    rawSmallerRadiusPx,
    isSubPixelClamped,
    lightCrossingSecA: bodyA.diameterKm / SPEED_OF_LIGHT_KM_S,
    lightCrossingSecB: bodyB.diameterKm / SPEED_OF_LIGHT_KM_S,
  };
}

export function formatDiameterMetric(diameterKm: number): string {
  if (diameterKm < 1) {
    const meters = diameterKm * 1000;
    return `${meters.toLocaleString("pt-BR", { maximumFractionDigits: 0 })} m`;
  }
  if (diameterKm >= 1_000_000_000) {
    return `${(diameterKm / 1_000_000_000).toLocaleString("pt-BR", { maximumFractionDigits: 2 })} B km`;
  }
  if (diameterKm >= 1_000_000) {
    return `${(diameterKm / 1_000_000).toLocaleString("pt-BR", { maximumFractionDigits: 2 })} M km`;
  }
  return `${diameterKm.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} km`;
}

export function formatRatioMetric(value: number): string {
  if (!Number.isFinite(value)) return "—";
  if (value >= 1e9) {
    return `${(value / 1e9).toLocaleString("pt-BR", { maximumFractionDigits: 2 })} bilhões×`;
  }
  if (value >= 1e6) {
    return `${(value / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 2 })} milhões×`;
  }
  if (value >= 1000) {
    return `${value.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}×`;
  }
  return `${value.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}×`;
}

export function formatLightCrossingTime(seconds: number): string {
  if (seconds < 0.001) {
    return `${(seconds * 1_000_000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} µs`;
  }
  if (seconds < 1) {
    return `${(seconds * 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} ms`;
  }
  if (seconds < 60) {
    return `${seconds.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} s`;
  }
  const minutes = seconds / 60;
  if (minutes < 60) {
    return `${minutes.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} min`;
  }
  const hours = minutes / 60;
  return `${hours.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} h`;
}

const LOG_MIN = Math.log10(COSMIC_SIZE_BODIES[0].diameterKm);
const LOG_MAX = Math.log10(
  COSMIC_SIZE_BODIES[COSMIC_SIZE_BODIES.length - 1].diameterKm
);

export function computeLogScalePercent(diameterKm: number): number {
  const clamped = Math.min(Math.max(Math.log10(diameterKm), LOG_MIN), LOG_MAX);
  return ((clamped - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 100;
}

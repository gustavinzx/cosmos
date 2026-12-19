import type { CupolaBodyId } from "../nave/ship-graph.ts";
import { computePlanetHeliocentricPosition } from "../solar/ephemeris.ts";
import type { PlanetId } from "../solar/planets.ts";

export type UnifiedSolarMode = "orbital" | "foguete" | "orrery";

export const ORRERY_MIN_ISO_DATE = "1800-01-01";
export const ORRERY_MAX_ISO_DATE = "2050-12-31";

const PLANET_IDS: readonly PlanetId[] = [
  "mercurio",
  "venus",
  "terra",
  "marte",
  "jupiter",
  "saturno",
  "urano",
  "netuno",
];

/**
 * Converte o query param `?modo=...` em um dos 3 modos do motor único de Sistema Solar.
 */
export function parseSolarModeParam(
  raw: string | null | undefined
): UnifiedSolarMode {
  const normalized = (raw ?? "").trim().toLowerCase();
  if (normalized === "orbital") return "orbital";
  if (normalized === "orrery") return "orrery";
  return "foguete";
}

/**
 * Retorna a data atual no formato YYYY-MM-DD (UTC), limitada à janela JPL (1800–2050).
 */
export function getDefaultOrreryIsoDate(now = new Date()): string {
  const iso = now.toISOString().slice(0, 10);
  return clampOrreryIsoDate(iso);
}

/**
 * Valida e limita uma data ISO (YYYY-MM-DD) ao intervalo suportado pela Tabela 1 do NASA/JPL.
 */
export function clampOrreryIsoDate(raw: string | null | undefined): string {
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
    return "2026-01-01";
  }
  const clean = raw.trim();
  const parsed = new Date(`${clean}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return "2026-01-01";
  }
  if (clean < ORRERY_MIN_ISO_DATE) return ORRERY_MIN_ISO_DATE;
  if (clean > ORRERY_MAX_ISO_DATE) return ORRERY_MAX_ISO_DATE;
  return clean;
}

/**
 * Calcula os ângulos orbitais (em radianos) dos 8 planetas na data escolhida
 * usando as efemérides keplerianas oficiais do NASA/JPL (Tabela 1, 1800–2050).
 */
export function computeOrreryAnglesByBody(
  isoDate: string
): Partial<Record<CupolaBodyId, number>> {
  const safeIso = clampOrreryIsoDate(isoDate);
  const date = new Date(`${safeIso}T12:00:00Z`);
  const angles: Partial<Record<CupolaBodyId, number>> = { sol: 0 };

  for (const id of PLANET_IDS) {
    const pos = computePlanetHeliocentricPosition(id, date);
    // Converte longitude eclíptica J2000 (graus) para radianos no plano XZ da cena 3D.
    angles[id] = -(pos.longitudeDeg * Math.PI) / 180;
  }
  return angles;
}

export const SOLAR_MODE_META: Readonly<
  Record<
    UnifiedSolarMode,
    { label: string; shortLabel: string; description: string }
  >
> = {
  orbital: {
    label: "Visão Orbital",
    shortLabel: "Orbital",
    description: "Inspeção panorâmica dos planetas e órbitas em 3D",
  },
  foguete: {
    label: "Voo de Foguete",
    shortLabel: "Foguete",
    description: "Pilote a Space Shuttle NASA e pouse nos planetas",
  },
  orrery: {
    label: "Orrery · Data Real",
    shortLabel: "Orrery",
    description: "Posições heliocêntricas aproximadas NASA/JPL (1800–2050)",
  },
};

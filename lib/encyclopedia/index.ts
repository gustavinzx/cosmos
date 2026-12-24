import { getAllUniverseObjects } from "../universe/index.ts";
import { CONSTELLATIONS_88 } from "./data/constellations-88.ts";
import { MESSIER_110 } from "./data/messier-110.ts";
import { MOONS_AND_SMALL_BODIES } from "./data/moons-and-small-bodies.ts";
import { STARS_MISSIONS_TOPICS } from "./data/stars-missions-topics.ts";
import {
  EncyclopediaEntrySchema,
  M4_ACCESS_DATE,
  type EncyclopediaCategory,
  type EncyclopediaEntry,
} from "./schema.ts";

export * from "./schema.ts";

function mapCoreUniverseEntries(): EncyclopediaEntry[] {
  return getAllUniverseObjects().map((obj) => {
    const category: EncyclopediaCategory =
      obj.type === "galaxy"
        ? "galaxias"
        : obj.type === "moon"
          ? "luas"
          : obj.type === "small-body-region"
            ? "pequenos-corpos"
            : obj.type === "mission"
              ? "missoes"
              : "sistema-solar";

    const href =
      obj.type === "galaxy"
        ? `/universo/galaxias/${obj.slug}`
        : obj.type === "mission"
          ? "/universo/missoes"
          : `/universo/${obj.slug}`;

    const firstSource = obj.keyData[0]?.source ?? {
      name: "NASA Science",
      url: "https://science.nasa.gov/",
    };

    return {
      id: `core-${obj.id}`,
      slug: `core-${obj.slug}`,
      titlePt: obj.namePt,
      subtitle: obj.classificationLabel,
      category,
      contentClass:
        obj.type === "mission" ? "historia-espacial" : "fato-observado",
      summaryPt: obj.summary,
      keyMetric: obj.keyData[0]
        ? `${obj.keyData[0].label}: ${obj.keyData[0].value}`
        : obj.classificationLabel,
      source: firstSource,
      accessedAt: M4_ACCESS_DATE,
      href,
    };
  });
}

const RAW_ALL: readonly EncyclopediaEntry[] = [
  ...mapCoreUniverseEntries(),
  ...CONSTELLATIONS_88,
  ...MESSIER_110,
  ...MOONS_AND_SMALL_BODIES,
  ...STARS_MISSIONS_TOPICS,
];

// Validação de integridade em tempo de carga (garante zero verbetes sem fonte HTTPS ou IDs duplicados)
const seenIds = new Set<string>();
const seenSlugs = new Set<string>();
const validationErrors: string[] = [];

for (const entry of RAW_ALL) {
  const parsed = EncyclopediaEntrySchema.safeParse(entry);
  if (!parsed.success) {
    validationErrors.push(`${entry.id}: ${parsed.error.message}`);
  }
  if (seenIds.has(entry.id)) {
    validationErrors.push(`ID duplicado: ${entry.id}`);
  }
  seenIds.add(entry.id);
  if (seenSlugs.has(entry.slug)) {
    validationErrors.push(`Slug duplicado: ${entry.slug}`);
  }
  seenSlugs.add(entry.slug);
}

if (validationErrors.length > 0) {
  throw new Error(
    `Enciclopédia expandida inválida:\n- ${validationErrors.join("\n- ")}`
  );
}

export const ENCYCLOPEDIA_ENTRIES: readonly EncyclopediaEntry[] = RAW_ALL;

const ENCYCLOPEDIA_BY_SLUG = new Map<string, EncyclopediaEntry>(
  ENCYCLOPEDIA_ENTRIES.map((entry) => [entry.slug, entry])
);

export function getEncyclopediaEntryBySlug(
  slug: string
): EncyclopediaEntry | null {
  return ENCYCLOPEDIA_BY_SLUG.get(slug) ?? null;
}

export function getEncyclopediaEntriesByCategory(
  category: EncyclopediaCategory
): EncyclopediaEntry[] {
  return ENCYCLOPEDIA_ENTRIES.filter((entry) => entry.category === category);
}

/**
 * Seleciona verbetes relacionados de forma determinística (sem `Math.random()`)
 * a partir da posição circular do verbete dentro da própria categoria.
 */
export function getRelatedEncyclopediaEntries(
  entry: EncyclopediaEntry,
  limit = 6
): EncyclopediaEntry[] {
  const pool = getEncyclopediaEntriesByCategory(entry.category);
  if (pool.length <= 1 || limit <= 0) return [];

  const idx = pool.findIndex((item) => item.id === entry.id);
  const start = idx >= 0 ? idx + 1 : 0;
  const maxItems = Math.min(limit, pool.length - 1);
  const related: EncyclopediaEntry[] = [];

  for (let offset = 0; offset < maxItems; offset += 1) {
    const candidate = pool[(start + offset) % pool.length];
    if (candidate && candidate.id !== entry.id) {
      related.push(candidate);
    }
  }

  return related;
}

export function getEncyclopediaStats() {
  const byCategory: Partial<Record<EncyclopediaCategory, number>> = {};
  for (const e of ENCYCLOPEDIA_ENTRIES) {
    byCategory[e.category] = (byCategory[e.category] ?? 0) + 1;
  }
  return {
    total: ENCYCLOPEDIA_ENTRIES.length,
    byCategory,
  };
}

export function searchEncyclopedia(
  query: string,
  category: EncyclopediaCategory | "all" = "all"
): EncyclopediaEntry[] {
  const q = query
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  return ENCYCLOPEDIA_ENTRIES.filter((entry) => {
    if (category !== "all" && entry.category !== category) return false;
    if (!q) return true;
    const hay =
      `${entry.titlePt} ${entry.subtitle} ${entry.summaryPt} ${entry.keyMetric}`
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
    return hay.includes(q);
  });
}

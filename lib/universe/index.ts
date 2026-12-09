import { DWARF_PLANETS_AND_REGIONS } from "./data/dwarf-planets-and-regions.ts";
import { GALAXIES } from "./data/galaxies.ts";
import { MOONS } from "./data/moons.ts";
import { SUN_AND_PLANETS } from "./data/sun-and-planets.ts";
import { MISSIONS } from "./missions.ts";
import {
  validateUniverseCatalog,
  type UniverseObject,
  type UniverseObjectType,
} from "./schema.ts";

export * from "./schema.ts";

export const UNIVERSE_OBJECTS: readonly UniverseObject[] = [
  ...SUN_AND_PLANETS,
  ...MOONS,
  ...DWARF_PLANETS_AND_REGIONS,
  ...GALAXIES,
  ...MISSIONS,
].sort((a, b) => a.scaleOrder - b.scaleOrder);

// Validação estrutural executada no carregamento do módulo (build e runtime):
// impede que qualquer fato sem fonte HTTPS ou mídia sem crédito/licença passe despercebido.
const validation = validateUniverseCatalog(UNIVERSE_OBJECTS);
if (!validation.valid) {
  throw new Error(
    `Base de conhecimento do universo inválida:\n- ${validation.errors.join("\n- ")}`
  );
}

const BY_ID = new Map<string, UniverseObject>(
  UNIVERSE_OBJECTS.map((item) => [item.id, item])
);
const BY_SLUG = new Map<string, UniverseObject>(
  UNIVERSE_OBJECTS.map((item) => [item.slug, item])
);

export const UNIVERSE_TYPE_LABELS: Record<UniverseObjectType, string> = {
  star: "Estrela",
  planet: "Planetas",
  "dwarf-planet": "Planetas anões",
  moon: "Luas principais",
  "small-body-region": "Regiões de pequenos corpos",
  galaxy: "Galáxias",
  "exoplanet-system": "Sistemas de exoplanetas",
  mission: "Missões espaciais",
};

export const UNIVERSE_TYPE_SINGULAR: Record<UniverseObjectType, string> = {
  star: "Estrela",
  planet: "Planeta",
  "dwarf-planet": "Planeta anão",
  moon: "Lua",
  "small-body-region": "Região de pequenos corpos",
  galaxy: "Galáxia",
  "exoplanet-system": "Sistema de exoplanetas",
  mission: "Missão espacial",
};

export function getAllUniverseObjects(): readonly UniverseObject[] {
  return UNIVERSE_OBJECTS;
}

export function getUniverseObjectById(id: string): UniverseObject | null {
  return BY_ID.get(id) ?? null;
}

export function getUniverseObjectBySlug(slug: string): UniverseObject | null {
  return BY_SLUG.get(slug.trim().toLowerCase()) ?? null;
}

export function getUniverseObjectsByType(
  type: UniverseObjectType
): UniverseObject[] {
  return UNIVERSE_OBJECTS.filter((item) => item.type === type);
}

export function getChildUniverseObjects(parentId: string): UniverseObject[] {
  return UNIVERSE_OBJECTS.filter((item) => item.parentId === parentId);
}

export function getRelatedUniverseObjects(
  obj: UniverseObject
): UniverseObject[] {
  const seen = new Set<string>([obj.id]);
  const list: UniverseObject[] = [];

  for (const relId of obj.relatedIds) {
    const found = BY_ID.get(relId);
    if (found && !seen.has(found.id)) {
      seen.add(found.id);
      list.push(found);
    }
  }

  return list;
}

export function getUniverseStats() {
  const totalObjects = UNIVERSE_OBJECTS.length;
  const totalFacts = UNIVERSE_OBJECTS.reduce(
    (sum, item) => sum + item.facts.length,
    0
  );
  const byType: Partial<Record<UniverseObjectType, number>> = {};
  for (const item of UNIVERSE_OBJECTS) {
    byType[item.type] = (byType[item.type] ?? 0) + 1;
  }
  return { totalObjects, totalFacts, byType };
}

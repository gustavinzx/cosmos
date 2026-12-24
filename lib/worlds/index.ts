import type { CosmicDestinationSpec } from "../game/universe-destinations.ts";
import { ENCELADO_WORLD } from "./planets/encelado.ts";
import { EUROPA_WORLD } from "./planets/europa.ts";
import { GANIMEDES_WORLD } from "./planets/ganimedes.ts";
import { IO_WORLD } from "./planets/io.ts";
import { JUPITER_WORLD } from "./planets/jupiter.ts";
import { LUA_WORLD } from "./planets/lua.ts";
import { MARTE_WORLD } from "./planets/marte.ts";
import { MERCURIO_WORLD } from "./planets/mercurio.ts";
import { NETUNO_WORLD } from "./planets/netuno.ts";
import { PLUTAO_WORLD } from "./planets/plutao.ts";
import { SATURNO_WORLD } from "./planets/saturno.ts";
import { SOL_WORLD } from "./planets/sol.ts";
import { TERRA_WORLD } from "./planets/terra.ts";
import { TITA_WORLD } from "./planets/tita.ts";
import { TRITAO_WORLD } from "./planets/tritao.ts";
import { URANO_WORLD } from "./planets/urano.ts";
import { VENUS_WORLD } from "./planets/venus.ts";
import type { WorldProfile } from "./schema.ts";

export * from "./schema.ts";

export const WORLD_MISSIONS_STORAGE_KEY = "cosmos:world-missions-v1";
export const WORLD_COLLECTIBLES_STORAGE_KEY = "cosmos:world-collectibles-v1";
export const WORLD_EGGS_STORAGE_KEY = "cosmos:world-eggs-v1";
export const WORLD_PROGRESS_EVENT = "cosmos:world-progress-updated";

export const ALL_WORLD_PROFILES: readonly WorldProfile[] = [
  SOL_WORLD,
  MERCURIO_WORLD,
  VENUS_WORLD,
  TERRA_WORLD,
  LUA_WORLD,
  MARTE_WORLD,
  JUPITER_WORLD,
  IO_WORLD,
  EUROPA_WORLD,
  GANIMEDES_WORLD,
  SATURNO_WORLD,
  TITA_WORLD,
  ENCELADO_WORLD,
  URANO_WORLD,
  NETUNO_WORLD,
  TRITAO_WORLD,
  PLUTAO_WORLD,
];

const WORLD_BY_ID = new Map<string, WorldProfile>(
  ALL_WORLD_PROFILES.map((w) => [w.id, w])
);

export function getWorldProfileById(id: string): WorldProfile | undefined {
  return WORLD_BY_ID.get(id);
}

export function getLandingMoonProfiles(worldId: string): WorldProfile[] {
  const parent = WORLD_BY_ID.get(worldId);
  if (!parent?.landingMoons?.length) return [];
  return parent.landingMoons
    .map((mId) => WORLD_BY_ID.get(mId))
    .filter((w): w is WorldProfile => Boolean(w));
}

/**
 * Converte perfis S4 (especialmente luas e Plutão que não estão em SOLAR_DESTINATIONS)
 * em um `CosmicDestinationSpec` jogável no motor 3D de superfície/descida atmosférica.
 */
export function buildWorldCosmicDestination(
  worldId: string
): CosmicDestinationSpec | null {
  const world = WORLD_BY_ID.get(worldId);
  if (!world) return null;

  const isGasDeck =
    world.surfaceMode === "atmospheric-descent" ||
    world.surfaceMode === "solar-flyby";
  const canLand = world.surfaceMode !== "solar-flyby";

  return {
    id: world.id,
    sector: "sistema-solar",
    namePt: world.namePt,
    classificationLabel: world.surfaceModeLabelPt,
    distanceLabel: world.environment.atmosphereLabel,
    summary: world.uniqueCard.summaryPt,
    canLandOnSurface: canLand,
    gravityRatio: world.environment.gravityRatio,
    spacePos: [0, 0, 0],
    visualRadius: 1.5,
    bodyColorHex: world.environment.groundHex,
    bodySecondaryHex: world.environment.horizonHex,
    surfaceTheme: {
      skyHex: world.environment.skyHex,
      horizonHex: world.environment.horizonHex,
      groundHex: world.environment.groundHex,
      craterHex: world.environment.craterHex,
      rockHex: world.environment.rockHex,
      accentHex: world.environment.accentHex,
      hasWater: world.environment.hasWater,
      hasLava: world.environment.hasLava,
      hasRingsInSky: world.environment.hasRingsInSky,
      hasIceCrystals: world.environment.hasIceCrystals,
      isGasDeck,
    },
    keyMetrics: [
      {
        label: "Gravidade",
        value: `${world.environment.gravityMs2.toFixed(2).replace(".", ",")} m/s²`,
      },
      { label: "Temperatura", value: world.environment.temperatureRangePt },
      { label: "Perigo", value: world.hazard.namePt },
      { label: "Modo", value: world.surfaceModeLabelPt },
    ],
    facts: world.uniqueCard.highlightsPt.map((h) => ({
      text: h,
      sourceName: world.uniqueCard.sourceName,
      sourceUrl: world.uniqueCard.sourceUrl,
    })),
    encyclopediaHref: `/universo/${world.slug}`,
  };
}

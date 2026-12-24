import type { S3MinigameId } from "../study/minigame-contract.ts";

export type WorldSurfaceMode =
  "solid-surface" | "moon-surface" | "atmospheric-descent" | "solar-flyby";

export type WorldTerrainStyle =
  | "solar-corona"
  | "cratered-polar-ice"
  | "volcanic-clouds"
  | "biosphere-aurora"
  | "apollo-mare"
  | "martian-canyon"
  | "gas-descent"
  | "sulfur-volcanoes"
  | "cryo-ice-fractures"
  | "magnetosphere-ice"
  | "methane-lakes"
  | "cryo-plumes"
  | "tilted-ice-giant"
  | "supersonic-blue-giant"
  | "nitrogen-geysers"
  | "nitrogen-heart";

export interface WorldEnvironmentSpec {
  skyHex: string;
  horizonHex: string;
  groundHex: string;
  craterHex: string;
  rockHex: string;
  accentHex: string;
  lightingTintHex: string;
  lightingIntensity: number;
  atmosphereLabel: string;
  temperatureRangePt: string;
  gravityMs2: number;
  gravityRatio: number;
  terrainStyle: WorldTerrainStyle;
  hasWater?: boolean;
  hasLava?: boolean;
  hasRingsInSky?: boolean;
  hasIceCrystals?: boolean;
  hasAurora?: boolean;
  hasDustStorm?: boolean;
  hasPlumes?: boolean;
  hasMethaneLakes?: boolean;
  hasNitrogenHeart?: boolean;
  hasLaserReflector?: boolean;
  parentPlanetInSkyHex?: string;
}

export interface WorldHazardSpec {
  id: string;
  namePt: string;
  severity: "moderado" | "alto" | "extremo";
  metricLabel: string;
  descriptionPt: string;
  mitigationTipPt: string;
  sourceName: string;
  sourceUrl: string;
}

export interface WorldMissionSpec {
  id: string;
  titlePt: string;
  objectivePt: string;
  actionLabelPt: string;
  xpReward: number;
  factUnlockedPt: string;
  sourceName: string;
  sourceUrl: string;
}

export interface WorldCollectibleSpec {
  id: string;
  namePt: string;
  descriptionPt: string;
  scientificNotePt: string;
  sourceName: string;
  sourceUrl: string;
}

export interface WorldEasterEggSpec {
  id: string;
  titlePt: string;
  hintPt: string;
  revealPt: string;
  sourceName: string;
  sourceUrl: string;
}

export interface WorldTimelineMilestone {
  year: number;
  missionName: string;
  agency: string;
  milestonePt: string;
  sourceName: string;
  sourceUrl: string;
}

export interface WorldUniqueCard {
  headlinePt: string;
  summaryPt: string;
  highlightsPt: readonly string[];
  sourceName: string;
  sourceUrl: string;
}

export interface WorldProfile {
  id: string;
  slug: string;
  namePt: string;
  parentWorldId?: string;
  surfaceMode: WorldSurfaceMode;
  surfaceModeLabelPt: string;
  landingMoons?: readonly string[];
  recommendedMinigameId: S3MinigameId;
  environment: WorldEnvironmentSpec;
  hazard: WorldHazardSpec;
  uniqueCard: WorldUniqueCard;
  missions: readonly WorldMissionSpec[];
  collectible: WorldCollectibleSpec;
  easterEgg: WorldEasterEggSpec;
  timeline: readonly WorldTimelineMilestone[];
}

const GAS_AND_STAR_IDS = new Set([
  "sol",
  "jupiter",
  "saturno",
  "urano",
  "netuno",
]);

export function validateWorldProfile(profile: WorldProfile): string[] {
  const errors: string[] = [];
  const checkUrl = (url: string, label: string) => {
    if (!url.startsWith("https://")) {
      errors.push(`${profile.id}: ${label} sem URL HTTPS (${url})`);
    }
  };

  if (GAS_AND_STAR_IDS.has(profile.id)) {
    if (
      profile.surfaceMode === "solid-surface" ||
      profile.surfaceMode === "moon-surface"
    ) {
      errors.push(
        `${profile.id}: gigante gasoso/estrela não pode ter superfície sólida.`
      );
    }
  }

  if (profile.missions.length < 3 || profile.missions.length > 5) {
    errors.push(
      `${profile.id}: deve ter entre 3 e 5 missões (encontradas ${profile.missions.length}).`
    );
  }
  if (profile.timeline.length < 2) {
    errors.push(`${profile.id}: deve ter ao menos 2 marcos na linha do tempo.`);
  }
  if (
    profile.environment.gravityMs2 <= 0 ||
    profile.environment.gravityRatio <= 0
  ) {
    errors.push(`${profile.id}: gravidade deve ser positiva.`);
  }
  if (profile.uniqueCard.highlightsPt.length < 2) {
    errors.push(
      `${profile.id}: quadro 'O que o torna único' precisa de >= 2 destaques.`
    );
  }

  checkUrl(profile.hazard.sourceUrl, "hazard");
  checkUrl(profile.uniqueCard.sourceUrl, "uniqueCard");
  checkUrl(profile.collectible.sourceUrl, "collectible");
  checkUrl(profile.easterEgg.sourceUrl, "easterEgg");
  for (const m of profile.missions) checkUrl(m.sourceUrl, `mission:${m.id}`);
  for (const t of profile.timeline)
    checkUrl(t.sourceUrl, `timeline:${t.missionName}`);

  return errors;
}

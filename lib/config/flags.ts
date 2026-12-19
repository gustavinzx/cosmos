/**
 * Feature flags do Cosmos (v1.0 Bloco 1).
 * Podem ser controladas em tempo de build/execução por variáveis
 * `NEXT_PUBLIC_FLAG_<UPPER_SNAKE>` com valores "1", "true", "0" ou "false".
 */

export type CosmosFeatureFlag =
  | "privateTelemetryV1"
  | "accessibilitySuiteV1"
  | "publicEncyclopediaV1"
  | "expeditionsV1"
  | "rocketBuilderV1"
  | "deepZoomV1"
  | "liveSkyV1";

export const DEFAULT_FEATURE_FLAGS: Record<CosmosFeatureFlag, boolean> = {
  privateTelemetryV1: true,
  accessibilitySuiteV1: true,
  publicEncyclopediaV1: true,
  expeditionsV1: true,
  rocketBuilderV1: true,
  deepZoomV1: true,
  liveSkyV1: true,
};

const FLAG_ENV_KEYS: Record<CosmosFeatureFlag, string> = {
  privateTelemetryV1: "NEXT_PUBLIC_FLAG_PRIVATE_TELEMETRY_V1",
  accessibilitySuiteV1: "NEXT_PUBLIC_FLAG_ACCESSIBILITY_SUITE_V1",
  publicEncyclopediaV1: "NEXT_PUBLIC_FLAG_PUBLIC_ENCYCLOPEDIA_V1",
  expeditionsV1: "NEXT_PUBLIC_FLAG_EXPEDITIONS_V1",
  rocketBuilderV1: "NEXT_PUBLIC_FLAG_ROCKET_BUILDER_V1",
  deepZoomV1: "NEXT_PUBLIC_FLAG_DEEP_ZOOM_V1",
  liveSkyV1: "NEXT_PUBLIC_FLAG_LIVE_SKY_V1",
};

function parseBooleanOverride(raw: string | undefined): boolean | null {
  if (!raw) return null;
  const norm = raw.trim().toLowerCase();
  if (norm === "1" || norm === "true") return true;
  if (norm === "0" || norm === "false") return false;
  return null;
}

export function isFeatureEnabled(
  flag: CosmosFeatureFlag,
  envRecord: Record<string, string | undefined> = typeof process !== "undefined"
    ? process.env
    : {}
): boolean {
  const envKey = FLAG_ENV_KEYS[flag];
  const override = parseBooleanOverride(envRecord[envKey]);
  if (override !== null) return override;
  return DEFAULT_FEATURE_FLAGS[flag];
}

/**
 * Preferências de acessibilidade locais do Cosmos (v1.0 Bloco 1).
 * Salvas apenas no navegador do usuário (localStorage), sem envio a servidores.
 */

export type ColorVisionMode =
  "normal" | "protanopia" | "deuteranopia" | "tritanopia";

export interface AccessibilityPreferences {
  dyslexiaFriendly: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
  colorVision: ColorVisionMode;
}

export const A11Y_STORAGE_KEY = "cosmos:a11y-v1";

export const DEFAULT_A11Y_PREFERENCES: AccessibilityPreferences = {
  dyslexiaFriendly: false,
  highContrast: false,
  reduceMotion: false,
  colorVision: "normal",
};

const VALID_VISION_MODES = new Set<ColorVisionMode>([
  "normal",
  "protanopia",
  "deuteranopia",
  "tritanopia",
]);

export function parseAccessibilityPreferences(
  raw: string | null
): AccessibilityPreferences {
  if (!raw) return DEFAULT_A11Y_PREFERENCES;
  try {
    const parsed = JSON.parse(raw) as Partial<AccessibilityPreferences> | null;
    if (!parsed || typeof parsed !== "object") return DEFAULT_A11Y_PREFERENCES;
    const vision =
      typeof parsed.colorVision === "string" &&
      VALID_VISION_MODES.has(parsed.colorVision as ColorVisionMode)
        ? (parsed.colorVision as ColorVisionMode)
        : "normal";
    return {
      dyslexiaFriendly: Boolean(parsed.dyslexiaFriendly),
      highContrast: Boolean(parsed.highContrast),
      reduceMotion: Boolean(parsed.reduceMotion),
      colorVision: vision,
    };
  } catch {
    return DEFAULT_A11Y_PREFERENCES;
  }
}

export function countActiveA11yModes(prefs: AccessibilityPreferences): number {
  let count = 0;
  if (prefs.dyslexiaFriendly) count += 1;
  if (prefs.highContrast) count += 1;
  if (prefs.reduceMotion) count += 1;
  if (prefs.colorVision !== "normal") count += 1;
  return count;
}

export const COLOR_VISION_OPTIONS: readonly {
  id: ColorVisionMode;
  label: string;
}[] = [
  { id: "normal", label: "Padrão" },
  { id: "protanopia", label: "Protanopia" },
  { id: "deuteranopia", label: "Deuteranopia" },
  { id: "tritanopia", label: "Tritanopia" },
];

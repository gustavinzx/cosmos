/**
 * Cosmos — Fonte Única da Verdade de Design Tokens (v3 — Direção "Embarque").
 *
 * Espelha integralmente o documento `DESIGN.md` v3:
 * - Paleta com contraste WCAG 2.1 AA/AAA validado (ver `lib/design/tokens.test.ts`);
 * - Tipografia, raios, escala de espaçamento 4/8 px, larguras máximas, `z-index` e movimento;
 * - Verificado em `app/` e `components/` pelo script `npm run check:tokens`.
 */

export const COSMOS_COLORS = {
  /** Fundo principal ("Noite") */
  night: "#0B0A1F",
  /** Painéis, tabelas e barras estruturais */
  surface: "#13122B",
  /** Elevação discreta em hover / linha selecionada */
  elevated: "#1B193B",
  /** Divisórias e bordas estruturais de 1px */
  line: "#2A2850",
  /** Contorno de hover / foco estrutural */
  lineStrong: "#3E3B70",
  /** Texto principal */
  text: "#F4F2FB",
  /** Texto secundário e legendas */
  textMuted: "#B5B1CC",
  /** Acento único da interface ("Ignição") — sempre texto `#0B0A1F` em botão sólido */
  ignition: "#FF7A4D",
  /** Estado hover do acento Ignição */
  ignitionHover: "#FF916B",
  /** Exclusivo para gráficos e valores de baixa temperatura / distância (nunca em links ou rótulos) */
  coldData: "#7DD3FC",
  /** Estado positivo / nominal */
  success: "#4ADE80",
  /** Estado crítico / erro / PHA */
  alert: "#F87171",
  /** Estado de atenção / intermediário */
  warning: "#FACC15",
} as const;

/** Gradientes permitidos exclusivamente DENTRO das cenas 3D (nunca na interface HTML). */
export const COSMOS_SCENE_PALETTE = {
  duskZenith: "#0B0A1F",
  duskIndigo: "#121036",
  duskMagenta: "#5B235D",
  duskCoral: "#E86B58",
  terrainDark: "#24193A",
  terrainLit: "#6E3A53",
  exhaustCore: "#FFF4D6",
  exhaustFlame: "#FF7A4D",
} as const;

export const COSMOS_TYPOGRAPHY = {
  /** Conjunto principal (validado via specimen PT-BR no Estágio H1) */
  primary: {
    display: "Unbounded",
    sans: "DM Sans",
    mono: "JetBrains Mono",
  },
  /** Conjunto alternativo caso Unbounded apresente problemas de acentuação em PT-BR */
  alternative: {
    display: "Sora",
    sans: "Inter",
    mono: "IBM Plex Mono",
  },
  cssVars: {
    display: "var(--font-display)",
    sans: "var(--font-sans)",
    mono: "var(--font-mono)",
  },
  scale: {
    display: {
      min: "2.5rem",
      max: "4.5rem",
      lineHeight: 1.04,
      tracking: "-0.03em",
    },
    h1: { min: "1.875rem", max: "3rem", lineHeight: 1.1, tracking: "-0.025em" },
    h2: { min: "1.375rem", max: "2rem", lineHeight: 1.18, tracking: "-0.02em" },
    h3: {
      min: "1.0625rem",
      max: "1.25rem",
      lineHeight: 1.3,
      tracking: "-0.01em",
    },
    lead: { min: "1.0625rem", max: "1.125rem", lineHeight: 1.6, tracking: "0" },
    body: { min: "0.9375rem", max: "1rem", lineHeight: 1.65, tracking: "0" },
    telemetry: {
      min: "1rem",
      max: "1.375rem",
      lineHeight: 1.2,
      tracking: "-0.02em",
    },
    meta: {
      min: "0.75rem",
      max: "0.75rem",
      lineHeight: 1.45,
      tracking: "0.02em",
    },
  },
} as const;

export const COSMOS_RADII = {
  none: "0px",
  /** Etiquetas técnicas estritamente funcionais (ex.: PHA, Conceito artístico) */
  tag: "4px",
  /** Botões, inputs, selects e abas */
  control: "10px",
  /** Painéis, tabelas emolduradas e modais */
  panel: "12px",
  /** Reservado estritamente a elementos geométricos circulares (ex.: avatares/pontos de gráfico) */
  circle: "9999px",
} as const;

/** Escala estrita de espaçamento 4/8 px (em pixels e rem). */
export const COSMOS_SPACING = {
  1: "4px",
  2: "8px",
  3: "12px",
  4: "16px",
  6: "24px",
  8: "32px",
  12: "48px",
  16: "64px",
  20: "80px",
  24: "96px",
} as const;

export const COSMOS_LAYOUT = {
  columns: 12,
  contentMaxWidth: "1200px",
  textMaxWidth: "720px",
  gutterMobile: "16px",
  gutterTablet: "24px",
  gutterDesktop: "32px",
  navbarHeight: "64px",
} as const;

/** Hierarquia única de `z-index` para eliminar sobreposições entre Starfield, Canvas, `<Html>`, HUD e Navbar. */
export const COSMOS_Z_INDEX = {
  starfield: 0,
  sceneCanvas: 1,
  content: 10,
  /** Limite máximo obrigatório para `zIndexRange={[COSMOS_Z_INDEX.sceneHtmlMax, 0]}` em `<Html>` do drei */
  sceneHtmlMax: 15,
  hud: 20,
  panel: 30,
  navbar: 40,
  drawer: 50,
  skipLink: 60,
  reticle: 65,
  travelOverlay: 70,
} as const;

export const COSMOS_MOTION = {
  durationMs: {
    fast: 140,
    line: 220,
    normal: 240,
    page: 280,
    reveal: 320,
    travel: 950,
    launchShort: 2000,
    launchFull: 9000,
  },
  durationSec: {
    fast: 0.14,
    line: 0.22,
    normal: 0.24,
    page: 0.28,
    reveal: 0.32,
    travel: 0.95,
  },
  easing: {
    standard: [0.22, 1, 0.36, 1] as const,
    exit: [0.16, 1, 0.3, 1] as const,
  },
  maxOffsetPx: 10,
} as const;

export const COSMOS_IMAGE_TREATMENT = {
  aspectRatios: {
    featured: "16 / 9",
    editorial: "4 / 3",
    portrait: "1 / 1",
  },
  /** Véu índigo discreto nas sombras para harmonizar acervos heterogêneos (NASA, ESA, Hubble) */
  shadowVeil: "rgba(11, 10, 31, 0.22)",
  artistConceptBadge: "Conceito artístico",
} as const;

export const COSMOS_DESIGN_TOKENS = {
  version: "3.0.0",
  codename: "Embarque",
  colors: COSMOS_COLORS,
  scenePalette: COSMOS_SCENE_PALETTE,
  typography: COSMOS_TYPOGRAPHY,
  radii: COSMOS_RADII,
  spacing: COSMOS_SPACING,
  layout: COSMOS_LAYOUT,
  zIndex: COSMOS_Z_INDEX,
  motion: COSMOS_MOTION,
  imageTreatment: COSMOS_IMAGE_TREATMENT,
} as const;

/** Converte `#RRGGBB` para luminância relativa segundo WCAG 2.1. */
export function getRelativeLuminance(hex: string): number {
  const clean = hex.replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`Cor hexadecimal inválida para cálculo WCAG: "${hex}"`);
  }
  const channels = [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ].map((v) => {
    const srgb = v / 255;
    return srgb <= 0.03928
      ? srgb / 12.92
      : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

/** Calcula a razão de contraste WCAG 2.1 entre duas cores `#RRGGBB`. */
export function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = getRelativeLuminance(hexA);
  const l2 = getRelativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

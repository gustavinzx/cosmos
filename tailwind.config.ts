import type { Config } from "tailwindcss";
import {
  COSMOS_COLORS,
  COSMOS_LAYOUT,
  COSMOS_RADII,
} from "./lib/design/tokens";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cosmos: {
          bg: COSMOS_COLORS.night,
          night: COSMOS_COLORS.night,
          "bg-alt": COSMOS_COLORS.surface,
          surface: COSMOS_COLORS.surface,
          elevated: COSMOS_COLORS.elevated,
          border: COSMOS_COLORS.line,
          line: COSMOS_COLORS.line,
          "border-strong": COSMOS_COLORS.lineStrong,
          text: COSMOS_COLORS.text,
          "text-muted": COSMOS_COLORS.textMuted,
          "text-subtle": COSMOS_COLORS.textMuted,
          accent: COSMOS_COLORS.ignition,
          ignition: COSMOS_COLORS.ignition,
          "accent-hover": COSMOS_COLORS.ignitionHover,
          cta: COSMOS_COLORS.ignition,
          "cta-hover": COSMOS_COLORS.ignitionHover,
          cold: COSMOS_COLORS.coldData,
          ink: COSMOS_COLORS.ink,
          cream: COSMOS_COLORS.cream,
          gold: COSMOS_COLORS.sunGold,
          success: COSMOS_COLORS.success,
          danger: COSMOS_COLORS.alert,
          alert: COSMOS_COLORS.alert,
          warning: COSMOS_COLORS.warning,
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      maxWidth: {
        content: COSMOS_LAYOUT.contentMaxWidth,
        reading: COSMOS_LAYOUT.textMaxWidth,
      },
      spacing: {
        section: "5rem",
        "section-lg": "6rem",
        gutter: "1.5rem",
        navbar: COSMOS_LAYOUT.navbarHeight,
        card: "1.5rem",
      },
      borderRadius: {
        tag: COSMOS_RADII.tag,
        control: COSMOS_RADII.control,
        card: COSMOS_RADII.panel,
        panel: COSMOS_RADII.panel,
      },
    },
  },
  plugins: [],
};

export default config;

import type { Config } from "tailwindcss";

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
          bg: "#05070A",
          surface: "#0B0F15",
          elevated: "#121822",
          border: "#1E2630",
          "border-strong": "#2E3A49",
          text: "#EEF2F6",
          "text-muted": "#B7C2CD",
          "text-subtle": "#8A96A3",
          accent: "#F2A23A",
          "accent-hover": "#F7B459",
          ink: "#14110D",
          success: "#5CC98D",
          danger: "#EB6F70",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "Georgia", "serif"],
        serif: ["var(--font-sans)", "Georgia", "serif"],
        mono: [
          "var(--font-mono)",
          "ui-monospace",
          "SFMono-Regular",
          "monospace",
        ],
      },
      spacing: {
        section: "5.5rem",
        "section-lg": "7.5rem",
        gutter: "1.5rem",
        navbar: "4rem",
        card: "1.5rem",
      },
      borderRadius: {
        tag: "1px",
        control: "2px",
        card: "3px",
      },
      boxShadow: {
        "cosmos-nav": "0 12px 28px -18px rgba(0, 0, 0, 0.9)",
      },
    },
  },
  plugins: [],
};

export default config;

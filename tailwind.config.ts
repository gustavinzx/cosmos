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
          bg: "#07090D",
          surface: "#0E1117",
          elevated: "#161B24",
          border: "#232A36",
          "border-strong": "#384254",
          text: "#EEF2F6",
          "text-muted": "#9CA7B8",
          "text-subtle": "#7F8B9E",
          accent: "#E5953A",
          "accent-hover": "#F0A44E",
          success: "#5CC98D",
          danger: "#EB6F70",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: [
          "var(--font-mono)",
          "ui-monospace",
          "SFMono-Regular",
          "monospace",
        ],
      },
      spacing: {
        section: "5rem",
        "section-lg": "7rem",
        gutter: "1.5rem",
        navbar: "4rem",
        card: "1.5rem",
      },
      borderRadius: {
        tag: "2px",
        control: "4px",
        card: "6px",
      },
      boxShadow: {
        "cosmos-nav": "0 12px 28px -16px rgba(0, 0, 0, 0.85)",
      },
    },
  },
  plugins: [],
};

export default config;

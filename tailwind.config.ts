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
          bg: "#050912",
          "bg-alt": "#080F1C",
          surface: "#0D1727",
          elevated: "#111E30",
          deep: "#142C50",
          border: "rgba(148, 163, 184, 0.16)",
          "border-strong": "rgba(148, 163, 184, 0.3)",
          text: "#F1F5FC",
          "text-muted": "#9AAAC0",
          "text-subtle": "#6E829E",
          primary: "#3B8BFF",
          "primary-hover": "#5AA2FF",
          sky: "#73BFFF",
          cyan: "#42D9E8",
          "cyan-soft": "#247F96",
          accent: "#F5B84B",
          "accent-hover": "#F8CA74",
          ink: "#050912",
          success: "#3FD6A4",
          danger: "#F26D7D",
        },
      },
      fontFamily: {
        display: [
          "var(--font-display)",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"],
        serif: ["var(--font-sans)", "system-ui", "sans-serif"],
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
        tag: "6px",
        control: "10px",
        card: "16px",
      },
      boxShadow: {
        "cosmos-nav": "0 16px 40px -20px rgba(2, 6, 18, 0.92)",
        "cosmos-panel": "0 24px 64px -24px rgba(2, 6, 18, 0.88)",
        "cosmos-cta": "0 10px 30px -10px rgba(59, 139, 255, 0.55)",
      },
    },
  },
  plugins: [],
};

export default config;

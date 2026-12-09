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
          bg: "#071020",
          "bg-alt": "#0A1529",
          surface: "#0D1A31",
          elevated: "#122240",
          deep: "#162E56",
          border: "rgba(170, 198, 232, 0.14)",
          "border-strong": "rgba(170, 198, 232, 0.28)",
          text: "#F6F8FC",
          "text-muted": "#A1B2C8",
          "text-subtle": "#6E829E",
          primary: "#38D9F5",
          "primary-hover": "#6AE4FA",
          sky: "#73C8FF",
          cyan: "#38D9F5",
          "cyan-soft": "#247F96",
          accent: "#F5B84B",
          "accent-hover": "#F8CA74",
          ink: "#071020",
          success: "#3FD6A4",
          danger: "#F26D7D",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "Times New Roman", "serif"],
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"],
        serif: ["var(--font-display)", "Georgia", "serif"],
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

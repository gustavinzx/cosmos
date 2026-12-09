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
          bg: "#060A14",
          surface: "#0C1324",
          elevated: "#131D35",
          border: "#1E2D4A",
          "border-strong": "#304770",
          text: "#F0F5FF",
          "text-muted": "#A9BCD9",
          "text-subtle": "#7C93B8",
          cyan: "#5CE1E6",
          "cyan-soft": "#2B8A9C",
          accent: "#F4B860",
          "accent-hover": "#F8CA82",
          ink: "#060A14",
          success: "#4CE0A8",
          danger: "#F26D7D",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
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
        tag: "4px",
        control: "6px",
        card: "10px",
      },
      boxShadow: {
        "cosmos-nav": "0 14px 36px -18px rgba(2, 6, 18, 0.92)",
        "cosmos-panel": "0 20px 50px -24px rgba(2, 6, 18, 0.85)",
      },
    },
  },
  plugins: [],
};

export default config;

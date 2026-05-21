import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif"
        ]
      },
      colors: {
        paper: "rgb(var(--paper))",
        ink: "rgb(var(--ink))",
        "ink-muted": "rgb(var(--ink-muted))",
        "ink-faint": "rgb(var(--ink-faint))",
        rule: "rgb(var(--rule))",
        grain: "rgb(var(--grain))"
      }
    }
  },
  plugins: []
};

export default config;

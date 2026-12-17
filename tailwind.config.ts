import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        atelier: {
          bg: "#F8F9FA",
          surface: "#FFFFFF",
          muted: "#EEF2F6",
          border: "#E2E8F0",
          ink: "#0B1F3A",
          secondary: "#475569",
          accent: "#0B1F3A",
          "accent-hover": "#071529",
          copper: "#C5A059",
        },
        navy: {
          950: "#071529",
          900: "#0B1F3A",
          800: "#122B4D",
        },
        gold: {
          DEFAULT: "#C5A059",
          light: "#D4B475",
          dark: "#A88440",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        serif: [
          "Georgia",
          "Cambria",
          "Times New Roman",
          "Times",
          "serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
    },
  },
  plugins: [],
};

export default config;

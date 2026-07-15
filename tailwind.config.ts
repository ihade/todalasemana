import type { Config } from "tailwindcss";

// ------------------------------------------------------------------
// Sistema de diseño — BeneficioLocal
// Paleta: fondo neutro cálido muy sutil + acento índigo (marca) y
// acento coral (urgencia/flash), evitando el cliché "crema + terracota".
// Tipografía: Space Grotesk (display) + Inter (cuerpo) + IBM Plex Mono
// (precios, códigos, contadores) — combinación app-first, no editorial.
// ------------------------------------------------------------------

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#14171F",
          soft: "#3A3F4B",
        },
        muted: "#6B7280",
        surface: {
          DEFAULT: "#FFFFFF",
          soft: "#F5F5F7",
          raised: "#FFFFFF",
        },
        brand: {
          50: "#F1EEFE",
          100: "#E1DBFD",
          300: "#A691FA",
          500: "#5B3DF6", // primario — CTA, links, marca
          600: "#4527D1",
          700: "#361FA6",
        },
        flash: {
          DEFAULT: "#FF5A3C", // urgencia / promos flash
          soft: "#FFE7E1",
        },
        success: {
          DEFAULT: "#12B76A", // ahorro / descuento
          soft: "#DFF7EA",
        },
        category: {
          food: "#FFE8D9",
          leisure: "#E6E1FF",
          kids: "#FFF3BF",
          health: "#D9F5E7",
          other: "#E7ECF5",
        },
        border: "#E7E7EA",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        xl2: "1.25rem",
        card: "1rem",
      },
      boxShadow: {
        card: "0 1px 2px rgba(20,23,31,0.06), 0 8px 24px -12px rgba(20,23,31,0.12)",
        "card-hover": "0 4px 12px rgba(20,23,31,0.08), 0 16px 32px -12px rgba(20,23,31,0.18)",
      },
      keyframes: {
        "pulse-ring": {
          "0%": { transform: "scale(0.9)", opacity: "0.7" },
          "70%": { transform: "scale(1.4)", opacity: "0" },
          "100%": { transform: "scale(1.4)", opacity: "0" },
        },
      },
      animation: {
        "pulse-ring": "pulse-ring 2s cubic-bezier(0.2,0.6,0.4,1) infinite",
      },
    },
  },
  plugins: [],
};

export default config;

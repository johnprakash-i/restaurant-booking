import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#041212",
        mint: "#6de4c6",
        peach: "#ffb089",
        fog: "#d6f5ee"
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(255,255,255,0.08), 0 20px 45px rgba(18, 28, 29, 0.45)"
      },
      backdropBlur: {
        xs: "2px"
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        pulseSoft: {
          "0%,100%": { opacity: "0.45" },
          "50%": { opacity: "0.9" }
        }
      },
      animation: {
        rise: "rise 0.55s ease forwards",
        pulseSoft: "pulseSoft 2.4s ease infinite"
      }
    }
  },
  plugins: []
} satisfies Config;


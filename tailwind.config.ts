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
        obsidian: {
          950: "#070709",
          900: "#09090B",
          850: "#111115",
          800: "#18181D",
          700: "#222229",
        },
        metallic: {
          50: "#F4F4F5",
          100: "#ECECEF",
          200: "#E4E4E7",
          300: "#D4D4D8",
          400: "#A1A1AA",
          500: "#71717A",
          600: "#52525B",
          700: "#3F3F46",
          800: "#27272A",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        serif: ["var(--font-serif)", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "radial-vignette":
          "radial-gradient(ellipse at center, rgba(24,24,29,0.2) 0%, rgba(9,9,11,0.95) 78%)",
        "silver-sheen":
          "linear-gradient(135deg, rgba(244,244,245,0.12) 0%, rgba(161,161,170,0.03) 50%, rgba(244,244,245,0.08) 100%)",
      },
    },
  },
  plugins: [],
};

export default config;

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
        bg: "#FFF8F6",
        pink: {
          DEFAULT: "#E8899B",
          deep: "#C2566E",
        },
        ink: "#3B2A2E",
        accent: {
          gold: "#B8956A",
          sage: "#8FA89B",
        },
      },
      fontFamily: {
        serif: ["Lora", "Playfair Display", "serif"],
        sans: ["'Be Vietnam Pro'", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "4px",
        md: "6px",
        lg: "8px",
      },
    },
  },
  plugins: [],
};

export default config;

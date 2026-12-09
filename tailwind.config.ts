import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0c0c0e",
        asphalt: "#141418",
        paper: "#f4efe4",
        cream: "#fbf7ef",
        lemon: "#f5c400",
        flame: "#d01212",
        chrome: "#8b919a",
      },
      fontFamily: {
        display: ["var(--font-teko)", "Impact", "sans-serif"],
        sans: ["var(--font-outfit)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 0 rgba(12,12,14,0.06)",
      },
    },
  },
  plugins: [],
};

export default config;

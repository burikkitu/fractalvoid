import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      colors: {
        bg: "#050508",
        ink: { DEFAULT: "#e0e0f0", muted: "#7878a0", dim: "#3a3a58" },
        void: { cyan: "#00e8ff", magenta: "#ff0088", violet: "#7733ff", gold: "#ffaa00", green: "#00ff66" },
      },
    },
  },
  plugins: [],
};

export default config;

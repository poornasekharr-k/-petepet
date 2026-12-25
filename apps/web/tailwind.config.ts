import type { Config } from "tailwindcss";
import petepetPreset from "@petepet/config/tailwind/preset";

const config: Config = {
  presets: [petepetPreset],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;

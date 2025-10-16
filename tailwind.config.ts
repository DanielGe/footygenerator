import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./stories/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        pitch: {
          50: "#f2faf5",
          100: "#cfead9",
          200: "#9dd4b4",
          300: "#6abd8f",
          400: "#38a66a",
          500: "#1f8d51",
          600: "#186f40",
          700: "#11512f",
          800: "#0a331e",
          900: "#03150d"
        }
      }
    }
  },
  plugins: []
};

export default config;

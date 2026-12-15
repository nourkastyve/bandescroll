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
        paper: { DEFAULT: "#F4F1EA", cardboard: "#EAE5D9", white: "#FFFFFF" },
        ink: { DEFAULT: "#121212", muted: "#4A4843" },
        stamp: { red: "#D9381E", green: "#1B4D3E", ochre: "#E5A93C" },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        card: "3px 3px 0px #121212",
        frame: "6px 6px 0px #121212",
        cta: "3px 3px 0px #D9381E",
        press: "1px 1px 0px #121212",
      },
      borderRadius: {
        none: "0px",
        DEFAULT: "0px",
        sm: "0px",
        md: "0px",
        lg: "0px",
        xl: "0px",
        "2xl": "0px",
        full: "0px",
      },
    },
  },
  plugins: [],
};
export default config;

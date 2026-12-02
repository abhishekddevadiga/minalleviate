import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./data/**/*.{ts,tsx}",
    "./restructure-lp/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        azure: "#234654",
        // One step below azure, for the occasional band that has to carry more
        // weight than azure itself — the shoulder v2 landing page sets its
        // comparison table and its closing CTA here, against white and cream.
        "azure-deep": "#16303b",
        teal: "#33707e",
        lime: "#d2fba4",
        "lime-hover": "#bfec8e",
        ink: "#2c2c2c",
        charcoal: "#141414",
        cream: "#f7f5f0",
        "card-border": "#e3e0d5",
        "warm-border": "#e9ede2",
        body: "#5c6b70",
        muted: "#5f6f75",
        // Emergency red flags (cauda equina) must not look like the routine
        // "see a doctor" cards. Muted clay rather than a pure red so it still
        // sits inside the palette.
        alert: "#b0472f",
        "alert-tint": "#fdeee9",
        mint: "#e3eeea",
        "mint-2": "#e9efe9",
        footer: "#aebfc5",
        "topbar-text": "#c6d4d8",
      },
      fontFamily: {
        display: "var(--font-display)",
        sans: "var(--font-sans)",
      },
      maxWidth: {
        content: "1200px",
        wide: "1240px",
      },
      boxShadow: {
        card: "0 10px 30px rgba(35,70,84,.06)",
        "card-sm": "0 10px 26px rgba(35,70,84,.05)",
        "card-hover": "0 20px 44px rgba(35,70,84,.14)",
        float: "0 18px 40px rgba(0,0,0,.28)",
        hero: "0 30px 60px rgba(0,0,0,.35)",
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(.22,.61,.36,1)",
      },
    },
  },
  plugins: [],
};

export default config;

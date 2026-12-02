import localFont from "next/font/local";
import { Fraunces, Sora } from "next/font/google";

/**
 * Display serif = Fraunces (Google, OFL — free for commercial use), used in
 * italic for headings/accents. Body sans = Satoshi (Fontshare, free for
 * commercial use), kept local. Both are properly licensed for production.
 */
export const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

/**
 * Sora is the typeface of the replicated campaign landing pages
 * (components/landing-classic). It is deliberately NOT in `fontVariables`:
 * only those pages mount the variable, so the rest of the site never pays for
 * a font it does not use.
 */
export const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const satoshi = localFont({
  variable: "--font-satoshi",
  display: "swap",
  src: [
    { path: "../app/fonts/Satoshi-Regular.woff2", weight: "400", style: "normal" },
    { path: "../app/fonts/Satoshi-Medium.woff2", weight: "500", style: "normal" },
    { path: "../app/fonts/Satoshi-Bold.woff2", weight: "700 900", style: "normal" },
  ],
});

export const fontVariables = [fraunces.variable, satoshi.variable].join(" ");

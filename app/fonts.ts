import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";

/**
 * FONT TOKENS — swap any of these for another Google font (or next/font/local).
 * Keep the `variable` names: globals.css maps them to font-display / font-sans / font-mono.
 */
export const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export const sans = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-code",
  display: "swap",
});

export const fontVariables = `${serif.variable} ${sans.variable} ${mono.variable}`;

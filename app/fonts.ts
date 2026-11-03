import { Archivo, IBM_Plex_Mono, Mrs_Saint_Delafield } from "next/font/google";

/**
 * FONT TOKENS — swap any of these for another Google font (or next/font/local).
 * Keep the `variable` names: globals.css maps them to font-display / font-mono / font-script.
 */
export const display = Archivo({
  subsets: ["latin"],
  weight: "variable",
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex",
  display: "swap",
});

/** Handwritten face used by the intro loader signature. */
export const script = Mrs_Saint_Delafield({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-signature",
  display: "swap",
});

export const fontVariables = `${display.variable} ${mono.variable} ${script.variable}`;

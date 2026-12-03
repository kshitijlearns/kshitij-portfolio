import { Archivo, IBM_Plex_Mono, Permanent_Marker } from "next/font/google";

/**
 * FONT TOKENS — swap any of these for another Google font (or next/font/local).
 * Keep the `variable` names: globals.css maps them to font-display / font-mono.
 * The intro signature is a drawn path, not a font: see scripts/make-signature.py.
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

/** Hand-lettered face for the tags on the hero TVs. */
export const marker = Permanent_Marker({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-hand",
  display: "swap",
});

export const fontVariables = `${display.variable} ${mono.variable} ${marker.variable}`;

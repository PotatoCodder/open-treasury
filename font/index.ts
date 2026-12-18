import { DM_Sans, Inter, Space_Mono } from "next/font/google";

/**
 * Heading typeface (`--font-inter`).
 */
export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

/**
 * Primary body and UI typeface (`--font-dm-sans`).
 */
export const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

/**
 * Monospace typeface for timestamps, dates, codes, and numerical data (`--font-space-mono`).
 */
export const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

/**
 * Combined CSS variable class string for attaching all font families at the root `<html>` element.
 */
export const fontVariables = `${inter.variable} ${dmSans.variable} ${spaceMono.variable}`;

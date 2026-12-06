import { Inter, Playfair_Display, Sora } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });

/** Exposes every font as a CSS variable; themes pick one through headingFont. */
export const fontVariables = [inter.variable, playfair.variable, sora.variable].join(" ");

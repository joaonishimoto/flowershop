import { Figtree, Fraunces, Gloock, Inter, Nunito, Playfair_Display, Sora } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });

/* The storefront pair: a display serif for headings and a soft sans for text. */
const gloock = Gloock({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-gloock",
  display: "swap",
});

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });

/* More choices for a shop's own look: a soft modern serif and a rounded sans. */
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", display: "swap" });

/** Exposes every font as a CSS variable; themes pick theirs through headingFont and bodyFont. */
export const fontVariables = [
  inter.variable,
  playfair.variable,
  sora.variable,
  gloock.variable,
  figtree.variable,
  fraunces.variable,
  nunito.variable,
].join(" ");

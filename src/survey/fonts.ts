import { Hanken_Grotesk, Newsreader } from "next/font/google";
import { sxMono } from "@/components/shell/fonts";

/* The survey site's three voices.

   Newsreader, light and at its display size, speaks the headlines and the
   map's own lettering (italic for water, as cartographers set it).
   Hanken Grotesk carries everything that is read. DM Mono, which the
   product already loads, sets the sheet's margin: scale, sheet number,
   record codes. Product panels inside the site stay in Inter, the face
   the application itself uses, so a panel here reads as the product. */
export const svSerif = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--sy-font-serif", display: "swap" });
export const svSans = Hanken_Grotesk({ subsets: ["latin"], variable: "--sy-font-sans", display: "swap" });

/** Put on the root of anything drawn in the survey system. */
export const SV_FONTS = `${svSerif.variable} ${svSans.variable} ${sxMono.variable}`;

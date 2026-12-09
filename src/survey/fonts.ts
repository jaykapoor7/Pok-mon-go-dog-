import { Geist, Geist_Mono, Newsreader } from "next/font/google";

/* The survey site's three voices.

   Geist, the brand kit's face, sets headlines and everything that is read.
   Geist Mono sets record codes and labels. Newsreader stays for one job:
   the italic place names lettered on the painted maps. Product panels inside the site stay in Inter, the face
   the application itself uses, so a panel here reads as the product. */
export const svSerif = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--sy-font-serif", display: "swap" });
export const svSans = Geist({ subsets: ["latin"], variable: "--sy-font-sans", display: "swap" });
export const svMono = Geist_Mono({ subsets: ["latin"], variable: "--sy-font-mono", display: "swap" });

/** Put on the root of anything drawn in the survey system. */
export const SV_FONTS = `${svSerif.variable} ${svSans.variable} ${svMono.variable}`;

/* ════════════════════════════════════════════════════════════════════
   The homepage: one of two, chosen when the site is built by
   MARKETING_EXPERIENCE (next.config.mjs).

     legacy     ./_home/legacy.tsx, the homepage as it was, unchanged
     cinematic  src/cine/Home.tsx, "The whole world, connected"
     survey     src/survey/Home.tsx, "The ground truth for animal and public health"

   The condition is a constant in the build, so the homepages not chosen,
   with their scripts and styles, are left out of the bundle altogether.
   ════════════════════════════════════════════════════════════════════ */

import type { Metadata } from "next";
import type { ReactElement } from "react";
import { redirect } from "next/navigation";
import { DEMO_SITE } from "@/lib/demo-site";

type HomeModule = { metadata: Metadata; default: () => ReactElement };

const home: HomeModule = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/atlas/home/Home") : process.env.MARKETING_EXPERIENCE === "cinematic" ? require("@/cine/Home") : require("./_home/legacy");

export const metadata = home.metadata;
const Home = home.default;

/* The demonstration site is shared as a link to the walkthrough: it opens on the demo, not on the marketing homepage. */
export default function Page() {
  if (DEMO_SITE) redirect("/try");
  return <Home />;
}

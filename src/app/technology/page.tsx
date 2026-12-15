import { notFound } from "next/navigation";

/* /technology exists on the Junewell site only (MARKETING_EXPERIENCE=survey). */
const Page: typeof import("@/atlas/pages/Technology").TechnologyPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/atlas/pages/Technology").TechnologyPage : null;

export const metadata = {
  title: "Technology · Junewell",
  description: "One system from observation to action: data architecture, scientific intelligence, operational infrastructure and an integrated AI agent, with what is in use and what is being built.",
};

export default function TechnologyRoute() {
  if (!Page) notFound();
  return <Page />;
}

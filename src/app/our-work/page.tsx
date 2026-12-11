import { notFound } from "next/navigation";

/* Our work belongs to the survey site (MARKETING_EXPERIENCE, next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/pages/OurWork").OurWorkPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/pages/OurWork").OurWorkPage : null;

export const metadata = Survey ? { title: "Our work · Junewell", description: "Junewell's first deployment is animal health: the partner organisations that use it, usage figures, and the longitudinal records a deployment produces." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

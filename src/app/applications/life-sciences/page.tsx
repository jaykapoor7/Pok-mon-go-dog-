import { notFound } from "next/navigation";

/* Life sciences belongs to the survey site (MARKETING_EXPERIENCE, next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/pages/LifeSciences").LifeSciencesPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/pages/LifeSciences").LifeSciencesPage : null;

export const metadata = Survey ? { title: "Life sciences · Junewell", description: "An emerging application, not yet deployed: longitudinal field data on vaccination and what followed, connected into governed datasets for veterinary vaccine teams and researchers." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

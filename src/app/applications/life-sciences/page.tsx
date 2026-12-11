import { notFound } from "next/navigation";

/* Life sciences belongs to the survey site (MARKETING_EXPERIENCE, next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/pages/LifeSciences").LifeSciencesPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/pages/LifeSciences").LifeSciencesPage : null;

export const metadata = Survey ? { title: "Life sciences · Junewell", description: "How longitudinal field vaccination records could serve as real-world evidence for veterinary vaccine teams. This is a research opportunity and has no deployment." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

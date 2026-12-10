import { notFound } from "next/navigation";

/* Livestock belongs to the survey site (MARKETING_EXPERIENCE, next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/pages/Livestock").LivestockPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/pages/Livestock").LivestockPage : null;

export const metadata = Survey ? { title: "Livestock health · Junewell", description: "An emerging application, not yet deployed: herds, visits, vaccinations and laboratory results on one record for livestock health programmes and veterinary services." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

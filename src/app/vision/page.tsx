import { notFound } from "next/navigation";

/* Vision belongs to the survey site (MARKETING_EXPERIENCE, next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/pages/Vision").VisionPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/pages/Vision").VisionPage : null;

export const metadata = Survey ? { title: "Vision · Junewell", description: "The domains Junewell's record infrastructure is intended for. Animal health is the first deployment." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

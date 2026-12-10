import { notFound } from "next/navigation";

/* Vision belongs to the survey site (MARKETING_EXPERIENCE, next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/pages/Vision").VisionPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/pages/Vision").VisionPage : null;

export const metadata = Survey ? { title: "Vision · Junewell", description: "The world's real-world data is fragmented. Junewell builds the infrastructure to connect it, find intelligence in it and turn that into institutional action, starting with animal health and rabies prevention." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

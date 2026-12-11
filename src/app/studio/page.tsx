import { notFound } from "next/navigation";

/* The Studio belongs to the survey site (MARKETING_EXPERIENCE, next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/studio/StudioPage").StudioPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/studio/StudioPage").StudioPage : null;

export const metadata = Survey ? { title: "Junewell Studio", description: "A workspace in your browser: projects, datasets from CSV, map layers, read-only SQL, models from the Model Library and dashboards." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

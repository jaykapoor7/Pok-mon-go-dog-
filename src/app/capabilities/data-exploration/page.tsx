import { notFound } from "next/navigation";

/* Data exploration belongs to the survey site (MARKETING_EXPERIENCE, next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/workspace/DataExploration").DataExplorationPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/workspace/DataExploration").DataExplorationPage : null;

export const metadata = Survey ? { title: "Data exploration · Junewell", description: "Junewell Studio is a workspace in the browser: CSV datasets, map layers, read-only SQL, models from the Model Library and dashboards, stored locally in a project." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

import { notFound } from "next/navigation";

/* Data exploration belongs to the survey site (MARKETING_EXPERIENCE, next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/workspace/DataExploration").DataExplorationPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/workspace/DataExploration").DataExplorationPage : null;

export const metadata = Survey ? { title: "Data exploration · Junewell", description: "Open a dataset, define its entities, map and chart it, run a model, ask Kaju and share a dashboard. A working demo in your browser, on sample data or your own CSV." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

import { notFound } from "next/navigation";

/* The Model Library belongs to the survey site (MARKETING_EXPERIENCE, next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/models/Library").LibraryPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/models/Library").LibraryPage : null;

export const metadata = Survey ? { title: "Applied models · Junewell", description: "The Model Library: documented models for spatial analysis, statistical estimation, clustering, forecasting, optimisation and identity matching. Each states its method, assumptions, limits and evaluation, and fourteen run in the browser on sample data." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

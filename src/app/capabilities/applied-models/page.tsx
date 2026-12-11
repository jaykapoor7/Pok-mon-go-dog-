import { notFound } from "next/navigation";

/* The Model Library belongs to the survey site (MARKETING_EXPERIENCE, next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/models/Library").LibraryPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/models/Library").LibraryPage : null;

export const metadata = Survey ? { title: "Applied models · Junewell", description: "The Model Library: models that answer real questions about animal and public health, each with its uncertainty, assumptions, limits, evaluation and version. Four run in your browser on sample data." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

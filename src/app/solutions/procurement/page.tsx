import { notFound } from "next/navigation";

/* Procurement and verification belongs to the survey site (MARKETING_EXPERIENCE,
   next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/pages/Procurement").ProcurementPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/pages/Procurement").ProcurementPage : null;

export const metadata = Survey ? { title: "Procurement and verification · Junewell", description: "From contract to accepted claim on one record: each unit read against what was agreed, and decided by a named officer. Junewell does not process payments." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

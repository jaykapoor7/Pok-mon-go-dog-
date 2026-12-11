import { notFound } from "next/navigation";

/* Procurement and verification belongs to the survey site (MARKETING_EXPERIENCE,
   next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/pages/Procurement").ProcurementPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/pages/Procurement").ProcurementPage : null;

export const metadata = Survey ? { title: "Claim verification · Junewell", description: "A contract's rate, evidence and sign-off terms encoded as checks that each claimed unit is run through before a named officer decides it." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

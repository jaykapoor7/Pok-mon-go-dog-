import { notFound } from "next/navigation";

/* Enterprise belongs to the survey site (MARKETING_EXPERIENCE, next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/pages/Enterprise").EnterprisePage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/pages/Enterprise").EnterprisePage : null;

export const metadata = Survey ? { title: "Junewell for multi-site operations", description: "Inspections, work orders and contractor work recorded against sites and assets, with roles, an audit trail and export. Junewell is looking for design partners." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

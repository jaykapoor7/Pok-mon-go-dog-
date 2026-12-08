import { notFound } from "next/navigation";

/* Enterprise belongs to the survey site (MARKETING_EXPERIENCE, next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/pages/Enterprise").EnterprisePage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/pages/Enterprise").EnterprisePage : null;

export const metadata = Survey ? { title: "Enterprise · Junewell", description: "One foundation for organisations whose work spans many sites, teams and systems: connected data, spatial intelligence, verified operations and AI." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

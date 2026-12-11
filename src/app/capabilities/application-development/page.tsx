import { notFound } from "next/navigation";

/* Application development belongs to the survey site (MARKETING_EXPERIENCE, next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/appdev/AppDev").AppDevPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/appdev/AppDev").AppDevPage : null;

export const metadata = Survey ? { title: "Application development · Junewell", description: "An application on Chakra is a form, a workflow and its approvers. The builder preview on this page runs in the browser on sample data." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

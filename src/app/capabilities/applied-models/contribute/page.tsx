import { notFound } from "next/navigation";

/* Contributing a model belongs to the survey site (MARKETING_EXPERIENCE, next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/models/Contribute").ContributePage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/models/Contribute").ContributePage : null;

export const metadata = Survey ? { title: "Contribute a model · Junewell", description: "How a scientist brings a model to the Model Library: one folder, a stated contract, a reproducible evaluation and a review. The Python and R runner is planned." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

import { notFound } from "next/navigation";

/* Our work belongs to the survey site (MARKETING_EXPERIENCE, next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/pages/OurWork").OurWorkPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/pages/OurWork").OurWorkPage : null;

export const metadata = Survey ? { title: "Our work · Junewell", description: "Where Junewell's data and intelligence infrastructure is in use today. Our first deployment is animal health and rabies prevention, in the field with partner organisations." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

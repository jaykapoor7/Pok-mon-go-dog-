import { notFound } from "next/navigation";

/* The developer landing page belongs to the survey site (MARKETING_EXPERIENCE,
   next.config.mjs). In every other build this address does not exist; the
   product guide stays at /docs in all of them. */
const Survey: typeof import("@/survey/pages/Developers").DevelopersPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/pages/Developers").DevelopersPage : null;

export const metadata = Survey ? { title: "Data access for developers · Junewell", description: "File exports in seven open formats, register imports, an open dataset and an embed, all written under the reader's permissions. A public API is on the roadmap." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

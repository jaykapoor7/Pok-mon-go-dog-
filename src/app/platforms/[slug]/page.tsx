import { notFound } from "next/navigation";

/* The four platform pages belong to the survey site (MARKETING_EXPERIENCE,
   next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/PlatformPage") | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/PlatformPage") : null;
const Data: typeof import("@/survey/platforms") | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/platforms") : null;

export const dynamicParams = false;
export function generateStaticParams() { return (Data?.PLATFORMS ?? []).map((p) => ({ slug: p.id })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = Data?.PLATFORMS.find((x) => x.id === slug);
  return p ? { title: `${p.name} · ${p.role} · Junewell`, description: p.line } : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = Data?.PLATFORMS.find((x) => x.id === slug);
  if (!Survey || !p) notFound();
  return <Survey.PlatformPage id={p.id} />;
}

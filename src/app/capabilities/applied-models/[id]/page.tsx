import { notFound } from "next/navigation";
import { MODELS, getModel } from "@/lib/models/registry";

/* The Model Studio belongs to the survey site (MARKETING_EXPERIENCE, next.config.mjs). In every other build these addresses do not exist. */
const Survey: typeof import("@/survey/models/Studio").StudioPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/models/Studio").StudioPage : null;

type Props = { params: Promise<{ id: string }> };

/* one page per model in the library, built ahead; any other address is not found */
export const dynamicParams = false;
export function generateStaticParams() {
  return Survey ? MODELS.map((m) => ({ id: m.id })) : [];
}

export async function generateMetadata({ params }: Props) {
  const spec = Survey ? getModel((await params).id) : null;
  return spec ? { title: `${spec.name} · Junewell`, description: `${spec.question} ${spec.summary}` } : {};
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  if (!Survey || !getModel(id)) notFound();
  return <Survey id={id} />;
}

import { notFound } from "next/navigation";
import { FxPage } from "@/survey/fx/parts";
import { Applied } from "@/survey/home/Applied";

/* TEMPORARY preview of the homepage chapter, removed before hand-off. */
export default function Page() {
  if (process.env.MARKETING_EXPERIENCE !== "survey") notFound();
  return <FxPage id="preview"><div style={{ height: 200 }} /><Applied /><div style={{ height: 600 }} /></FxPage>;
}

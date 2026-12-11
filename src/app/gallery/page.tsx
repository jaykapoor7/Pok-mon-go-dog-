import { notFound } from "next/navigation";

/* The Data Gallery belongs to the survey site (MARKETING_EXPERIENCE, next.config.mjs). In every other build this address does not exist. */
const Survey: typeof import("@/survey/gallery/GalleryPage").GalleryPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/gallery/GalleryPage").GalleryPage : null;

export const metadata = Survey ? { title: "Data gallery · Junewell", description: "Interactive datasets, maps, scientific analyses and models from six fields, computed in the page on generated sample data." } : {};

export default function Page() {
  if (!Survey) notFound();
  return <Survey />;
}

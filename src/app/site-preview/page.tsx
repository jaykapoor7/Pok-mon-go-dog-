import { notFound } from "next/navigation";
import { DEMO_SITE } from "@/lib/demo-site";

/* Preview builds run against the staging database, so "/" opens the demo.
   /site-preview shows the Junewell homepage there for review. It exists only in a
   survey build pointed at staging; production answers not found. */
const Home: (() => React.ReactElement) | null = process.env.MARKETING_EXPERIENCE === "survey" && DEMO_SITE ? require("@/atlas/home/Home").default : null;

export const metadata = { title: "Junewell homepage (preview)", robots: { index: false, follow: false } };

export default function PreviewHome() {
  if (!Home) notFound();
  return <Home />;
}

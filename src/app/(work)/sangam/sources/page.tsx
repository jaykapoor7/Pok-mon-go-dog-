import type { Metadata } from "next";
import { Suspense } from "react";
import { SourcesPage } from "@/nx/pages/sangam/Sources";
export const metadata: Metadata = { title: "Sources and lineage, Sangam, Junewell" };
export default function Page() { return <Suspense><SourcesPage /></Suspense>; }

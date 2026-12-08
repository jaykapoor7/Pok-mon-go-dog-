import type { Metadata } from "next";
import { Suspense } from "react";
import { OntologyPage } from "@/nx/pages/sangam/Ontology";
export const metadata: Metadata = { title: "Ontology, Sangam, Junewell" };
export default function Page() { return <Suspense><OntologyPage /></Suspense>; }

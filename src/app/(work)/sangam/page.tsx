import type { Metadata } from "next";
import { Suspense } from "react";
import { Explorer } from "@/nx/pages/sangam/Explorer";
export const metadata: Metadata = { title: "Record Explorer, Sangam, Junewell" };
export default function Page() { return <Suspense><Explorer /></Suspense>; }

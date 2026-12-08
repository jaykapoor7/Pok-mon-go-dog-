import type { Metadata } from "next";
import { Missions } from "@/nx/pages/Missions";
export const metadata: Metadata = { title: "History, Kaju, Junewell" };
export default function Page() { return <Missions view="history" />; }

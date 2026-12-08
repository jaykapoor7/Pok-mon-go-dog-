import type { Metadata } from "next";
import { Missions } from "@/nx/pages/Missions";
export const metadata: Metadata = { title: "Missions, Kaju, Junewell" };
export default function Page() { return <Missions view="missions" />; }

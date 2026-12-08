import type { Metadata } from "next";
import { Appointments } from "@/nx/pages/Vet";
export const metadata: Metadata = { title: "Appointments, Junewell" };
export default function Page() { return <Appointments />; }

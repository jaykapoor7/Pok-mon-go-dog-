import type { Metadata } from "next";
import { Referrals } from "@/nx/pages/health/Referrals";
export const metadata: Metadata = { title: "Referrals, Junewell" };
export default function Page() { return <Referrals />; }

import type { Metadata } from "next";
import { SangamRecord } from "@/nx/pages/sangam/Record";
export const metadata: Metadata = { title: "Record, Sangam, Junewell" };
export default async function Page({ params }: { params: Promise<{ type: string; id: string }> }) { const { type, id } = await params; return <SangamRecord typeId={type} id={id} />; }

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { DataSection } from "@/nx/pages/lab/DataSection";
import { Methods } from "@/nx/pages/lab/Methods";
import { Population } from "@/nx/pages/lab/Population";
import { Scenarios } from "@/nx/pages/lab/Scenarios";
import { Studies } from "@/nx/pages/lab/Studies";
import { Surveillance } from "@/nx/pages/lab/Surveillance";
import { Vaccination } from "@/nx/pages/lab/Vaccination";

const SECTIONS: Record<string, { title: string; View: ComponentType }> = {
  population: { title: "Population", View: Population }, vaccination: { title: "Vaccination", View: Vaccination }, surveillance: { title: "Surveillance", View: Surveillance }, scenarios: { title: "Scenarios", View: Scenarios },
  methods: { title: "Models and methods", View: Methods }, data: { title: "Data and integration", View: DataSection }, studies: { title: "Proposed studies", View: Studies },
};
type Props = { params: Promise<{ section: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(SECTIONS).map((section) => ({ section }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { return { title: `${SECTIONS[(await params).section]?.title}, Research workspace` }; }
export default async function Page({ params }: Props) { const s = SECTIONS[(await params).section]; if (!s) notFound(); return <s.View />; }

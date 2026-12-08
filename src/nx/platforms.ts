import { Boxes, Database, Map as MapIcon, Network } from "lucide-react";
import type { NavItem } from "./nav";

/* The four platforms inside the signed-in app.

   One frame, one organisation, one set of records and permissions; the platform chosen in the rail decides which
   part of the work the sidebar shows. Nothing is duplicated: a page belongs to exactly one platform, decided here by
   its path, and existing pages keep their URLs.

     Sangam   the records themselves: explorer, ontology, sources and imports
     Drishti  the records read by place and over time: maps, surveillance, analysis, studies
     Chakra   the work: programmes, cases, contracts, claims, verification, reports
     Kaju     AI across all of it, and a workspace of its own

   The switcher is behind NEXT_PUBLIC_PLATFORMS so the current production frame is unchanged until it is turned on
   for a deployment (next.config.mjs turns it on with the Junewell public site). */

export type Pf = "sangam" | "drishti" | "chakra" | "kaju";
export const PLATFORMS_ON = process.env.NEXT_PUBLIC_PLATFORMS === "on";

export const PF: Record<Pf, { name: string; role: string; home: string }> = {
  sangam: { name: "Sangam", role: "Records and data", home: "/sangam" },
  drishti: { name: "Drishti", role: "Maps and analysis", home: "/drishti" },
  chakra: { name: "Chakra", role: "Programmes and verification", home: "" },
  kaju: { name: "Kaju", role: "AI and automation", home: "/kaju" },
};
export const PF_ORDER: Pf[] = ["sangam", "drishti", "chakra", "kaju"];

const SANGAM = /^\/(sangam|ngo\/import|research\/datasets|gov\/data-requests)(\/|$)/;
const DRISHTI = /^\/(drishti|research\/(maps|explore|studies|reports)|gov\/(overview|surveillance)|health\/surveillance)(\/|$)/;
/** The platform a page belongs to. Everything that is not records, analysis or Kaju is the work itself. */
export const pfOf = (path: string): Pf => (/^\/kaju(\/|$)/.test(path) ? "kaju" : SANGAM.test(path) ? "sangam" : DRISHTI.test(path) ? "drishti" : "chakra");
/** Pages every organisation has, whatever its kind: they take the workspace of the organisation that is open. */
export const universal = (path: string) => /^\/(sangam|drishti)(\/|$)/.test(path);

export const SANGAM_NAV: NavItem[] = [
  { href: "/sangam", label: "Record Explorer", icon: Database },
  { href: "/sangam/ontology", label: "Ontology", icon: Network },
  { href: "/sangam/sources", label: "Sources and lineage", icon: Boxes },
];
export const DRISHTI_NAV: NavItem[] = [{ href: "/drishti", label: "Map", icon: MapIcon }];

/** The sidebar for a platform: its own pages, then the open workspace's pages that belong to it. */
export function platformNav(pf: Pf, workspace: NavItem[], more: NavItem[]): NavItem[] {
  const mine = [...workspace, ...more].filter((i) => pfOf(i.href) === pf);
  return pf === "sangam" ? [...SANGAM_NAV, ...mine] : pf === "drishti" ? [...DRISHTI_NAV, ...mine] : mine;
}

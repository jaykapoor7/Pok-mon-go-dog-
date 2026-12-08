/* The survey site's navigation, as data: Platforms, Solutions, Research,
   Developers, Company. Three of them open a sheet. Every address in the
   header's menus is a page built in the survey system (the homepage, the
   four platform pages and src/survey/pages); the footer adds the working
   public tools and the reading pages. A plain module, so the header and
   the footer read the same lists. Solutions are read from platforms.ts. */

import { SOLUTIONS } from "./platforms";

export type NavLink = { href: string; label: string; hint?: string };
export type NavCol = { title: string; links: NavLink[] };
export type NavMenu = { id: "platform" | "solutions" | "company"; label: string; cols: NavCol[]; aside: { art: string; line: string; href: string; cta: string } };

const sol = (keys: string[]): NavLink[] => keys.map((k) => { const s = SOLUTIONS.find((x) => x.key === k)!; return { href: s.href, label: s.name, hint: s.line }; });

export const MENUS: NavMenu[] = [
  {
    id: "platform", label: "Platforms",
    cols: [
      { title: "Data and intelligence", links: [
        { href: "/platforms/sangam", label: "Sangam", hint: "Data infrastructure" },
        { href: "/platforms/drishti", label: "Drishti", hint: "Spatial and scientific intelligence" },
      ] },
      { title: "Operations and AI", links: [
        { href: "/platforms/chakra", label: "Chakra", hint: "Institutional operations" },
        { href: "/platforms/kaju", label: "Kaju", hint: "Artificial intelligence" },
      ] },
      { title: "One foundation", links: [
        { href: "/platform", label: "Technology and architecture", hint: "One ontology, identity and permission model" },
        { href: "/data-governance", label: "Data governance and security", hint: "Ownership, access and audit" },
      ] },
    ],
    aside: { art: "banyan", line: "Sangam connects. Drishti discovers. Chakra executes. Kaju brings intelligence across everything.", href: "/platform", cta: "See how they fit together" },
  },
  {
    id: "solutions", label: "Solutions",
    cols: [
      { title: "Public institutions", links: sol(["gov", "procurement"]) },
      { title: "Health", links: sol(["health", "animal"]) },
      { title: "Organisations", links: sol(["enterprise", "ngo", "research"]) },
    ],
    aside: { art: "office", line: "Public programmes are where Junewell started. The same platforms work wherever operations are complex.", href: "/for-governments", cta: "Junewell for government" },
  },
  {
    id: "company", label: "Company",
    cols: [
      { title: "Junewell", links: [
        { href: "/our-story", label: "Company and mission", hint: "Why we are building Junewell" },
      ] },
      { title: "Trust", links: [
        { href: "/data-governance", label: "Data governance and security", hint: "Your data stays yours" },
      ] },
      { title: "Talk to us", links: [
        { href: "/demo", label: "Book a demo", hint: "A thirty-minute walkthrough" },
        { href: "/contact", label: "Contact", hint: "Partnerships, press and questions" },
      ] },
    ],
    aside: { art: "tank", line: "Data and intelligence infrastructure for the institutions that run the physical world.", href: "/our-story", cta: "Company and mission" },
  },
];

/** The two words that are pages, not sheets, and where they sit among the menus. */
export const SOLO: NavLink[] = [{ href: "/research", label: "Research" }, { href: "/developers", label: "Developers" }];

export const FOOT_COLS: [string, NavLink[]][] = [
  ["Platforms", [{ href: "/platforms/sangam", label: "Sangam" }, { href: "/platforms/drishti", label: "Drishti" }, { href: "/platforms/chakra", label: "Chakra" }, { href: "/platforms/kaju", label: "Kaju" }, { href: "/platform", label: "Technology and architecture" }, { href: "/data-governance", label: "Data governance and security" }]],
  ["Solutions", SOLUTIONS.map((s) => ({ href: s.href, label: s.name }))],
  ["Company", [{ href: "/our-story", label: "Company and mission" }, { href: "/research", label: "Research" }, { href: "/developers", label: "Developers" }, { href: "/demo", label: "Book a demo" }, { href: "/contact", label: "Contact" }]],
  ["Open to everyone", [{ href: "/explore", label: "The public map" }, { href: "/community/report", label: "Report an animal" }, { href: "/status", label: "Status" }, { href: "/docs", label: "Product guide" }, { href: "/customers", label: "Field partners" }, { href: "/licences", label: "Licences" }]],
];

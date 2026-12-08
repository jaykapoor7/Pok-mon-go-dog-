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
        { href: "/platforms/sangam", label: "Sangam", hint: "Data infrastructure, integration and records" },
        { href: "/platforms/drishti", label: "Drishti", hint: "Geospatial intelligence, analytics and research" },
      ] },
      { title: "Operations and AI", links: [
        { href: "/platforms/chakra", label: "Chakra", hint: "Procurement, verification and operational intelligence" },
        { href: "/platforms/kaju", label: "Kaju", hint: "Artificial intelligence, agents and automation" },
      ] },
      { title: "One foundation", links: [
        { href: "/platform", label: "Technology and architecture", hint: "The ontology, identity and permissions all four share" },
        { href: "/data-governance", label: "Data governance and security", hint: "Who owns, sees and may use what" },
      ] },
    ],
    aside: { art: "banyan", line: "Sangam connects. Drishti discovers. Chakra executes. Kaju brings intelligence across everything.", href: "/platform", cta: "See how they fit together" },
  },
  {
    id: "solutions", label: "Solutions",
    cols: [
      { title: "Public institutions", links: sol(["gov", "procurement"]) },
      { title: "Health", links: sol(["health", "animal"]) },
      { title: "Field and research", links: sol(["ngo", "research"]) },
    ],
    aside: { art: "office", line: "Government procurement is where it starts: work an office can check before it accepts it.", href: "/solutions/procurement", cta: "Procurement and verification" },
  },
  {
    id: "company", label: "Company",
    cols: [
      { title: "Junewell", links: [
        { href: "/our-story", label: "Company and mission", hint: "What we are building, and where it stands" },
      ] },
      { title: "Trust", links: [
        { href: "/data-governance", label: "Data governance and security", hint: "The organisation that records it owns it" },
      ] },
      { title: "Talk to us", links: [
        { href: "/demo", label: "Book a demo", hint: "A thirty-minute walkthrough" },
        { href: "/contact", label: "Contact", hint: "Questions, partnerships and corrections" },
      ] },
    ],
    aside: { art: "tank", line: "Animal health, rabies and municipal programmes are the first domain, on a foundation built for more.", href: "/our-story", cta: "Company and mission" },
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

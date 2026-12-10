/* The survey site's navigation, as data: Platforms, Applications, Our
   work, Company. Each opens a sheet. Every address in the
   header's menus is a page built in the survey system (the homepage, the
   four platform pages and src/survey/pages); the footer adds the working
   public tools and the reading pages. A plain module, so the header and
   the footer read the same lists. Solutions are read from platforms.ts. */

import { SOLUTIONS } from "./platforms";

export type NavLink = { href: string; label: string; hint?: string };
export type NavCol = { title: string; links: NavLink[] };
export type NavMenu = { id: "platform" | "applications" | "work" | "company"; label: string; cols: NavCol[]; aside: { art: string; line: string; href: string; cta: string } };

const sol = (key: string, label?: string, hint?: string): NavLink => { const s = SOLUTIONS.find((x) => x.key === key)!; return { href: s.href, label: label ?? s.name, hint: hint ?? s.line }; };

export const MENUS: NavMenu[] = [
  {
    id: "platform", label: "Platforms",
    cols: [
      { title: "Data and intelligence", links: [
        { href: "/platforms/sangam", label: "Sangam", hint: "Connect data" },
        { href: "/platforms/drishti", label: "Drishti", hint: "Discover intelligence" },
      ] },
      { title: "Operations and AI", links: [
        { href: "/platforms/chakra", label: "Chakra", hint: "Operationalise intelligence" },
        { href: "/platforms/kaju", label: "Kaju", hint: "Intelligence across everything" },
      ] },
      { title: "One foundation", links: [
        { href: "/platform", label: "Platform architecture", hint: "One ontology, identity and permission model" },
        { href: "/developers", label: "Developers", hint: "Records, files and governed access" },
      ] },
    ],
    aside: { art: "banyan", line: "Four platforms. One foundation.", href: "/platform", cta: "See how they fit together" },
  },
  {
    id: "applications", label: "Applications",
    cols: [
      { title: "Deployed today", links: [sol("animal", "Animal health", "Programmes run animal by animal, ward by ward")] },
      { title: "Institutions", links: [sol("gov", "Government", "See and verify the programmes a city funds"), sol("health", "Public health", "Trace every case to its place and follow-up")] },
      { title: "Emerging", links: [
        { href: "/applications/life-sciences", label: "Life sciences", hint: "Real-world evidence for research and vaccines" },
        { href: "/applications/livestock", label: "Livestock", hint: "Herd health and disease surveillance" },
      ] },
    ],
    aside: { art: "centre", line: "One infrastructure. Animal health is where it works first.", href: "/abc-operations", cta: "See the first application" },
  },
  {
    id: "work", label: "Our work",
    cols: [
      { title: "In the field", links: [
        { href: "/our-work", label: "Current deployments", hint: "Animal health and rabies prevention" },
        { href: "/customers", label: "Case studies", hint: "Partner programmes, from their own records" },
      ] },
      { title: "Science", links: [
        { href: "/research", label: "Research and partnerships", hint: "Governed datasets and a place to work on them" },
      ] },
    ],
    aside: { art: "plot", line: "Our deployments demonstrate the infrastructure. They do not define its limits.", href: "/our-work", cta: "Where we are at work" },
  },
  {
    id: "company", label: "Company",
    cols: [
      { title: "Junewell", links: [
        { href: "/our-story", label: "About Junewell", hint: "Who we are and how we work" },
        { href: "/vision", label: "Vision", hint: "Where the infrastructure goes" },
      ] },
      { title: "Trust", links: [
        { href: "/data-governance", label: "Data governance and security", hint: "Your data stays yours" },
      ] },
      { title: "Talk to us", links: [
        { href: "/contact", label: "Contact", hint: "Partnerships, pilots and questions" },
      ] },
    ],
    aside: { art: "tank", line: "Make the world's data work.", href: "/vision", cta: "Read the vision" },
  },
];

export const FOOT_COLS: [string, NavLink[]][] = [
  ["Platforms", [{ href: "/platforms/sangam", label: "Sangam" }, { href: "/platforms/drishti", label: "Drishti" }, { href: "/platforms/chakra", label: "Chakra" }, { href: "/platforms/kaju", label: "Kaju" }, { href: "/platform", label: "Platform architecture" }, { href: "/developers", label: "Developers" }]],
  ["Applications", [{ href: "/abc-operations", label: "Animal health" }, { href: "/for-governments", label: "Government" }, { href: "/for-hospitals", label: "Public health" }, { href: "/applications/life-sciences", label: "Life sciences" }, { href: "/applications/livestock", label: "Livestock" }, { href: "/solutions/procurement", label: "Verification" }, { href: "/for-ngos", label: "Field operators" }, { href: "/solutions/enterprise", label: "Enterprise" }]],
  ["Our work", [{ href: "/our-work", label: "Current deployments" }, { href: "/customers", label: "Case studies" }, { href: "/research", label: "Research and partnerships" }]],
  ["Company", [{ href: "/our-story", label: "About Junewell" }, { href: "/vision", label: "Vision" }, { href: "/data-governance", label: "Data governance" }, { href: "/contact", label: "Contact" }, { href: "/demo", label: "Request a demo" }]],
  ["Open to everyone", [{ href: "/explore", label: "The public map" }, { href: "/community/report", label: "Report an animal" }, { href: "/status", label: "Status" }, { href: "/docs", label: "Product guide" }, { href: "/licences", label: "Licences" }]],
];

/* The survey site's navigation, as data: Platforms, Capabilities,
   Industries, Our work, Resources. Each opens a sheet of columns and an
   aside (a painting, a line, a link). A column marked `lead` is set
   larger and wider: Capabilities leads with its three working
   demonstrations. A plain module, so the header and the footer read the
   same lists. Industry lines are read from platforms.ts. */

import { SOLUTIONS } from "./platforms";

export type NavLink = { href: string; label: string; hint?: string };
export type NavCol = { title: string; links: NavLink[]; lead?: boolean };
export type NavMenu = { id: "platforms" | "data" | "solutions" | "work" | "company"; label: string; cols: NavCol[]; aside: { art: string; line: string; href: string; cta: string } };

const sol = (key: string, label?: string, hint?: string): NavLink => { const s = SOLUTIONS.find((x) => x.key === key)!; return { href: s.href, label: label ?? s.name, hint: hint ?? s.line }; };

const CAP = {
  explore: { href: "/capabilities/data-exploration", label: "Data Explorer", hint: "Map, query and model a dataset in the browser" },
  catalogue: { href: "/gallery", label: "Data Catalogue", hint: "Interactive datasets, maps and analyses" },
  models: { href: "/capabilities/applied-models", label: "Model Library", hint: "Spatial, statistical, forecasting and optimisation models" },
  methods: { href: "/research", label: "Research and Methods", hint: "Studies, methods and how models are evaluated" },
  partners: { href: "/applications/life-sciences", label: "Data Partnerships", hint: "Real-world evidence under owner permission" },
};

export const MENUS: NavMenu[] = [
  {
    id: "platforms", label: "Platforms",
    cols: [
      { title: "Data and intelligence", links: [
        { href: "/platforms/sangam", label: "Sangam", hint: "Data infrastructure" },
        { href: "/platforms/drishti", label: "Drishti", hint: "Spatial and scientific intelligence" },
      ] },
      { title: "Operations and AI", links: [
        { href: "/platforms/chakra", label: "Chakra", hint: "Institutional operations" },
        { href: "/platforms/kaju", label: "Kaju", hint: "Artificial intelligence" },
      ] },
    ],
    aside: { art: "loom", line: "Four platforms share one data model, identity system and permission model.", href: "/platform", cta: "Platform architecture" },
  },
  {
    id: "data", label: "Data & Models",
    cols: [
      { title: "Explore", lead: true, links: [CAP.explore, CAP.catalogue] },
      { title: "Science", links: [CAP.models, CAP.methods, CAP.partners] },
    ],
    aside: { art: "bench", line: "Open a dataset in the browser, with sample data or your own file.", href: "/studio", cta: "Open the Data Explorer" },
  },
  {
    id: "solutions", label: "Solutions",
    cols: [
      { title: "In use", links: [sol("animal", "Animal Welfare", "Programmes run animal by animal, ward by ward"), sol("gov", "Government", "See and verify the programmes a city funds")] },
      { title: "Health and science", links: [
        sol("health", "Public Health", "Trace every case to its place and follow-up"),
        { href: "/applications/life-sciences", label: "Life Sciences", hint: "Real-world evidence for research and vaccines" },
        { href: "/applications/livestock", label: "Livestock", hint: "Herd health and disease surveillance" },
      ] },
    ],
    aside: { art: "centre", line: "Canine health and rabies prevention are where we started.", href: "/our-work", cta: "See our work" },
  },
  {
    id: "work", label: "Our Work",
    cols: [
      { title: "In the field", links: [
        { href: "/our-work", label: "Deployments", hint: "Animal health and rabies prevention in India" },
        { href: "/customers", label: "Case Studies", hint: "Partner programmes and their recorded figures" },
        { href: "/our-work#partners", label: "Partners", hint: "The organisations working with us" },
      ] },
    ],
    aside: { art: "plot", line: "Programmes running on Junewell today, and what their records make possible.", href: "/our-work", cta: "Where we are at work" },
  },
  {
    id: "company", label: "Company",
    cols: [
      { title: "Junewell", links: [
        { href: "/our-story", label: "About Junewell", hint: "The company and its history" },
        { href: "/vision", label: "Vision", hint: "Where the infrastructure is going" },
        { href: "/contact", label: "Contact", hint: "Partnerships, pilots and questions" },
      ] },
      { title: "Trust", links: [
        { href: "/data-governance", label: "Data governance", hint: "Ownership, access and audit" },
        { href: "/developers", label: "Developers", hint: "Records, files and governed access" },
      ] },
    ],
    aside: { art: "lantern", line: "A better understanding of life.", href: "/vision", cta: "Read the vision" },
  },
];

/** The footer: five columns, each one or two titled groups, mirroring the header. */
export type FootGroup = [title: string, links: NavLink[]];
export const FOOT_COLS: FootGroup[][] = [
  [["Platforms", [{ href: "/platforms/sangam", label: "Sangam" }, { href: "/platforms/drishti", label: "Drishti" }, { href: "/platforms/chakra", label: "Chakra" }, { href: "/platforms/kaju", label: "Kaju" }, { href: "/platform", label: "Platform architecture" }]]],
  [["Data & Models", [{ href: "/studio", label: "Open the Data Explorer" }, ...Object.values(CAP).map((c) => ({ href: c.href, label: c.label })), { href: "/capabilities/application-development", label: "Application development" }]]],
  [["Solutions", [{ href: "/abc-operations", label: "Animal Welfare" }, { href: "/for-governments", label: "Government" }, { href: "/for-hospitals", label: "Public Health" }, { href: "/applications/life-sciences", label: "Life Sciences" }, { href: "/applications/livestock", label: "Livestock" }, { href: "/solutions/procurement", label: "Verification" }, { href: "/for-ngos", label: "Field organisations" }, { href: "/solutions/enterprise", label: "Enterprise" }]]],
  [
    ["Our Work", [{ href: "/our-work", label: "Deployments" }, { href: "/customers", label: "Case Studies" }, { href: "/our-work#partners", label: "Partners" }]],
    ["Company", [{ href: "/our-story", label: "About Junewell" }, { href: "/vision", label: "Vision" }, { href: "/contact", label: "Contact" }, { href: "/contact", label: "Work with us" }]],
  ],
  [
    ["Resources", [{ href: "/developers", label: "Developers" }, { href: "/capabilities/applied-models/contribute", label: "Model contribution" }, { href: "/data-governance", label: "Data governance" }, { href: "/roadmap", label: "Product roadmap" }, { href: "/demo", label: "Request a demo" }]],
    ["Open to everyone", [{ href: "/explore", label: "The public map" }, { href: "/community/report", label: "Report an animal" }, { href: "/status", label: "Status" }, { href: "/docs", label: "Product guide" }, { href: "/licences", label: "Licences" }]],
  ],
];

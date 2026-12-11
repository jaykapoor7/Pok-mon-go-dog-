/* The survey site's navigation, as data: Platforms, Capabilities,
   Industries, Our work, Resources. Each opens a sheet of columns and an
   aside (a painting, a line, a link). A column marked `lead` is set
   larger and wider: Capabilities leads with its three working
   demonstrations. A plain module, so the header and the footer read the
   same lists. Industry lines are read from platforms.ts. */

import { SOLUTIONS } from "./platforms";

export type NavLink = { href: string; label: string; hint?: string };
export type NavCol = { title: string; links: NavLink[]; lead?: boolean };
export type NavMenu = { id: "platforms" | "capabilities" | "industries" | "work" | "resources"; label: string; cols: NavCol[]; aside: { art: string; line: string; href: string; cta: string } };

const sol = (key: string, label?: string, hint?: string): NavLink => { const s = SOLUTIONS.find((x) => x.key === key)!; return { href: s.href, label: label ?? s.name, hint: hint ?? s.line }; };

const CAP = {
  explore: { href: "/capabilities/data-exploration", label: "Data exploration", hint: "Datasets, map layers, SQL and dashboards" },
  models: { href: "/capabilities/applied-models", label: "Applied models", hint: "Spatial, statistical, forecasting and optimisation models" },
  apps: { href: "/capabilities/application-development", label: "Application development", hint: "Build forms, workflows and approvals on Chakra" },
};

export const MENUS: NavMenu[] = [
  {
    id: "platforms", label: "Platforms",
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
      ] },
    ],
    aside: { art: "banyan", line: "Four platforms share one data model, identity system and permission model.", href: "/platform", cta: "See how they fit together" },
  },
  {
    id: "capabilities", label: "Capabilities",
    cols: [
      { title: "Capabilities", lead: true, links: [CAP.explore, CAP.models, CAP.apps] },
      { title: "On the platforms", links: [
        { href: "/platforms/sangam", label: "Data integration", hint: "Sources resolved into one governed record" },
        { href: "/platforms/kaju", label: "AI orchestration", hint: "Questions, analyses and drafts over authorised data" },
      ] },
      { title: "See it", links: [
        { href: "/studio", label: "Try Junewell", hint: "The workspace, in your browser" },
        { href: "/gallery", label: "Data gallery", hint: "Interactive datasets, maps, analyses and models" },
      ] },
    ],
    aside: { art: "lab", line: "The workspace opens in the browser with sample data or your own file.", href: "/studio", cta: "Try Junewell" },
  },
  {
    id: "industries", label: "Industries",
    cols: [
      { title: "Deployed", links: [sol("animal", "Animal health", "Programmes run animal by animal, ward by ward")] },
      { title: "In staging", links: [sol("gov", "Government", "See and verify the programmes a city funds"), sol("health", "Public health", "Trace every case to its place and follow-up")] },
      { title: "Emerging", links: [
        { href: "/applications/life-sciences", label: "Life sciences", hint: "Real-world evidence for research and vaccines" },
        { href: "/applications/livestock", label: "Livestock", hint: "Herd health and disease surveillance" },
      ] },
    ],
    aside: { art: "centre", line: "Animal health is the first deployed application.", href: "/abc-operations", cta: "See the first application" },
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
    aside: { art: "plot", line: "Programmes running on Junewell today, and what their records make possible.", href: "/our-work", cta: "Where we are at work" },
  },
  {
    id: "resources", label: "Resources",
    cols: [
      { title: "Build on it", links: [
        { href: "/developers", label: "Developers", hint: "Records, files and governed access" },
        { href: "/capabilities/applied-models/contribute", label: "Model contribution", hint: "Bring a model under one contract" },
      ] },
      { title: "Trust and direction", links: [
        { href: "/data-governance", label: "Data governance and security", hint: "Ownership, access and audit" },
        { href: "/roadmap", label: "Product roadmap", hint: "Availability by feature" },
      ] },
      { title: "Company", links: [
        { href: "/our-story", label: "About Junewell", hint: "Who we are and how we work" },
        { href: "/vision", label: "Vision", hint: "Where the infrastructure goes" },
        { href: "/contact", label: "Contact", hint: "Partnerships, pilots and questions" },
      ] },
    ],
    aside: { art: "tank", line: "Where the infrastructure is going over the next few years.", href: "/vision", cta: "Read the vision" },
  },
];

/** The footer: five columns, each one or two titled groups, mirroring the header. */
export type FootGroup = [title: string, links: NavLink[]];
export const FOOT_COLS: FootGroup[][] = [
  [["Platforms", [{ href: "/platforms/sangam", label: "Sangam" }, { href: "/platforms/drishti", label: "Drishti" }, { href: "/platforms/chakra", label: "Chakra" }, { href: "/platforms/kaju", label: "Kaju" }, { href: "/platform", label: "Platform architecture" }]]],
  [["Capabilities", [{ href: "/studio", label: "Try Junewell" }, { href: "/gallery", label: "Data gallery" }, { href: CAP.explore.href, label: CAP.explore.label }, { href: CAP.models.href, label: CAP.models.label }, { href: CAP.apps.href, label: CAP.apps.label }, { href: "/platforms/sangam", label: "Data integration" }, { href: "/platforms/kaju", label: "AI orchestration" }]]],
  [["Industries", [{ href: "/abc-operations", label: "Animal health" }, { href: "/for-governments", label: "Government" }, { href: "/for-hospitals", label: "Public health" }, { href: "/applications/life-sciences", label: "Life sciences" }, { href: "/applications/livestock", label: "Livestock" }, { href: "/solutions/procurement", label: "Verification" }, { href: "/for-ngos", label: "Field operators" }, { href: "/solutions/enterprise", label: "Enterprise" }]]],
  [
    ["Our work", [{ href: "/our-work", label: "Current deployments" }, { href: "/customers", label: "Case studies" }, { href: "/research", label: "Research and partnerships" }]],
    ["Company", [{ href: "/our-story", label: "About Junewell" }, { href: "/vision", label: "Vision" }, { href: "/contact", label: "Contact" }, { href: "/demo", label: "Request a demo" }]],
  ],
  [
    ["Resources", [{ href: "/developers", label: "Developers" }, { href: "/capabilities/applied-models/contribute", label: "Model contribution" }, { href: "/data-governance", label: "Data governance" }, { href: "/roadmap", label: "Product roadmap" }]],
    ["Open to everyone", [{ href: "/explore", label: "The public map" }, { href: "/community/report", label: "Report an animal" }, { href: "/status", label: "Status" }, { href: "/docs", label: "Product guide" }, { href: "/licences", label: "Licences" }]],
  ],
];

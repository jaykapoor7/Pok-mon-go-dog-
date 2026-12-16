/* The site's navigation, as data: Technology, Applications, Science,
   Company. Each opens a sheet of columns and an aside (a line and a link).
   A column marked `lead` is set larger. A plain module, so the header and
   the footer read the same lists. */

export type NavLink = { href: string; label: string; hint?: string };
export type NavCol = { title: string; links: NavLink[]; lead?: boolean };
export type NavMenu = { id: "technology" | "applications" | "science" | "company"; label: string; cols: NavCol[]; aside: { art?: string; line: string; href: string; cta: string } };

/* One system, explained by what it does: no product names. Applications are
   marked by whether they are in use. */
export const LINKS = {
  overview: { href: "/technology", label: "Overview", hint: "One system, from observation to action" },
  architecture: { href: "/technology#architecture", label: "Data and intelligence architecture", hint: "Records, entities, provenance and permissions" },
  science: { href: "/technology#science", label: "Scientific intelligence", hint: "Spatial analysis, epidemiology and models" },
  operations: { href: "/technology#operations", label: "Operational infrastructure", hint: "Programmes, field teams and verification" },
  ai: { href: "/technology#ai", label: "Integrated AI", hint: "An agent that works through the same data and permissions" },
  animal: { href: "/our-work", label: "Animal health", hint: "Canine health and rabies prevention, in use" },
  livestock: { href: "/applications/livestock", label: "Livestock and animal agriculture", hint: "Herd and flock health" },
  surveillance: { href: "/#how", label: "Disease prevention and surveillance", hint: "From one observation to a coordinated response" },
  health: { href: "/for-hospitals", label: "Public health", hint: "Bites, follow-up and zoonotic risk" },
  welfare: { href: "/for-ngos", label: "Animal welfare and ecology", hint: "Populations, programmes and outcomes" },
  research: { href: "/research", label: "Research and methodology", hint: "How studies are designed and data is governed" },
  studies: { href: "/research/projects", label: "Studies", hint: "Published, in progress and proposed" },
  models: { href: "/capabilities/applied-models", label: "Models and evidence", hint: "Each model with its method and evaluation" },
};

export const MENUS: NavMenu[] = [
  {
    id: "technology", label: "Technology",
    cols: [
      { title: "The system", lead: true, links: [LINKS.overview, LINKS.architecture] },
      { title: "Capabilities", links: [LINKS.science, LINKS.operations, LINKS.ai] },
    ],
    aside: { line: "Open a dataset in your browser, with sample data or your own file.", href: "/studio", cta: "Open the data explorer" },
  },
  {
    id: "applications", label: "Applications",
    cols: [
      { title: "In use", lead: true, links: [LINKS.animal] },
      { title: "Applications", links: [LINKS.livestock, LINKS.surveillance, LINKS.health, LINKS.welfare] },
    ],
    aside: { line: "Canine health is our first application. The same system serves other animals and landscapes.", href: "/our-work", cta: "Our work" },
  },
  {
    id: "science", label: "Science",
    cols: [
      { title: "Science", links: [LINKS.research, LINKS.studies, LINKS.models] },
    ],
    aside: { line: "Every deployment starts from a question and ends with a measured result.", href: "/research", cta: "How we work" },
  },
  {
    id: "company", label: "Company",
    cols: [
      { title: "Junewell", links: [
        { href: "/our-story", label: "About", hint: "The company and its history" },
        { href: "/vision", label: "Mission", hint: "Understanding and protecting animal life and public health" },
        { href: "/our-work#partners", label: "Partnerships", hint: "The organisations working with us" },
        { href: "/contact", label: "Contact", hint: "Deployments, research and partnerships" },
      ] },
      { title: "Trust", links: [
        { href: "/data-governance", label: "Data governance", hint: "Ownership, access and audit" },
        { href: "/developers", label: "Developers", hint: "Records, files and governed access" },
      ] },
    ],
    aside: { line: "A better understanding of life.", href: "/vision", cta: "Read the mission" },
  },
];

/** The footer: five columns, mirroring the header. */
export type FootGroup = [title: string, links: NavLink[]];
const L = (x: NavLink): NavLink => ({ href: x.href, label: x.label });
export const FOOT_COLS: FootGroup[][] = [
  [["Technology", [L(LINKS.overview), L(LINKS.architecture), L(LINKS.science), L(LINKS.operations), L(LINKS.ai), { href: "/studio", label: "Data explorer" }]]],
  [["Applications", [L(LINKS.animal), L(LINKS.livestock), L(LINKS.surveillance), L(LINKS.health), L(LINKS.welfare), { href: "/for-governments", label: "Government programmes" }]]],
  [["Science", [L(LINKS.research), L(LINKS.studies), L(LINKS.models), { href: "/gallery", label: "Data catalogue" }]]],
  [
    ["Company", [{ href: "/our-story", label: "About" }, { href: "/vision", label: "Mission" }, { href: "/our-work#partners", label: "Partnerships" }, { href: "/contact", label: "Contact" }]],
    ["Trust", [{ href: "/data-governance", label: "Data governance" }, { href: "/developers", label: "Developers" }, { href: "/roadmap", label: "Roadmap" }]],
  ],
  [
    ["Open to everyone", [{ href: "/explore", label: "The public map" }, { href: "/community/report", label: "Report an animal" }, { href: "/status", label: "Status" }, { href: "/docs", label: "Product guide" }, { href: "/licences", label: "Licences" }]],
  ],
];

/* The survey site's navigation, as data: Platforms, Solutions, Research,
   Developers, Company. Three of them open a sheet. Every address here is an existing public page; nothing is promised
   that the page behind it does not hold. A plain module, so the header and
   the footer read the same lists. */

export type NavLink = { href: string; label: string; hint?: string };
export type NavCol = { title: string; links: NavLink[] };
export type NavMenu = { id: "platform" | "solutions" | "company"; label: string; cols: NavCol[]; aside: { art: string; line: string; href: string; cta: string } };

export const MENUS: NavMenu[] = [
  {
    id: "platform", label: "Platforms",
    cols: [
      { title: "Four platforms", links: [
        { href: "/platforms/sangam", label: "Sangam", hint: "Data infrastructure. Collect, connect and govern" },
        { href: "/platforms/drishti", label: "Drishti", hint: "Spatial and scientific intelligence" },
        { href: "/platforms/chakra", label: "Chakra", hint: "Institutional operations and procurement" },
        { href: "/platforms/kaju", label: "Kaju", hint: "The artificial intelligence platform" },
      ] },
      { title: "Technology", links: [
        { href: "/platform", label: "One foundation", hint: "The ontology, identity and permissions all four share" },
        { href: "/security", label: "Security", hint: "Permissions, isolation and the audit trail" },
        { href: "/data-governance", label: "Data governance", hint: "Who owns, sees and may use what" },
        { href: "/roadmap", label: "Roadmap", hint: "What is live, what is next, what is research" },
      ] },
      { title: "Open to everyone", links: [
        { href: "/explore", label: "The public map", hint: "Recorded animals and care, by area" },
        { href: "/status", label: "Status", hint: "What is running right now" },
        { href: "/community/report", label: "Report an animal", hint: "No account needed" },
      ] },
    ],
    aside: { art: "banyan", line: "Sangam connects. Drishti discovers. Chakra executes. Kaju brings intelligence across everything.", href: "/platform", cta: "See how they fit together" },
  },
  {
    id: "solutions", label: "Solutions",
    cols: [
      { title: "By institution", links: [
        { href: "/for-governments", label: "Government", hint: "Procure, fund and verify public programmes" },
        { href: "/for-hospitals", label: "Public health", hint: "Bite reports, dose courses and laboratory results" },
        { href: "/for-ngos", label: "Animal health", hint: "Run funded programmes and prove the work" },
        { href: "/research", label: "Scientific research", hint: "Governed datasets, with provenance and limits" },
        { href: "/for-funders", label: "Enterprise intelligence", hint: "What a grant or contract produced, record by record" },
      ] },
      { title: "First programmes", links: [
        { href: "/abc-operations", label: "Animal birth control", hint: "Sterilisation with evidence at every step" },
        { href: "/solutions/abc-arv", label: "Rabies prevention", hint: "Doses recorded animal by animal" },
        { href: "/solutions/rescue-care", label: "Rescue and treatment", hint: "Every case closed with an outcome" },
        { href: "/for-feeders", label: "Community care", hint: "Know the animals you feed" },
      ] },
      { title: "By team", links: [
        { href: "/teams/municipal-reviewers", label: "Municipal reviewers" },
        { href: "/teams/coordinators", label: "Coordinators" },
        { href: "/teams/veterinarians", label: "Veterinarians" },
        { href: "/teams/field-staff", label: "Field staff" },
        { href: "/teams/leadership", label: "Leadership" },
      ] },
    ],
    aside: { art: "office", line: "Government procurement is where it starts: work an office can check before it pays.", href: "/for-governments", cta: "For governments" },
  },
  {
    id: "company", label: "Company",
    cols: [
      { title: "Junewell", links: [
        { href: "/our-story", label: "Our story", hint: "Why we are building this" },
        { href: "/customers", label: "Field partners", hint: "Who works with us, and in what capacity" },
        { href: "/pricing", label: "Pricing", hint: "How programmes are priced" },
      ] },
      { title: "Reading", links: [
        { href: "/blog", label: "Blog", hint: "Field guides and research notes" },
        { href: "/product-updates", label: "Product updates", hint: "What changed, and when" },
        { href: "/faq", label: "Questions", hint: "Common ones, plainly answered" },
      ] },
      { title: "Talk to us", links: [
        { href: "/demo", label: "Book a demo", hint: "A thirty-minute walkthrough" },
        { href: "/partner-apply", label: "Partner with us", hint: "Institutions, operators and universities" },
        { href: "/contact", label: "Contact" },
      ] },
    ],
    aside: { art: "tank", line: "Built in India, for the institutions that answer for animal and public health.", href: "/our-story", cta: "Read our story" },
  },
];

/** The two words that are pages, not sheets, and where they sit among the menus. */
export const SOLO: NavLink[] = [{ href: "/research", label: "Research" }, { href: "/docs", label: "Developers" }];

export const FOOT_COLS: [string, NavLink[]][] = [
  ["Platforms", [{ href: "/platforms/sangam", label: "Sangam" }, { href: "/platforms/drishti", label: "Drishti" }, { href: "/platforms/chakra", label: "Chakra" }, { href: "/platforms/kaju", label: "Kaju" }, { href: "/platform", label: "Technology" }, { href: "/roadmap", label: "Roadmap" }]],
  ["Solutions", [{ href: "/for-governments", label: "Government" }, { href: "/for-hospitals", label: "Public health" }, { href: "/for-ngos", label: "Animal health" }, { href: "/research", label: "Scientific research" }, { href: "/for-funders", label: "Enterprise intelligence" }]],
  ["Trust", [{ href: "/security", label: "Security" }, { href: "/data-governance", label: "Data governance" }, { href: "/status", label: "Status" }, { href: "/customers", label: "Field partners" }, { href: "/docs", label: "Developers" }, { href: "/licences", label: "Licences" }]],
  ["Company", [{ href: "/our-story", label: "Our story" }, { href: "/pricing", label: "Pricing" }, { href: "/blog", label: "Blog" }, { href: "/partner-apply", label: "Partner with us" }, { href: "/contact", label: "Contact" }, { href: "/explore", label: "The public map" }]],
];

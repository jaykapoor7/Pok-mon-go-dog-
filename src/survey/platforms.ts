/* The four platforms, as data: one module read by the homepage, the
   navigation, the footer and each platform's own page, so a name, a line
   or a stage is written once.

   Stages are stated plainly and conservatively. "Live" means it runs in
   the product on real records today. "In staging" means it runs on the
   demonstration site with sample records and no institution uses it yet.
   "In development" means it is being built. "Research" means it needs
   scientific or engineering work that has not been done, and no date is
   given. When the product changes, change the stage here and every page
   follows. */

export type Stage = "live" | "staging" | "building" | "research";
export const STAGES: { id: Stage; label: string; means: string }[] = [
  { id: "live", label: "Live", means: "Runs in the product today, on real records." },
  { id: "staging", label: "In staging", means: "Runs on the demonstration site with sample records. No institution uses it yet." },
  { id: "building", label: "In development", means: "Being built. Not available yet." },
  { id: "research", label: "Research", means: "Needs scientific or engineering work that is not done. No date is given." },
];
export const STAGE_LABEL = Object.fromEntries(STAGES.map((s) => [s.id, s.label])) as Record<Stage, string>;

export type PlatformId = "sangam" | "drishti" | "chakra" | "kaju";
export type App = { name: string; line: string; stage: Stage };
export type Platform = {
  id: PlatformId; name: string; means: string; role: string; verb: string; href: string;
  line: string; lede: string; art: "tank" | "banyan" | "office" | "centre";
  with: { kaju: string; gives: string; takes: string };
  apps: App[];
};

export const PLATFORMS: Platform[] = [
  {
    id: "sangam", name: "Sangam", means: "Confluence", role: "Data infrastructure, integration and records", verb: "Sangam connects.", href: "/platforms/sangam", art: "tank",
    line: "Collects, connects and governs what institutions each record, as one record with the source of every line.",
    lede: "Sangam is where fragmented information comes together. It collects records from the field and from the registers institutions already keep, resolves them to the same animals, places and institutions, and delivers them under each institution's own permissions.",
    with: { takes: "Chakra and field work write into Sangam as work is done.", gives: "Sangam supplies governed records to Drishti.", kaju: "In Sangam, Kaju investigates records, finds inconsistencies and prepares corrections for a person to confirm." },
    apps: [
      { name: "Field Capture", line: "Animals, visits and evidence recorded on a phone, with or without signal.", stage: "live" },
      { name: "Evidence and Provenance", line: "Every line keeps the register, person or device it came from.", stage: "live" },
      { name: "Permissions and Governance", line: "Each organisation and role opens what it is allowed to. Every change is kept.", stage: "live" },
      { name: "Data Integration", line: "Existing registers read in and labelled by source. Spreadsheets, PDF and GeoJSON out.", stage: "live" },
      { name: "Dataset Catalog", line: "Datasets listed with their provenance, coverage and limits.", stage: "live" },
      { name: "Data Quality and Validation", line: "Records checked against rules before anyone relies on them.", stage: "staging" },
      { name: "Record Explorer", line: "Any animal, place, event or institution, and everything it is linked to.", stage: "building" },
      { name: "Ontology Manager", line: "One definition of animals, populations, places, institutions, interventions and contracts.", stage: "building" },
      { name: "Data Pipelines", line: "Sources connected, transformed and monitored on a schedule.", stage: "building" },
      { name: "Data Exchange and Governed APIs", line: "Records delivered to other systems under contract and permission.", stage: "building" },
      { name: "Identity Studio", line: "One persistent identity for an animal across organisations, places and years.", stage: "research" },
      { name: "Entity Resolution", line: "Recognising the same animal in two registers, with a stated confidence.", stage: "research" },
    ],
  },
  {
    id: "drishti", name: "Drishti", means: "Vision", role: "Geospatial intelligence, analytics and research", verb: "Drishti discovers.", href: "/platforms/drishti", art: "banyan",
    line: "Turns connected records into maps, analysis, models and plans, with the unknown drawn as unknown.",
    lede: "Drishti is where an institution sees what its records add up to: by place, by programme and over time. It is built for analysis that can be checked, and for science that states its method and its uncertainty.",
    with: { takes: "Drishti reads governed records from Sangam.", gives: "What Drishti finds informs the decisions Chakra carries out.", kaju: "In Drishti, Kaju builds map layers and charts, runs analytical tools and reports what it did." },
    apps: [
      { name: "Interactive Maps", line: "Recorded animals and care, area by area. Public views never show exact locations.", stage: "live" },
      { name: "Population Intelligence", line: "Counts of records by area and over time. A count is never presented as an estimate.", stage: "live" },
      { name: "Analytics", line: "Programme figures that open down to the records underneath.", stage: "live" },
      { name: "Surveillance and Early Warning", line: "Bite reports, dose courses and laboratory results read together.", stage: "staging" },
      { name: "Geographic Layers", line: "Wards, facilities, coverage and field activity as layers an analyst can combine.", stage: "building" },
      { name: "Visualization Studio and Dashboard Builder", line: "Charts and dashboards an institution composes for itself.", stage: "building" },
      { name: "Spatial Analysis", line: "Clusters, gaps and distances, computed with named methods.", stage: "building" },
      { name: "Research Workspace", line: "Reproducible analysis on governed data, for institutions that study it.", stage: "building" },
      { name: "Intervention Planning and Scenario Comparison", line: "Options set side by side before resources are committed.", stage: "research" },
      { name: "Simulation and Optimization", line: "Population and transmission models, validated, with uncertainty reported.", stage: "research" },
      { name: "Model Lab and Digital Twins", line: "Models developed, versioned and tested against what happened.", stage: "research" },
      { name: "Outcome Evaluation", line: "Whether an intervention changed what it set out to change.", stage: "research" },
    ],
  },
  {
    id: "chakra", name: "Chakra", means: "Wheel", role: "Procurement, verification and operational intelligence", verb: "Chakra executes.", href: "/platforms/chakra", art: "office",
    line: "Where governments and institutions plan, procure, carry out and verify work, with a name on every decision.",
    lede: "Chakra is the operating environment for public programmes. An office sets what it pays for and on what evidence. Operators and field teams do the work on the same record. Each unit arrives checked, and an officer decides it by name.",
    with: { takes: "Chakra acts on what Drishti shows.", gives: "Work done in Chakra is recorded into Sangam as it happens.", kaju: "In Chakra, Kaju checks claims against contracts, prepares packages and drafts documents for an officer." },
    apps: [
      { name: "Field Operations", line: "Visits, rescues and follow-ups assigned, done and evidenced.", stage: "live" },
      { name: "Programme Management", line: "Animal birth control and vaccination programmes, step by step.", stage: "live" },
      { name: "Evidence Verification", line: "Veterinary sign-off and required evidence, checked on every unit.", stage: "live" },
      { name: "Compliance and Auditing", line: "Who did what, and when, on every record.", stage: "live" },
      { name: "Government Procurement", line: "Claims reviewed unit by unit by the office that pays.", stage: "staging" },
      { name: "Approvals", line: "Accepted or returned, with a name and a reason.", stage: "staging" },
      { name: "Contract Management", line: "Rates, required evidence and terms, agreed once and applied to every claim.", stage: "building" },
      { name: "Command Centre", line: "A programme's open work, exceptions and decisions in one place.", stage: "building" },
      { name: "Work Orders and Contractor Management", line: "Work issued to the operators a programme funds, and tracked to completion.", stage: "building" },
      { name: "Resource Allocation and Budget Tracking", line: "Teams, vehicles and money planned against what the record shows.", stage: "building" },
      { name: "Tenders", line: "From requirement to award, on the same record the work will be checked against.", stage: "building" },
      { name: "Decision Rooms and Outcome Monitoring", line: "Institutions deciding together, and following what came of it.", stage: "research" },
    ],
  },
  {
    id: "kaju", name: "Kaju", means: "Our AI", role: "Artificial intelligence, agents and automation", verb: "Kaju brings intelligence across everything.", href: "/platforms/kaju", art: "centre",
    line: "Connects AI to governed data, tools and authorised actions, inside the other three platforms and on its own.",
    lede: "Kaju works on the connected record with the permissions of the person asking. It finds, checks, drafts and prepares. It shows each step, cites each record, and stops before anything is saved, approved or sent.",
    with: { takes: "Kaju reads what the person asking may read, and nothing else.", gives: "What Kaju prepares becomes a change only when a person confirms it.", kaju: "Kaju is a platform of its own and the intelligence layer inside Sangam, Drishti and Chakra." },
    apps: [
      { name: "Kaju Workspace", line: "Ask for a job. The answer names the records behind it.", stage: "live" },
      { name: "Tool Integrations", line: "Kaju acts through the product's own checked tools, never around them.", stage: "live" },
      { name: "Human Approval", line: "Every change is a preview until a person confirms it.", stage: "live" },
      { name: "Execution History", line: "Each step Kaju took, in order, kept with the record.", stage: "live" },
      { name: "Document Intelligence", line: "Registers, forms and field notes read into draft records.", stage: "staging" },
      { name: "Model Catalog and Orchestration", line: "Model-agnostic: the right model for each task, under a spending limit.", stage: "building" },
      { name: "Knowledge Management", line: "An institution's own procedures and guidance, available to Kaju with their sources.", stage: "building" },
      { name: "AI Evaluations", line: "Every agent tested against known answers before it is trusted with work.", stage: "building" },
      { name: "Workflow Builder", line: "Repeated work described once and run with approvals where they belong.", stage: "building" },
      { name: "Agent Builder and Deployment", line: "Institutions composing their own agents on their own data.", stage: "research" },
      { name: "Application Builder", line: "Operational applications generated on the shared record.", stage: "research" },
      { name: "Voice and Multimodal Intelligence", line: "Speech and photographs as first-class inputs, in the languages field teams speak.", stage: "research" },
    ],
  },
];

export const platform = (id: PlatformId) => PLATFORMS.find((p) => p.id === id) as Platform;

/* What all four stand on. Stated as the architecture it is built toward. */
export const FOUNDATION: [string, string][] = [
  ["One ontology", "Animals, populations, places, institutions, diseases, interventions, contracts, resources, people and evidence, defined once."],
  ["Persistent identity", "An animal, a place or an institution keeps one identity across organisations and years."],
  ["Events and history", "What happened, in order, with who did it. Nothing is overwritten."],
  ["Provenance", "Every value carries where it came from. What no source holds is shown as not recorded."],
  ["Permissions", "By organisation, by role and by record. The same rules bind people, exports and AI."],
  ["Authorised actions", "Changes go through checked actions, so a rule holds wherever the change is made."],
];

/* Solutions are institutional problems, each solved with several platforms at once.
   Every one has its own page (src/survey/pages), which names these platforms and links to them. */
export type Solution = { key: string; name: string; line: string; href: string; art: "office" | "hospital" | "centre" | "tank" | "banyan" | "plot"; place: string; uses: PlatformId[] };
export const SOLUTIONS: Solution[] = [
  { key: "gov", name: "Government", line: "Fund and oversee public programmes, and see what they did, unit by unit.", href: "/for-governments", art: "banyan", place: "The banyan and market street", uses: ["chakra", "sangam", "drishti", "kaju"] },
  { key: "health", name: "Public health and rabies", line: "Bite reports, dose courses and laboratory results joined to the animals and areas they came from.", href: "/for-hospitals", art: "hospital", place: "The government hospital", uses: ["sangam", "drishti", "kaju"] },
  { key: "animal", name: "Animal population management", line: "Birth control and vaccination, animal by animal and ward by ward.", href: "/abc-operations", art: "centre", place: "The animal birth control centre", uses: ["sangam", "chakra", "drishti"] },
  { key: "procurement", name: "Procurement and verification", line: "Each claimed unit read against its contract before an officer accepts it.", href: "/solutions/procurement", art: "office", place: "The ward office", uses: ["chakra", "sangam", "kaju"] },
  { key: "research", name: "Research institutions", line: "Governed datasets with their provenance and limits, and a place to work on them.", href: "/research", art: "tank", place: "The tank", uses: ["sangam", "drishti"] },
  { key: "ngo", name: "NGOs and field operators", line: "Rescue, treatment and programme work, recorded once in the field with its evidence.", href: "/for-ngos", art: "plot", place: "The vacant plot", uses: ["chakra", "sangam", "kaju"] },
];

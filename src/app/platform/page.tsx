import { Download, FileSpreadsheet, Landmark, Mail, Map as MapIcon, MessageCircle } from "lucide-react";
import { ProductPage, Status } from "@/sp4/site/ProductPage";
import { AskUi, AuditUi, HeroWindow, ListUi, QueueUi, MiniWindow, ReportUi } from "@/sp4/home/ui";
import { fieldPartnerStrip } from "@/sp3/customers";

export const metadata = process.env.MARKETING_EXPERIENCE === "survey"
  ? { title: "Platform architecture · Junewell", description: "How Sangam, Drishti, Chakra and Kaju read and write one store of typed, permissioned records, with the object registry and the controls enforced in the database." }
  : { title: "Platform, Junewell", description: "One operating record for street-animal programmes: operations, Kaju and field intake, on the same data." };

/* The survey site has its own page here: the four platforms and their shared foundation (bundled only in that build, see next.config.mjs). */
const Technology: typeof import("@/survey/pages/Technology").TechnologyPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/pages/Technology").TechnologyPage : null;

export default function PlatformPage() {
  if (Technology) return <Technology />;
  return <ProductPage s={{
    id: "pf",
    dark: true,
    title: ["One record for", "every programme"],
    lede: "Intake, animals, treatment, evidence, review and reports, with Kaju working on the same data.",
    primary: { href: "/demo", label: "Book a demo" },
    secondary: { href: "#modules", label: "Take a tour" },
    hero: <div style={{ width: "min(1100px, 100%)" }}><HeroWindow /></div>,
    heroV: 2,
    strip: <><b>Field partners on Junewell</b>{fieldPartnerStrip().slice(0, 5).map((p) => <span key={p.name}>{p.name}</span>)}</>,
    pillars: {
      title: ["Built for programmes", "paid with public money"],
      items: [
        { t: "Grounded in your records", d: "Every screen, answer and report reads the same records your team creates. Nothing is estimated or generated." },
        { t: "Permissions at the database", d: "Row-level security decides what each member can read and change, for people and for Kaju alike." },
        { t: "Observable and auditable", d: "Every change is dated and named. Imported, reported and operator-created records stay distinguishable." },
      ],
    },
    splits: [
      { title: ["The day's work,", "in one queue"], body: "Requests, drafts from the field, follow-ups due and evidence gaps arrive in one place, ready to assign.", ui: <MiniWindow title="Home · Today" label="the operator's queue"><QueueUi v={0} /></MiniWindow>, v: 1 },
      { title: ["Answers that", "cite their records"], body: "Kaju searches what you are allowed to read, answers from those records and names its sources.", link: { href: "/ai", label: "Kaju" }, ui: <AskUi v={2} />, v: 2 },
      { title: ["History you", "can audit"], body: "Every change to a case writes a line with who, what and when, including changes prepared by Kaju and confirmed by a person.", link: { href: "/security", label: "Security" }, ui: <MiniWindow title="Case SP-1067 · History" label="a case's audit history"><AuditUi v={0} /></MiniWindow>, v: 3 },
      { id: "one-health", tag: <span className="s4-tag is-blue">In rollout</span>, title: ["One record across", "every institution"], body: "In a city programme, a bite recorded at a hospital becomes a follow-up for the field team, a sample for the laboratory and a decision for the programme cell. Each sees only its own part.", link: { href: "/for-hospitals", label: "Hospitals & laboratories" }, ui: <MiniWindow place="cell" title="Programme cell · Needs a decision" label="a programme cell’s open decisions"><ListUi title="Needs a decision" sub="City rabies programme · illustrative" rows={[["Rabies confirmed · HSR Layout", "Laboratory result with its method", "Decide", "flame"], ["Health centre short of immunoglobulin", "3 people mid-course · referral set", "Alert", "amber"], ["Animal follow-up unassigned", "Requested by a hospital 2 days ago", "Assign", "blue"]]} /></MiniWindow>, v: 0 },
      { title: ["Reports built", "from the work"], body: "Programme and municipal reports, evidence workbooks and exports, generated from accepted records with the method attached.", ui: <ReportUi v={5} />, v: 4 },
    ],
    modules: {
      title: ["Run and verify", "street-animal programmes"],
      lede: "Each module works on its own and better together.",
      items: [
        { label: "Operate", t: "ABC Operations & Verification", d: "Capture to accepted report for sterilisation and vaccination programmes.", href: "/abc-operations", cta: "Explore" },
        { label: "Assist", t: "Kaju", d: "Search, summarise, find gaps and prepare records for confirmation.", href: "/ai", cta: "Explore" },
        { label: "Intake", t: "WhatsApp field intake", d: "Field messages into draft records for review. Not yet connected.", href: "/whatsapp", cta: "Explore" },
        { label: "Care", t: "Rescue & care", d: "Requests, treatment and follow-ups for injured and sick animals.", href: "/solutions/rescue-care", cta: "Explore" },
        { label: "Oversee", t: "Government review", d: "Read-only review and acceptance of operator packages.", href: "/for-governments", cta: "Explore" },
        { label: "Health", t: "Bite care & PEP tracking", d: "A bite register and dose tracking at the treating facility, under clinical control. In rollout.", href: "/for-hospitals", cta: "Explore" },
        { label: "Laboratory", t: "Laboratory surveillance", d: "Samples, chain of custody and results, across species. In rollout.", href: "/for-hospitals", cta: "Explore" },
        { label: "Coordinate", t: "City programmes", d: "Partners, areas, coverage and alerts for a programme cell. In rollout.", href: "/for-governments", cta: "Explore" },
        { label: "Public", t: "Community reports & map", d: "Residents report animals and see recorded care by place.", href: "/for-community", cta: "Explore" },
      ],
    },
    tiles: {
      id: "integrations",
      title: ["Integrations,", "with their real status"],
      items: [
        { icon: <FileSpreadsheet size={20} />, title: "Excel & CSV registers", body: "Import past registers as they are. Rows keep their source and stay labelled as historical.", tag: <Status s="live" /> },
        { icon: <Download size={20} />, title: "PDF & XLSX exports", body: "Report packages, evidence workbooks and registers, exported whenever you need them.", tag: <Status s="live" /> },
        { icon: <Mail size={20} />, title: "Email", body: "Invitations, sign-in codes and demo requests are delivered by email.", tag: <Status s="live" /> },
        { icon: <MapIcon size={20} />, title: "Maps & embeds", body: "Coverage by place, and a public map you can embed on your own site.", tag: <Status s="live" /> },
        { icon: <MessageCircle size={20} />, title: "WhatsApp Cloud API", body: "Built and tested against the staging database; awaiting a verified number and Meta approval.", tag: <Status s="off" /> },
        { icon: <Landmark size={20} />, title: "Government portals", body: "No municipal system is connected. We will integrate with a department's system only when it asks.", tag: <Status s="planned" /> },
      ],
    },
    faq: [
      ["Is Kaju a separate system?", "No. Kaju uses the same database and permissions as the rest of Junewell. There is no separate copy of your data."],
      ["Where is our data hosted?", "On Supabase (managed Postgres) and Vercel. Database row-level security isolates each organisation's records."],
      ["Does it work on a phone?", "Yes. Field staff capture on a phone browser, into the same record the office sees."],
    ],
  }} />;
}

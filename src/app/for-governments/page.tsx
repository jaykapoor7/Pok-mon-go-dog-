import { ClipboardCheck, Eye, FileCheck2, History, Landmark, MessageSquareWarning } from "lucide-react";
import { ProductPage, Status } from "@/sp4/site/ProductPage";
import { GovUi, ListUi, MiniWindow, PackageListUi, ReportUi } from "@/sp4/home/ui";

/* The survey site has its own page here (bundled only in that build, see next.config.mjs). */
const Survey: typeof import("@/survey/pages/Government").GovernmentPage | null = process.env.MARKETING_EXPERIENCE === "survey" ? require("@/survey/pages/Government").GovernmentPage : null;

export const metadata = Survey ? { title: "Programme oversight for funding offices · Junewell", description: "A funding office reviews the work a programme claims against the field record for each unit, and reads coverage by ward." } : {
  title: "Government oversight, Junewell",
  description: "For municipal offices that fund ABC and anti-rabies programmes: review operator report packages on the same record, query exceptions and record acceptance.",
};

export default function GovernmentPage() {
  if (Survey) return <Survey />;
  return <ProductPage s={{
    id: "gov",
    eyebrow: "Government oversight",
    title: ["Check the work", "before you pay for it"],
    lede: "Every procedure your operator claims, with its evidence. Query what does not add up and accept on the same record.",
    primary: { href: "/demo?type=pilot", label: "Request a government demo" },
    secondary: { href: "/abc-operations", label: "How operators record the work" },
    hero: <MiniWindow title="Reviewing office · Packages" label="the reviewing office's package list" active={4}><PackageListUi /></MiniWindow>,
    heroV: 4,
    pillars: {
      title: ["Oversight without", "a second system"],
      lede: "The operator starts the record. Your office joins it when ready, instead of receiving a spreadsheet of totals.",
      items: [
        { t: "Animal-level evidence", d: "Every count in a package opens to the animals behind it: capture, surgery, vaccination, release and photos." },
        { t: "Exceptions, explained", d: "Missing evidence and possible duplicates are listed with the operator's explanation, not hidden in a total." },
        { t: "Read-only by design", d: "Reviewers cannot edit operator records. Queries and acceptance are recorded separately, with names and dates." },
      ],
    },
    splits: [
      { tag: <Status s="staging" />, title: ["Review a package", "in minutes, not weeks"], body: "Before you open a package, Kaju checks each claim against its evidence, vet sign-off and contract rate. You decide every line.", ui: <GovUi v={2} />, v: 0 },
      { id: "programme", tag: <span className="s4-tag is-blue">In rollout</span>, title: ["One view of a", "city-wide programme"], body: "Hospitals, health centres, field teams and the laboratory each work in their own place. The programme cell sees what needs a decision, as counts and never as patient records.", link: { href: "/for-hospitals", label: "Hospitals & laboratories" }, ui: <MiniWindow place="cell" title="Programme cell · Needs a decision" label="a programme cell’s open decisions"><ListUi title="Needs a decision" sub="City rabies programme · illustrative" rows={[["Health centre short of immunoglobulin", "3 people mid-course · referral set", "Alert", "amber"], ["Animal follow-up unassigned", "Requested by a hospital 2 days ago", "Assign", "blue"], ["Ward coverage 71%", "Against the stated dog population estimate", "On target", "green"]]} /></MiniWindow>, v: 3 },
      { tag: <Status s="live" />, title: ["Reports with", "their method attached"], body: "Totals by ward and week, the evidence index and the exceptions log, exported to PDF and XLSX for your file.", ui: <ReportUi v={3} />, v: 5 },
    ],
    tiles: {
      title: ["What a reviewer", "can and cannot do"],
      items: [
        { icon: <Eye size={20} />, title: "Read submitted packages", body: "Only the packages an operator has submitted to your office, and the records inside them." },
        { icon: <MessageSquareWarning size={20} />, title: "Raise a query", body: "Ask about any exception. The operator answers on the record." },
        { icon: <FileCheck2 size={20} />, title: "Decide each claim", body: "Accept, query, return or reject individual animal claims with your name and note, then close the package with partial totals. Nothing is accepted automatically, and Junewell does not process payments." },
        { icon: <ClipboardCheck size={20} />, title: "Cannot edit records", body: "Operator records stay the operator's. Reviewers cannot change them." },
        { icon: <History size={20} />, title: "Full history", body: "Every submission, query, answer and acceptance is kept in order." },
        { icon: <Landmark size={20} />, title: "Your procurement", body: "We work within how your department buys. We do not claim compliance with a tender we have not read." },
      ],
    },
    note: <><b>Where this is today.</b> The operator side is live. The reviewer role, package submission, queries and acceptance are built and tested in our staging environment and are offered as part of a pilot with an operator you already fund. No municipality has accepted a package on Junewell yet.</>,
    faq: [
      ["Do we need to buy anything to review?", "A pilot is scoped with you and the operator you fund before any work begins. Pricing is agreed per programme."],
      ["Can we compare operators?", "Once more than one operator submits packages to your office, yes: by ward, period and evidence completeness."],
      ["Can a state see its cities?", "Yes. Programmes nest: a state cell sees the counts each city programme shares, never patient records."],
      ["Does Junewell replace our existing systems?", "No. It holds the programme record. We integrate with a department's system only when it asks."],
    ],
    close: { a: "Ask your operator for", b: "a package you can check.", primary: { href: "/demo?type=pilot", label: "Request a government demo" }, secondary: { href: "/abc-operations", label: "See the operator workflow" } },
  }} />;
}

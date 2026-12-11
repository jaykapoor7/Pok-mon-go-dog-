/* What each platform is made of: its product architecture as named
   parts, each with one plain line and how far it has got. Read from the
   capability audit (docs/PLATFORM-ROADMAP.md, section 3) and nothing
   else, in four words: Live (works in the product today), In the demo
   (works on this site, on sample data), In build, Planned. A hairline
   list beside the platform's own painting, which carries one card: what
   the four words mean and how many parts each holds. */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ArtName } from "../art";
import type { PlatformId } from "../platforms";
import { PfScene, type Cam } from "./pf-scene";
import { PfCard } from "./pf-shared";
import "./pf-arch.css";

export type PartStatus = "live" | "demo" | "build" | "planned";
export const STATUS: Record<PartStatus, { word: string; means: string; cls: string }> = {
  live: { word: "Live", means: "Works in the product today", cls: "is-live" },
  demo: { word: "In the demo", means: "Works on this site, on sample data", cls: "is-demo" },
  build: { word: "In build", means: "Being built now", cls: "is-ahead" },
  planned: { word: "Planned", means: "Described, not built", cls: "is-research" },
};
export type Part = { name: string; line: string; status: PartStatus; href?: string; go?: string };

const EXPLORE = "/capabilities/data-exploration", MODELS = "/capabilities/applied-models", APPS = "/capabilities/application-development";

export const PARTS: Record<PlatformId, Part[]> = {
  sangam: [
    { name: "File uploads", status: "live", line: "Spreadsheets read in through a staged import that keeps each row's source. Animal registers today." },
    { name: "Database connections", status: "planned", line: "Postgres, BigQuery and Sheets, connected read-only and refreshed on a schedule." },
    { name: "Schemas", status: "planned", line: "Entity types an organisation defines for itself. Today the types are fixed in code." },
    { name: "Entity resolution", status: "live", line: "Identifier lookup, exact duplicates and photo similarity for animals. Calibrated matching is planned." },
    { name: "Transformations", status: "planned", line: "Transforms you define and version. Today the pipelines are fixed: imports and area roll-ups." },
    { name: "Lineage", status: "live", line: "Every value keeps its source, the import it came in with and its history of changes." },
    { name: "Governance", status: "live", line: "Row-level permissions, roles, small-count suppression and an audit log of every change." },
  ],
  drishti: [
    { name: "Maps and layers", status: "live", line: "Maps with H3 areas and three fixed layers. A layer editor for any dataset is planned." },
    { name: "Dashboards", status: "planned", line: "Saved maps with charts and filters. Today dashboards are fixed pages." },
    { name: "SQL", status: "planned", line: "Read-only SQL over a project's datasets." },
    { name: "Charts", status: "demo", line: "Charts from any table, including a CSV of your own, in the data explorer.", href: EXPLORE, go: "Open the data explorer" },
    { name: "Time series", status: "live", line: "Monthly series and spike alerts on the records an organisation keeps." },
    { name: "Cohorts", status: "demo", line: "Narrow by place, time and any column, and watch the group take shape.", href: EXPLORE, go: "Build a cohort" },
    { name: "Scientific models", status: "demo", line: "Four versioned models with stated assumptions, run here on sample data. Inside workspaces, in build.", href: MODELS, go: "Applied models" },
  ],
  chakra: [
    { name: "Field collection", status: "live", line: "Capture on a phone without signal, encrypted on the device, sent once when there is signal." },
    { name: "Workflows", status: "live", line: "Tasks, handoffs, work zones and missions, each moving through set states." },
    { name: "Approvals", status: "live", line: "Accepted or returned by a named person, with a reason kept on the record." },
    { name: "Verification", status: "live", line: "Each claim checked against contract rules and its evidence. Built for sterilisation claims today." },
    { name: "Reporting", status: "live", line: "Fixed report types, delivered as branded PDF. Reports from dashboards are planned." },
    { name: "Application building", status: "build", line: "Forms and workflows an organisation sets up itself. Today forms are fixed templates.", href: APPS, go: "Try the builder preview" },
  ],
  kaju: [
    { name: "Querying authorised data", status: "live", line: "Answers from the records the person asking may read, each one cited." },
    { name: "Running analyses", status: "live", line: "Counts, comparisons and checks, run through the product's own tested tools." },
    { name: "Invoking models", status: "live", line: "The four runnable library models, as read-only tools, with their assumptions stated.", href: MODELS, go: "Applied models" },
    { name: "Generating visualisations", status: "live", line: "Charts and tables inside its answers, drawn from the records it cites." },
    { name: "Building workflows", status: "planned", line: "Repeated work described once, then run with approvals where they belong." },
    { name: "Preparing actions with approval", status: "live", line: "Changes prepared at five levels of permission. Nothing is written until a person confirms." },
  ],
};

export function StatusWord({ s }: { s: PartStatus }) {
  return <span className={`sy-st ${STATUS[s].cls}`}>{STATUS[s].word}</span>;
}

/** The hairline list: a name and its status on one line, a plain line under it. */
export function PartList({ parts, label }: { parts: Part[]; label: string }) {
  return (
    <ul className="pf-parts" aria-label={label}>
      {parts.map((x) => (
        <li key={x.name}>
          <p className="pf-parts-k"><b>{x.name}</b><StatusWord s={x.status} /></p>
          <p className="pf-parts-l">{x.line}{x.href ? <> <Link href={x.href} className="pf-parts-go">{x.go ?? "See it"}<ArrowRight size={13} aria-hidden /></Link></> : null}</p>
        </li>
      ))}
    </ul>
  );
}

/** What the four words mean, counted on this list: the one card the painting carries. */
export function StatusKey({ parts }: { parts: Part[] }) {
  const order: PartStatus[] = ["live", "demo", "build", "planned"];
  return (
    <PfCard title="How far each part has got" demo={false} className="pf-key">
      <dl className="pf-key-rows">
        {order.map((s) => { const n = parts.filter((x) => x.status === s).length; return (
          <div key={s} className={n ? undefined : "is-zero"}>
            <dt><StatusWord s={s} /></dt>
            <dd><b>{n}</b> {STATUS[s].means.charAt(0).toLowerCase() + STATUS[s].means.slice(1)}</dd>
          </div>
        ); })}
      </dl>
    </PfCard>
  );
}

const SCENE: Record<PlatformId, { art: ArtName; cam: Cam; phone: Cam; label: string }> = {
  sangam: { art: "tank", cam: [760, 560, 1180], phone: [760, 560, 1000], label: "The tank, painted: water gathered from many streams, as Sangam gathers sources." },
  drishti: { art: "banyan", cam: [700, 520, 1160], phone: [700, 520, 980], label: "The banyan and the market street, painted: a place Drishti reads by area and over time." },
  chakra: { art: "plot", cam: [800, 520, 1180], phone: [800, 540, 980], label: "The vacant plot, painted, with a field team at work: where Chakra's forms are filled in." },
  kaju: { art: "centre", cam: [760, 440, 1200], phone: [700, 420, 1000], label: "The birth control centre, painted: one place where Kaju answers from authorised records." },
};

/** The section: the painting on the left with its card, the words and the list on the right. */
export function PfArch({ pf, name, title, lede }: { pf: PlatformId; name: string; title: string; lede: string }) {
  const parts = PARTS[pf];
  const sc = SCENE[pf];
  return (
    <section className="pf-sec pf-arch" id="parts" aria-labelledby="pf-parts-h" data-sy-sheet="" data-sy-name="What it is made of">
      <div className="sy-wrap pf-split is-flip">
        <div className="pf-copy">
          <h2 id="pf-parts-h" className="pf-h2">{title}</h2>
          <p className="pf-lede">{lede}</p>
          <PartList parts={parts} label={`The parts of ${name}, with how far each has got`} />
        </div>
        <div className="pf-art">
          <PfScene art={sc.art} cams={[sc.cam]} camsPhone={[sc.phone]} layers={[null]} ratio={[0.96, 1.08]} cardAt="bl" sizes="(max-width: 960px) 150vw, 1000px"
            label={sc.label} className="pf-arch-sc" card={<StatusKey parts={parts} />} />
        </div>
      </div>
    </section>
  );
}

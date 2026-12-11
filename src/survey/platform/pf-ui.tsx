/* The platform pages' opening pictures: the software itself, not a
   painting. Each is a product window.

   Sangam: the ontology registry the product reads (src/lib/ontology),
   type by type, handed in by the page. Drishti: a sample dataset drawn
   as a map by site and a monthly series, with the explorer's own chart
   parts. Chakra: a review queue, each unit with its evidence, checks and
   decision. Kaju: one run, step by step, with the tool and permission
   level of each step, computed with the model library on the sample
   coverage survey. Sample figures are labelled once, in the window bar.

   CapList is the hairline list of what a platform does: a name and one
   full sentence. Availability by feature lives on /roadmap. */

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Check, CornerDownLeft } from "lucide-react";
import { DATASETS, int } from "../explorer/data";
import { FxWindow } from "../fx/parts";
import { MiniLine, MiniMap } from "../workspace/minis";
import { COVERAGE, COVERAGE_NAME, PLAN, PLAN_NAME } from "../workspace/scene";
import "../workspace/workspace.css";
import "./pf-arch.css";
import "./pf-ui.css";

export type Cap = { name: string; line: ReactNode; href?: string; go?: string };

export function CapList({ items, label }: { items: Cap[]; label: string }) {
  return (
    <ul className="pf-parts pfu-caps" aria-label={label}>
      {items.map((x) => (
        <li key={x.name}>
          <p className="pf-parts-k"><b>{x.name}</b></p>
          <p className="pf-parts-l">{x.line}{x.href ? <> <Link href={x.href} className="pf-parts-go">{x.go}<ArrowRight size={13} aria-hidden /></Link></> : null}</p>
        </li>
      ))}
    </ul>
  );
}

/** The one availability line a page carries. */
export function Ahead({ children }: { children: ReactNode }) {
  return <p className="pfu-ahead">{children} <Link href="/roadmap" className="pf-parts-go">Availability by feature is on the roadmap<ArrowRight size={13} aria-hidden /></Link></p>;
}

/* ── Drishti: a dataset as a map and a series ───────────────────────── */
export function DrWindow() {
  const ds = DATASETS.find((d) => d.id === "coldchain")!;
  const share = ds.measures.find((m) => m.id === "exc")!, count = ds.measures.find((m) => m.id === "n")!;
  return (
    <div className="pfu">
      <FxWindow title={`${ds.name}: ${int(ds.rows.length)} ${ds.records}, ${ds.areas.length} ${ds.nouns}`} tag="Sample data">
        <div className="pfu-dr">
          <div>
            <p className="pfu-k">{share.label} by {ds.noun}</p>
            <MiniMap ds={ds} rows={ds.rows} m={share} />
          </div>
          <div>
            <p className="pfu-k">{count.label} per month</p>
            <MiniLine ds={ds} rows={ds.rows} m={count} />
          </div>
        </div>
      </FxWindow>
    </div>
  );
}

/* ── Chakra: a review queue ─────────────────────────────────────────── */
const QUEUE: { ref: string; site: string; evidence: [number, number]; checks: [number, number]; state: "accepted" | "returned" | "open"; note: string }[] = [
  { ref: "WU-0921", site: "Site 04", evidence: [5, 5], checks: [8, 8], state: "accepted", note: "Accepted by the programme officer, 2 Oct" },
  { ref: "WU-0922", site: "Site 04", evidence: [5, 5], checks: [8, 8], state: "accepted", note: "Accepted by the programme officer, 2 Oct" },
  { ref: "WU-0923", site: "Site 11", evidence: [4, 5], checks: [7, 8], state: "returned", note: "Returned: completion photograph missing" },
  { ref: "WU-0924", site: "Site 11", evidence: [5, 5], checks: [7, 8], state: "returned", note: "Returned: amount above the contract rate" },
  { ref: "WU-0925", site: "Site 02", evidence: [5, 5], checks: [8, 8], state: "open", note: "Waiting for a decision" },
];
export function CkWindow() {
  return (
    <div className="pfu">
      <FxWindow title="Review queue: September package, 5 of 42 units" tag="Sample data">
        <table className="pfu-q">
          <thead><tr><th scope="col">Unit</th><th scope="col">Evidence</th><th scope="col">Contract checks</th><th scope="col">Decision</th></tr></thead>
          <tbody>
            {QUEUE.map((q) => (
              <tr key={q.ref} className={`is-${q.state}`}>
                <th scope="row"><span className="sy-code">{q.ref}</span><small>{q.site}</small></th>
                <td>{q.evidence[0]} of {q.evidence[1]}</td>
                <td>{q.checks[0]} of {q.checks[1]}</td>
                <td><i aria-hidden />{q.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </FxWindow>
    </div>
  );
}

/* ── Kaju: one run, step by step ────────────────────────────────────── */
const pc = (v: number) => `${Math.round(v * 100)}%`;
export function KjWindow() {
  const cov = COVERAGE?.ok ? COVERAGE.output : null, plan = PLAN?.ok ? PLAN.output : null;
  const steps: { did: string; tool: string; level: string; out: ReactNode }[] = [
    { did: "Read the survey", tool: "Dataset query", level: "Level 0, read-only", out: cov ? `${cov.rows.length} areas, read with the asker's permissions` : "Read with the asker's permissions" },
    { did: "Estimated coverage", tool: COVERAGE_NAME, level: "Level 0, read-only", out: cov ? `${cov.reached} of ${cov.rows.length} areas reach ${pc(cov.target)}; overall ${pc(cov.pooled.coverage)} (${pc(cov.pooled.lower)} to ${pc(cov.pooled.upper)})` : "Coverage by area with a 95% interval" },
    { did: "Allocated team-days", tool: PLAN_NAME, level: "Level 0, read-only", out: plan ? `${plan.used} of ${plan.budget} team-days used; ${plan.reaching} areas would reach the target` : "Team-days by area" },
    { did: "Drafted tasks", tool: "Task proposal", level: "Needs confirmation", out: plan ? `${plan.tasks.length} tasks drafted, none saved` : "Tasks drafted, none saved" },
  ];
  return (
    <div className="pfu">
      <FxWindow title="Kaju" tag="Sample data">
        <div className="pfu-kj">
          <p className="pfu-kj-q"><span>Which areas are below the coverage target, and where should next week&rsquo;s team-days go?</span><i aria-hidden><CornerDownLeft size={14} /></i></p>
          <ol className="pfu-kj-steps">
            {steps.map((s, i) => (
              <li key={s.did} className={i === steps.length - 1 ? "is-wait" : undefined}>
                <i aria-hidden>{i === steps.length - 1 ? i + 1 : <Check size={11} strokeWidth={3} />}</i>
                <p><b>{s.did}</b><span>{s.tool}</span><em>{s.level}</em></p>
                <p className="pfu-kj-out">{s.out}</p>
              </li>
            ))}
          </ol>
          {plan ? (
            <ul className="pfu-kj-tasks" aria-label="Draft tasks waiting for confirmation">
              {plan.tasks.slice(0, 3).map((t) => <li key={t.area}><span>Vaccination round, {t.area}</span><b>{t.teamDays} team-days</b><em>Draft</em></li>)}
            </ul>
          ) : null}
        </div>
      </FxWindow>
    </div>
  );
}

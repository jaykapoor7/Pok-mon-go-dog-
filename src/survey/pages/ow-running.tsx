/* What is running, shown with the product's own screens: the phones a
   field team carries, the package review a paying office opens, and
   coverage by ward. Each carries the stage of the application it is,
   read from platforms.ts, so the label moves when the product does.
   Every figure on these screens is sample data, and each says so. */

import type { CSSProperties, ReactNode } from "react";
import { STAGE_LABEL, platform, type PlatformId, type Stage } from "../platforms";
import { Review } from "../Review";
import { AhCoverage } from "./ah-Coverage";
import { CapturePhone, Phone } from "./op-bits";
import "./ah.css";
import "./op.css";

const CLS: Record<Stage, string> = { live: "is-live", staging: "is-demo", building: "is-ahead", research: "is-research" };

/** An application as platforms.ts states it. Throws at build time if the name is not there. */
export function app(pf: PlatformId, name: string) {
  const p = platform(pf), a = p.apps.find((x) => x.name === name);
  if (!a) throw new Error(`${p.name} has no application "${name}"`);
  return { ...a, pf: p.name };
}

export function StageTag({ stage }: { stage: Stage }) {
  return <span className={`sy-st ${CLS[stage]}`}>{STAGE_LABEL[stage]}</span>;
}

/** A product screen with its stage over it. */
export function Shot({ pf, name, children, className = "" }: { pf: PlatformId; name: string; children: ReactNode; className?: string }) {
  const a = app(pf, name);
  return (
    <div className={`ow-shot ${className}`} data-pf={pf}>
      <p className="ow-shot-cap"><StageTag stage={a.stage} /><b>{a.pf} · {a.name}</b><span>Sample records. Demo data.</span></p>
      {children}
    </div>
  );
}

const STOPS: [string, string, string, string][] = [
  ["Post-operative check", "SP-D-4K7M2Q, vacant plot", "Day 3", "is-warn"],
  ["Draft to confirm", "New capture, the banyan", "Review", "is-blue"],
  ["Hospital follow-up", "Market street", "Visit", "is-blue"],
];

export function OwField() {
  return (
    <Shot pf="sangam" name="Field Capture" className="is-field">
      <div className="ow-phones">
        <Phone label="The day's stops on a field team's phone. Demo data.">
          <div className="op-ph-bar"><b>Today</b><span className="op-chip">3 stops</span></div>
          <ol className="op-stops">{STOPS.map(([t, r, n, c], k) => <li key={t} style={{ "--i": k } as CSSProperties}><i aria-hidden>{k + 1}</i><span><b>{t}</b><small>{r}</small></span><em className={`sy-v ${c}`}>{n}</em></li>)}</ol>
          <p className="op-saved op-start"><span>Start the route</span><b>8:30 am</b></p>
        </Phone>
        <CapturePhone />
      </div>
    </Shot>
  );
}

export function OwReview() {
  return <Shot pf="chakra" name="Government Procurement" className="is-review"><Review /></Shot>;
}

export function OwCoverage() {
  return <Shot pf="drishti" name="Population Intelligence" className="is-cover"><AhCoverage /></Shot>;
}

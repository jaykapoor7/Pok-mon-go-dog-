/* What the four platform pages share, now that each is told as Felt
   tells a page: every section carried by one painting with the data
   drawn on it, the words short and to the left.

   ShownHere: one quiet line saying the example is the first deployment,
   not the edge of the platform. PfSec: a section, words on the left
   (5 of 12 columns), the painting on the right, bleeding toward the
   edge; on a phone the painting comes first. PfNextSec: where it goes
   next, three painted vignettes. PfStages: every application of a
   platform by the stage platforms.ts gives it (no longer on the
   platform pages, which state their parts in pf-arch.tsx). PfCard: the
   one white card a painting may carry. */

import type { ReactNode } from "react";
import { StageMark } from "../PlatformBits";
import { STAGES, platform, type PlatformId } from "../platforms";
import "./pf-shared.css";

export function ShownHere({ children }: { children?: ReactNode }) {
  return <p className="pf-shown"><i aria-hidden />{children ?? "Shown here: animal health, our first deployment."}</p>;
}

export function PfSec({ id, name, eyebrow, title, lede, art, children, flip = false, tail }: {
  id?: string; name: string; eyebrow: ReactNode; title: ReactNode; lede: ReactNode; art: ReactNode; children?: ReactNode; flip?: boolean; tail?: ReactNode;
}) {
  const hid = `pf-${(id ?? name).toLowerCase().replace(/[^a-z0-9]+/g, "-")}-h`;
  return (
    <section className="pf-sec" id={id} aria-labelledby={hid} data-sy-sheet="" data-sy-name={name}>
      <div className={`sy-wrap pf-split${flip ? " is-flip" : ""}`}>
        <div className="pf-copy">
          <p className="fx-eyebrow">{eyebrow}</p>
          <h2 id={hid} className="pf-h2">{title}</h2>
          <p className="pf-lede">{lede}</p>
          {children}
        </div>
        <div className="pf-art">{art}</div>
      </div>
      {tail}
    </section>
  );
}

/** Every application of one platform, as a few hairline rows, one per stage. */
export function PfStages({ pf }: { pf: PlatformId }) {
  const p = platform(pf);
  return (
    <div className="pf-stages">
      <div className="pf-stages-k">
        <h3 className="pf-stages-h">Every {p.name} application</h3>
        <p className="pf-stages-p">{p.apps.length} applications on one record, each marked for how far it has got.</p>
      </div>
      <dl>
        {STAGES.map((s) => { const apps = p.apps.filter((a) => a.stage === s.id); return apps.length ? (
          <div key={s.id}>
            <dt><StageMark stage={s.id} /></dt>
            <dd>{apps.map((a) => a.name).join(", ")}</dd>
          </div>
        ) : null; })}
      </dl>
    </div>
  );
}

/** Where it goes next: a short head and three painted vignettes. How far each part of the platform has got is said once, higher up (pf-arch.tsx). */
export function PfNextSec({ title, lede, children }: { pf: PlatformId; title: ReactNode; lede: ReactNode; children: ReactNode }) {
  return (
    <section className="pf-sec pf-nextsec" id="next" aria-labelledby="pf-next-h" data-sy-sheet="" data-sy-name="Where it goes next">
      <div className="sy-wrap">
        <div className="pf-head">
          <p className="fx-eyebrow">Where it goes next</p>
          <h2 id="pf-next-h" className="pf-h2">{title}</h2>
          <p className="pf-lede">{lede}</p>
        </div>
        {children}
        <p className="pf-foot">{NEXT_NOTE}</p>
      </div>
    </section>
  );
}

/** The one card a painting carries: white, a hairline, a soft shadow, small type, and a Demo data tag where it shows figures. */
export function PfCard({ title, sub, demo = true, children, className = "", tag }: { title: ReactNode; sub?: ReactNode; demo?: boolean; children?: ReactNode; className?: string; tag?: ReactNode }) {
  return (
    <div className={`pf-card ${className}`}>
      <header><b>{title}</b>{tag ?? (demo ? <em className="pf-demo">Demo data</em> : null)}</header>
      {sub ? <p className="pf-card-sub">{sub}</p> : null}
      {children}
    </div>
  );
}

/** A card's rows: a label, and a value with an optional mark. */
export function PfRows({ rows }: { rows: [ReactNode, ReactNode, ("ok" | "warn" | "shut" | "pf" | "none")?][] }) {
  return (
    <dl className="pf-rows">
      {rows.map(([k, val, tone], n) => <div key={n} className={tone ? `is-${tone}` : undefined}><dt>{k}</dt><dd>{val}</dd></div>)}
    </dl>
  );
}

const NEXT_NOTE = "Each field is marked for how far it has got. No institution there uses this yet.";

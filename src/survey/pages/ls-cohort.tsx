"use client";

/* A cohort, built by switching three criteria. The figure is the flow
   diagram a study report carries: records in, what each criterion
   removed and why, and the cohort left for analysis. The counts come
   from one fixed table of invented records, so the same switches always
   give the same numbers. */

import { useRef, useState, type CSSProperties } from "react";
import { useInView } from "../fx/useInView";

type Row = { win: boolean; area: "urban" | "peri" | "rural"; follow: boolean; n: number };
/* the whole demonstration dataset, as counts by the three things a criterion can ask */
const TABLE: Row[] = [
  { win: true, area: "urban", follow: true, n: 212 }, { win: true, area: "urban", follow: false, n: 96 },
  { win: true, area: "peri", follow: true, n: 188 }, { win: true, area: "peri", follow: false, n: 84 },
  { win: true, area: "rural", follow: true, n: 164 }, { win: true, area: "rural", follow: false, n: 118 },
  { win: false, area: "urban", follow: true, n: 74 }, { win: false, area: "urban", follow: false, n: 68 },
  { win: false, area: "peri", follow: true, n: 52 }, { win: false, area: "peri", follow: false, n: 61 },
  { win: false, area: "rural", follow: true, n: 47 }, { win: false, area: "rural", follow: false, n: 84 },
];
const RULES: { id: string; name: string; note: string; kept: string; out: string; keep: (r: Row) => boolean }[] = [
  { id: "win", name: "First dose inside the study window", note: "Months 0 to 12", kept: "Dosed in the window", out: "No dose in the window", keep: (r) => r.win },
  { id: "area", name: "Rural and peri-urban areas only", note: "By the area type on the record", kept: "Rural or peri-urban", out: "Urban areas", keep: (r) => r.area !== "urban" },
  { id: "follow", name: "Follow-up recorded within 90 days", note: "At least one visit after the dose", kept: "Followed up", out: "No follow-up on record", keep: (r) => r.follow },
];
const sum = (rows: Row[]) => rows.reduce((n, r) => n + r.n, 0);
const TOTAL = sum(TABLE);
const fmt = (n: number) => n.toLocaleString("en-GB");
const pct = (n: number, of: number) => (of ? Math.round((n / of) * 100) : 0);
const MIX: { id: Row["area"]; name: string }[] = [{ id: "rural", name: "Rural" }, { id: "peri", name: "Peri-urban" }, { id: "urban", name: "Urban" }];

export function LsCohort() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root);
  const [use, setUse] = useState([true, true, false]);
  let rows = TABLE;
  const steps = RULES.map((rule, k) => {
    const before = sum(rows);
    if (use[k]) rows = rows.filter(rule.keep);
    const after = sum(rows);
    return { rule, on: use[k], after, cut: before - after };
  });
  const final = steps[steps.length - 1].after;
  const applied = use.filter(Boolean).length;
  const mix = MIX.map((m) => ({ ...m, n: sum(rows.filter((r) => r.area === m.id)) }));
  const followed = sum(rows.filter((r) => r.follow));
  return (
    <div ref={root} className={`ls-co${seen ? " is-in" : ""}`}>
      <div className="ls-co-side">
        <div className="ls-co-rules" role="group" aria-label="Inclusion criteria">
          <p className="ls-label">Inclusion criteria</p>
          {RULES.map((rule, k) => (
            <button key={rule.id} type="button" role="switch" aria-checked={use[k]} onClick={() => setUse((u) => u.map((v, j) => (j === k ? !v : v)))}>
              <i aria-hidden />
              <span><b>{rule.name}</b><small>{rule.note}</small></span>
            </button>
          ))}
        </div>
        <p className="ls-co-n" aria-live="polite">
          <b>{fmt(final)}</b>
          <span>records in the cohort, {pct(final, TOTAL)}% of {fmt(TOTAL)}. {applied === 0 ? "No criteria applied." : `${applied} of 3 criteria applied.`}</span>
        </p>
        <div className="ls-co-mix">
          <p className="ls-label">The cohort by area type</p>
          <span className="ls-co-bar" aria-hidden>{mix.map((m) => <i key={m.id} className={`is-${m.id}`} style={{ flexGrow: m.n }} />)}</span>
          <dl>
            {mix.map((m) => <div key={m.id} className={m.n ? undefined : "is-none"}><dt><i className={`is-${m.id}`} aria-hidden />{m.name}</dt><dd>{fmt(m.n)}<small>{pct(m.n, final)}%</small></dd></div>)}
            <div className="is-follow"><dt>Follow-up within 90 days</dt><dd>{fmt(followed)}<small>{pct(followed, final)}%</small></dd></div>
          </dl>
        </div>
      </div>
      <div className="ls-flow" role="img" aria-label={`Flow of records. ${fmt(TOTAL)} records in connected sources. ${steps.map((s) => (s.on ? `${s.rule.out}: ${fmt(s.cut)} excluded, ${fmt(s.after)} remain.` : `${s.rule.name}: not applied.`)).join(" ")} Analysis cohort: ${fmt(final)}.`}>
        <div className="ls-flow-top"><b>Flow of records</b><span className="ls-demo">Demo data</span></div>
        <div className="ls-flow-node" style={{ "--v": 1 } as CSSProperties}>
          <p><span>Records in connected sources</span><b>{fmt(TOTAL)}</b></p><i />
        </div>
        {steps.map((s, k) => (
          <div key={s.rule.id} className={`ls-flow-step${s.on ? "" : " is-off"}`}>
            <div className="ls-flow-cut">
              <svg viewBox="0 0 40 40" preserveAspectRatio="none" aria-hidden focusable="false"><path d="M0 0V40" /><path className="ls-flow-arm" d="M0 20H40" /></svg>
              <p>{s.on ? <><span>Excluded</span><b>{fmt(s.cut)}</b><small>{s.rule.out}</small></> : <><span>Not applied</span><small>{s.rule.name}</small></>}</p>
            </div>
            <div className={`ls-flow-node${k === 2 ? " is-final" : ""}`} style={{ "--v": s.after / TOTAL } as CSSProperties}>
              <p><span>{k === 2 ? "Analysis cohort" : s.on ? s.rule.kept : "All carried forward"}</span><b>{fmt(s.after)}</b></p><i />
            </div>
          </div>
        ))}
        <p className="ls-flow-foot">Bars are drawn to scale against all {fmt(TOTAL)} records.</p>
      </div>
    </div>
  );
}

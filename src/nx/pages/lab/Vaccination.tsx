"use client";

import { useMemo } from "react";
import { applied, attention, pct, recency, totals, type AreaRow } from "@/research/analysis";
import { findings } from "@/research/findings";
import { Intervals, Key } from "./charts";
import { Block, DataTable, Figures, Findings, More, Page, Unknown, Views } from "./ui";
import { nice, num, useLab } from "./data";

const verdict = (r: AreaRow) => (!r.coverage ? "No valid denominator" : r.survey!.unstable ? "Survey too small to say" : r.coverage.verdict === "reached" ? "Reached" : r.coverage.verdict === "not-reached" ? "Not reached" : "Too close to call");

export function Vaccination() {
  const l = useLab(), t = useMemo(() => totals(l.rows), [l.rows]), rec = useMemo(() => recency(l.d, l.filter), [l.d, l.filter]), x = useMemo(() => applied(l.d, l.filter), [l.d, l.filter]);
  const rounds = l.d.rounds.map((r) => { const v = x.vaccinations.filter((q) => q.round === r.id); return { ...r, doses: v.length, areas: new Set(v.map((q) => q.area)).size, linked: v.filter((q) => q.animal).length }; });
  const due = useMemo(() => attention(l.rows, l.d).filter((a) => /Not reached|not surveyed|Below/.test(a.rule)), [l.rows, l.d]), top = Math.max(1, ...rec.bands.map((b) => b.n));
  const found = useMemo(() => findings("vaccination", { d: l.d, rows: l.all, filter: { areas: null, from: l.from, to: l.to } }), [l.d, l.all, l.from, l.to]);
  return (
    <Page kinds filters title="Vaccination" lead="What share of dogs each round reached. It is known only where a survey followed.">
      <Views label="Vaccination" items={[
        { id: "summary", label: "Summary", node: <>
          <Figures items={[
        { label: "Vaccinations recorded", kind: "record", value: num(t.vaccinations), sub: "Doses, not dogs" },
        t.coverage ? { label: "Vaccination coverage", kind: "estimate", method: "vaccination-coverage", value: pct(t.coverage.share), range: `${pct(t.coverage.lower)} to ${pct(t.coverage.upper)}`, sub: `In ${t.usable} area${t.usable === 1 ? "" : "s"} with a usable survey` } : { label: "Vaccination coverage", kind: "estimate", method: "vaccination-coverage", value: "No valid denominator", sub: "No usable survey followed Round 2 here." },
        t.usable ? { label: `Dogs short of ${pct(l.d.target)}`, kind: "estimate", value: num(t.toTarget), sub: "Still to vaccinate in those areas" } : { label: `Dogs short of ${pct(l.d.target)}`, kind: "estimate", value: "Not known" },
        { label: `Areas shown to reach ${pct(l.d.target)}`, kind: "estimate", value: t.reached, sub: `${t.notReached} below, ${t.uncertain} too close to call, ${t.areas - t.reached - t.notReached - t.uncertain} not known` },
      ]} />
          <Findings items={found} note={l.area ? "Findings compare areas, so they always read all of them." : undefined} />
        </> },
        { id: "areas", label: "By area", node: <Block title="Coverage in each area" kind="estimate" method="vaccination-coverage" note={`The bar is the 95% range. An area has reached ${pct(l.d.target)}, or missed it, only when its whole bar is on one side of the line.`}>
        <Intervals label="Coverage by area" max={1} line={l.d.target} format={(v) => pct(v)} picked={l.area} onPick={(id) => l.setArea(l.area === id ? null : id)} lineLabel="Point at an area to read it, or choose it to filter."
          legend={<><Key className="is-dot">Coverage and 95% interval</Key><Key className="is-dot is-weak">Survey too small to use</Key><Key className="is-target">{pct(l.d.target)} target</Key></>}
          rows={l.all.map((r) => ({ id: r.code, label: r.code, mid: r.coverage?.share ?? null, low: r.coverage?.lower ?? 0, high: r.coverage?.upper ?? 0, weak: r.survey?.unstable, none: r.roundMarked ? `No valid denominator: ${r.roundMarked} vaccinated, no survey` : "Not visited in Round 2, no survey", read: r.coverage ? `${r.code}: ${pct(r.coverage.share)}, ${pct(r.coverage.lower)} to ${pct(r.coverage.upper)}. ${verdict(r)}.` : `${r.code}: no valid denominator. ${r.roundMarked} vaccinated in Round 2.` }))}
          table={{ head: ["Area", "Coverage", "Low", "High", "Verdict"], rows: l.all.map((r) => [r.code, ...(r.coverage ? [pct(r.coverage.share), pct(r.coverage.lower), pct(r.coverage.upper)] : [<Unknown key="u" />, "", ""]), verdict(r)]) }} />
      </Block> },
        { id: "next", label: "Where to go", node: <Block title="Where to go next" kind={["record", "estimate"]} method="attention" methodLabel="Rules" note="Areas missed by the round, vaccinated without a survey, or shown to be below the target.">
        {due.length ? <DataTable caption="Underserved areas" rows={due} id={(a) => a.area} onPick={(a) => l.setArea(l.area === a.area ? null : a.area)} picked={l.area} columns={[
          { key: "a", label: "Area", cell: (a) => a.area }, { key: "r", label: "Why", cell: (a) => a.rule }, { key: "d", label: "Detail", cell: (a) => <span className="lb-wide">{a.reason}</span> },
          { key: "n", label: "Dogs to reach the target", num: true, kind: "estimate", cell: (a) => { const c = l.rows.find((r) => r.code === a.area)?.coverage; return c?.toTarget != null ? num(c.toTarget) : <Unknown />; } },
        ]} /> : <p className="lb-note">None in this selection.</p>}
      </Block> },
        { id: "rounds", label: "Rounds", node: <>
          <Block title="Rounds" kind="record"><DataTable caption="Vaccination rounds" rows={rounds} id={(r) => r.id} columns={[
        { key: "l", label: "Round", cell: (r) => r.label }, { key: "d", label: "Dates", cell: (r) => `${nice(r.from)} to ${nice(r.to)}` }, { key: "n", label: "Doses", num: true, cell: (r) => num(r.doses) },
        { key: "a", label: "Areas visited", num: true, cell: (r) => `${r.areas} of ${l.rows.length}` }, { key: "k", label: "Linked to an animal", num: true, cell: (r) => (r.doses ? pct(r.linked / r.doses) : <Unknown>No doses</Unknown>) },
      ]} /></Block>
          <More title="How recent the doses are" kind="record"><p className="lb-note">{`Only ${num(rec.linked)} of ${num(rec.linked + rec.unlinked)} doses are linked to a registered animal. For the other ${num(rec.unlinked)}, how recent the last dose was and whether it was a repeat are not known.`}</p><ul className="lb-meters">{rec.bands.map((b) => <li key={b.label}><span>{b.label}</span><b className="num">{num(b.n)}</b><i aria-hidden><i className={b.label === "No linked dose" ? "is-hatch" : undefined} style={{ width: pct(b.n / top, 1) }} /></i>{b.label === "No linked dose" ? <small>Registered animals with no dose linked to them. Some will have been vaccinated without being recognised.</small> : null}</li>)}</ul>
        <p className="lb-note">{num(rec.repeat)} of the {num(rec.identified)} animals with a linked dose have more than one.</p></More>
        </> },
      ]} />
    </Page>
  );
}

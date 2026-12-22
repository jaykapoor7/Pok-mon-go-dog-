"use client";

import { useMemo, useState } from "react";
import { againstTruth, animalClusters, areaRows, duplicatePairs, pct, totals, type AreaRow, type Pair } from "@/research/analysis";
import { findings } from "@/research/findings";
import { areaAt } from "@/research/ingest";
import type { Animal } from "@/research/types";
import { GridPlan, Intervals, Key } from "./charts";
import { Block, DataTable, External, Figures, Findings, Page, Unknown, type Column } from "./ui";
import { nice, num, useLab, type Decision } from "./data";

const SURVEY: Column<AreaRow>[] = [
  { key: "code", label: "Area", cell: (r) => r.code, sort: (r) => r.code },
  { key: "date", label: "Survey", cell: (r) => (r.survey ? nice(r.survey.date) : <Unknown>None after Round 2</Unknown>), sort: (r) => r.survey?.date ?? null },
  { key: "seen", label: "Seen", num: true, cell: (r) => r.survey?.seen ?? "", sort: (r) => r.survey?.seen ?? null },
  { key: "marked", label: "Marked", num: true, cell: (r) => r.survey?.marked ?? "", sort: (r) => r.survey?.marked ?? null },
  { key: "km", label: "Route km per km²", num: true, cell: (r) => (r.survey ? (r.survey.km / r.km2).toFixed(1) : ""), sort: (r) => (r.survey ? r.survey.km / r.km2 : null) },
  { key: "hours", label: "Hours", num: true, cell: (r) => r.survey?.hours ?? "", sort: (r) => r.survey?.hours ?? null },
  { key: "use", label: "Usable", cell: (r) => (!r.survey ? "No survey" : r.survey.unstable ? "Too small" : "Yes"), sort: (r) => (!r.survey ? 0 : r.survey.unstable ? 1 : 2) },
];

export function Population() {
  const l = useLab(), t = useMemo(() => totals(l.rows), [l.rows]), truth = useMemo(() => againstTruth(l.d), [l.d]);
  const whole = useMemo(() => totals(areaRows(l.d)), [l.d]), real = truth.rows.filter((r) => !r.unstable).reduce((s, r) => s + r.dogs, 0), clusters = useMemo(() => animalClusters(l.d, l.filter), [l.d, l.filter]);
  const found = useMemo(() => findings("population", { d: l.d, rows: l.all, filter: { areas: null, from: l.from, to: l.to } }), [l.d, l.all, l.from, l.to]);
  const inside = real >= whole.estLower && real <= whole.estUpper, km2 = l.rows.filter((r) => r.population && !r.survey!.unstable).reduce((s, r) => s + r.km2, 0);
  return (
    <Page kinds filters title="Population" lead="How many dogs are recorded, how many there probably are, and how far to trust that. Estimates always use Round 2 and the survey that followed it, whatever dates are chosen.">
      <Figures items={[
        { label: "On the register", kind: "record", value: num(t.registered), sub: "Animals recorded one by one. Not a count of dogs." },
        t.usable ? { label: "Estimated dogs", kind: "estimate", value: num(t.estimate), range: `${num(t.estLower)} to ${num(t.estUpper)}`, sub: `In ${t.usable} area${t.usable === 1 ? "" : "s"} with a usable survey.` } : { label: "Estimated dogs", kind: "estimate", value: "Not known", sub: "No usable sighting survey here." },
        t.usable ? { label: "Dogs per km²", kind: "estimate", value: num(t.estimate / km2), sub: `Over the ${km2} km² of those areas.` } : { label: "Dogs per km²", kind: "estimate", value: "Not known" },
        t.usable ? { label: "Register against estimate", kind: "estimate", value: pct(t.registeredInUsable / t.estimate), sub: `${num(t.registeredInUsable)} registered in the same area${t.usable === 1 ? "" : "s"}. Includes possible duplicates and dogs that have since gone.` } : { label: "Register against estimate", kind: "estimate", value: "Not known" },
      ]} />

      <Findings items={found} note={l.area ? "Findings compare areas, so they always read all of them." : undefined} />

      <Block title="Dogs in each area" kind={["estimate", "truth"]} method="population-mark-resight" note="Marked dogs seen again after Round 2 (Chapman estimate, 95% interval). Open diamonds are the true numbers, known only because the data is simulated.">
        <Intervals label="Estimated dogs by area" format={num} picked={l.area} onPick={(id) => l.setArea(l.area === id ? null : id)} lineLabel="Point at an area to read it, or choose it to filter."
          legend={<><Key className="is-dot">Estimate and 95% interval</Key><Key className="is-dot is-weak">Survey too small to use</Key><Key className="is-diamond">True number</Key></>}
          rows={l.all.map((r) => ({ id: r.code, label: r.code, mid: r.population?.estimate ?? null, low: r.population?.lower ?? 0, high: r.population?.upper ?? 0, weak: r.survey?.unstable, truth: r.population ? l.d.truth.dogs[r.code] : null, none: "No survey, so no estimate", read: r.population ? `${r.code}: ${num(r.population.estimate)} dogs, ${num(r.population.lower)} to ${num(r.population.upper)}${r.survey!.unstable ? ", survey too small to use" : ""}. True number ${num(l.d.truth.dogs[r.code])}.` : `${r.code}: no survey, so no estimate. ${r.registered} on the register.` }))}
          table={{ head: ["Area", "Estimate", "Low", "High", "Per km²", "True number"], rows: l.all.map((r) => [r.code, ...(r.population ? [num(r.population.estimate), num(r.population.lower), num(r.population.upper), num(r.density!.estimate), num(l.d.truth.dogs[r.code])] : [<Unknown key="u">No survey</Unknown>, "", "", "", ""])]) }} />
      </Block>

      <Block title="How far to trust these" kind={["estimate", "truth"]} method="population-mark-resight" methodLabel="Assumptions">
        <ul className="lb-points">
          <li><b>One survey pass cannot test the main assumption.</b> The estimate needs marked and unmarked dogs to be equally easy to see. If friendly dogs are both vaccinated and noticed more, every area comes out low together.</li>
          <li><b>The programme interval covers sampling error only.</b> It does not include that shared error. Here the true number in the usable areas is {num(real)}, {inside ? "inside" : "outside"} the interval of {num(whole.estLower)} to {num(whole.estUpper)}.</li>
          <li><b>Checked against the simulation:</b> {truth.popIn} of {truth.rows.length} area intervals contain the true number. Usable areas come out {pct(Math.abs(truth.popBias), 1)} {truth.popBias < 0 ? "low" : "high"} on average.</li>
          <li><b>None of this has been compared with a field count.</b></li>
        </ul>
      </Block>

      <Block title="Survey coverage" kind="record" note={(() => { const none = l.rows.filter((r) => !r.survey), thin = l.rows.filter((r) => r.survey?.unstable); return `${none.length ? `No survey: ${none.map((r) => r.code).join(", ")}.` : "Every area here was surveyed."} ${thin.length ? `Too small to use: ${thin.map((r) => r.code).join(", ")}.` : ""}`; })()}>
        <DataTable caption="Sighting surveys after Round 2" columns={SURVEY} rows={l.rows} id={(r) => r.code} start={{ key: "use", down: false }} />
      </Block>

      <Block title="Where registered animals group" kind={["record", "estimate"]} method="dbscan" note="Groups of 9 or more animals recorded within 160 m of each other. They follow where teams work as much as where dogs live.">
        <GridPlan label="Registered animals and the groups found among them" cols={l.d.grid.cols} rows={l.d.grid.rows}
          cells={l.d.areas.flatMap((a) => a.cells.map(([col, row]) => ({ col, row, className: !l.area || l.area === a.code ? "" : "is-off", title: a.code })))}
          points={clusters.animals.map((a, i) => ({ x: a.x, y: a.y, className: clusters.out.labels[i] >= 0 ? "lb-dot" : "lb-dot is-quiet" }))} marks={clusters.out.clusters.map((c, i) => ({ x: c.cx, y: c.cy, label: `Group ${i + 1}` }))}
          table={{ head: ["Group", "Animals", "Area at its centre"], rows: clusters.out.clusters.map((c, i) => [`Group ${i + 1}`, c.size, areaAt(l.d, c.cx, c.cy) ?? "Outside"]) }} />
      </Block>

      <Identity />
      <Published />
    </Page>
  );
}

const TRAITS: [string, (a: Animal) => string | null][] = [
  ["Sex", (a) => (a.sex === "unknown" ? null : a.sex)], ["Size", (a) => a.size], ["Coat", (a) => a.colours.join(" and ")],
  ["Ear notch", (a) => (a.notch === null ? null : a.notch ? "yes" : "no")], ["Collar", (a) => (a.collar === null ? null : a.collar ? "yes" : "no")],
  ["First recorded", (a) => nice(a.first)], ["Last recorded", (a) => nice(a.last)], ["Area", (a) => a.area],
];
const SAID: Record<Decision, string> = { same: "Same dog", different: "Different dogs", unsure: "Not sure" };
const keyOf = (p: Pair) => `${p.a.id}:${p.b.id}`;

function Identity() {
  const l = useLab(), pairs = useMemo(() => duplicatePairs(l.d, l.filter), [l.d, l.filter]), check = useMemo(() => againstTruth(l.d), [l.d]);
  const real = useMemo(() => new Set(l.d.truth.duplicates.map((p) => [...p].sort().join(":"))), [l.d]);
  const [at, setAt] = useState(0), i = Math.min(at, pairs.length - 1), p = pairs[i], said = p ? l.decisions[keyOf(p)] : undefined, done = pairs.filter((q) => l.decisions[keyOf(q)]).length;
  return (
    <Block id="identity" title="Possible duplicates" kind={["record", "estimate", "truth"]} method="reidentification-traits" note={`Register entries that may be one dog, scored by hand-set weights on recorded traits and distance. This is a rule, not a trained model, and nothing is merged. Across the whole register it suggests ${check.pairs} pairs, of which ${check.pairsRight} are truly the same dog; it misses ${check.pairsReal - check.pairsRight}.`}>
      {p ? <div className="lb-pair">
        <div className="lb-pair-h"><b>Pair {i + 1} of {pairs.length}</b><span>Score {p.score.toFixed(2)}, {num(p.distance)} m apart</span><span className="lb-pair-n"><button type="button" className="nx-btn is-quiet" disabled={i <= 0} onClick={() => setAt(i - 1)}>Previous</button><button type="button" className="nx-btn is-quiet" disabled={i >= pairs.length - 1} onClick={() => setAt(i + 1)}>Next</button></span></div>
        <div className="lb-scroll" tabIndex={0} role="region" aria-label="The two entries side by side"><table className="lb-table"><thead><tr><th scope="col">Trait</th><th scope="col">{p.a.id}</th><th scope="col">{p.b.id}</th></tr></thead>
          <tbody>{TRAITS.map(([t, of]) => { const x = of(p.a), y = of(p.b), dates = /recorded/.test(t); return <tr key={t} className={!dates && x && y && x !== y ? "is-diff" : undefined}><th scope="row">{t}</th>{[x, y].map((v, j) => <td key={j}>{v ?? <Unknown>Not recorded</Unknown>}{j && !dates && x && y && x !== y ? <small className="lb-range">Differs</small> : null}</td>)}</tr>; })}</tbody></table></div>
        <div className="lb-decide" role="group" aria-label="Your decision">{(Object.keys(SAID) as Decision[]).map((d) => <button key={d} type="button" className="nx-btn is-quiet" aria-pressed={said === d} onClick={() => l.decide(keyOf(p), said === d ? null : d)}>{SAID[d]}</button>)}</div>
        <p className="lb-note" role="status">{said ? `You said: ${SAID[said].toLowerCase()}. In the simulation ${real.has([p.a.id, p.b.id].sort().join(":")) ? "these are one dog, registered twice" : "these are two different dogs"}.` : "Decide first; the true answer is then shown."} {done ? `${done} decided. Decisions stay in this tab and are not saved.` : ""}</p>
      </div> : <p className="lb-note">No pair here scores high enough to suggest.</p>}
    </Block>
  );
}

function Published() {
  const { published: p } = useLab(), source = (id: string) => p.sources.find((s) => s.id === id)!;
  return (
    <Block id="published" title="Published surveys, for comparison" kind="real" note="Real figures as their authors or city published them. They are shown beside the demonstration, never combined with it, and their methods differ.">
      <DataTable caption="Published dog population surveys in India" rows={p.rows} id={(r) => r.place} columns={[
        { key: "place", label: "Place", cell: (r) => r.place, sort: (r) => r.place },
        { key: "year", label: "Year", cell: (r) => r.year, sort: (r) => r.year },
        { key: "est", label: "Estimate", num: true, cell: (r) => <>{num(r.estimate!)}<small className="lb-range">{r.low !== null ? `${num(r.low)} to ${num(r.high!)}` : "No interval published"}</small></>, sort: (r) => r.estimate },
        { key: "ster", label: "Sterilised", num: true, cell: (r) => (r.sterilised === null ? <Unknown>Not given</Unknown> : pct(r.sterilised, 1)), sort: (r) => r.sterilised },
        { key: "how", label: "Method", cell: (r) => <span className="lb-wide">{r.method}. {r.note}</span> },
        { key: "src", label: "Source", cell: (r) => <External href={source(r.source).url}>{source(r.source).by}</External> },
      ]} />
      <h3 className="lb-h3">Panchkula survey routes, 2016</h3>
      <p className="lb-note">Dogs told apart from photographs, and how often they were sighted. Counts per route, not estimates. <External href={p.sources[0].url}>{p.sources[0].by}</External></p>
      <DataTable caption="Panchkula photographic survey routes" rows={p.routes} id={(r) => r.route} columns={[
        { key: "route", label: "Route", cell: (r) => r.route, sort: (r) => r.route },
        { key: "u", label: "Different dogs", num: true, cell: (r) => num(r.unique), sort: (r) => r.unique },
        { key: "s", label: "Sightings", num: true, cell: (r) => num(r.sightings), sort: (r) => r.sightings },
        { key: "m", label: "Sightings per dog", num: true, cell: (r) => (r.sightings / r.unique).toFixed(1), sort: (r) => r.sightings / r.unique },
        { key: "d", label: "Dates", cell: (r) => `${nice(r.from)} to ${nice(r.to)}`, sort: (r) => r.from },
      ]} />
      <h3 className="lb-h3">Coimbatore programme totals</h3>
      <p className="lb-note">Totals a partner organisation already shows in public. They count work done, not dogs in the city, and no animal-level record behind them is in this workspace.</p>
      <DataTable caption="Public programme totals from Coimbatore" rows={p.coimbatore} id={(r) => r.name} columns={[
        { key: "n", label: "Programme", cell: (r) => r.name }, { key: "a", label: "Total", num: true, cell: (r) => num(r.animals) }, { key: "w", label: "What it counts", cell: (r) => <span className="lb-wide">{r.what}</span> }, { key: "d", label: "Dates", cell: (r) => `${nice(r.from)} to ${nice(r.to)}` },
      ]} />
    </Block>
  );
}

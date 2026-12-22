"use client";

import { useMemo, useState } from "react";
import { areaRows, pct, planFor, sensitivity, type PlanInput, type Strategy } from "@/research/analysis";
import { planFindings } from "@/research/findings";
import { DEFAULT_PLAN } from "@/research/plan";
import { Block, Choice, DataTable, Findings, Page, Views } from "./ui";
import { num, useLab } from "./data";

type Field = "teams" | "days" | "perTeamDay" | "target";
const FIELDS: { key: Field; label: string; min: number; max: number }[] = [
  { key: "teams", label: "Teams", min: 1, max: 50 }, { key: "days", label: "Days", min: 1, max: 60 }, { key: "perTeamDay", label: "Dogs a team vaccinates a day", min: 1, max: 200 }, { key: "target", label: "Target coverage, %", min: 10, max: 95 },
];
const shown = (p: PlanInput): Record<Field, string> => ({ teams: String(p.teams), days: String(p.days), perTeamDay: String(p.perTeamDay), target: String(Math.round(p.target * 100)) });

export function Scenarios() {
  const { d } = useLab(), rows = useMemo(() => areaRows(d), [d]);
  const [text, setText] = useState(shown(DEFAULT_PLAN)), [population, setPopulation] = useState<PlanInput["population"]>(DEFAULT_PLAN.population), [pick, setPick] = useState<Strategy["id"]>("complete");
  const wrong = FIELDS.filter((f) => { const v = Number(text[f.key]); return !text[f.key].trim() || !Number.isInteger(v) || v < f.min || v > f.max; });
  const input = useMemo<PlanInput | null>(() => (wrong.length ? null : { teams: +text.teams, days: +text.days, perTeamDay: +text.perTeamDay, target: +text.target / 100, population }), [wrong.length, text, population]);
  const plan = useMemo(() => (input ? planFor(rows, input) : null), [rows, input]);
  const days = useMemo(() => (input ? [...new Set([.5, 1, 1.5, 2, 3].map((k) => Math.max(1, Math.round(input.days * k))))] : []), [input]), grid = useMemo(() => (input ? sensitivity(rows, input, days) : []), [rows, input, days]);
  const chosen = plan && !("error" in plan) ? plan.strategies.find((s) => s.id === pick)! : null;
  return (
    <Page kinds title="Scenarios" lead="How far your teams could get. It cannot say how many cases a plan would prevent, because no transmission model exists here.">
      <Block title="Your assumptions" method="intervention-planning" action={<button type="button" className="lb-clear" onClick={() => { setText(shown(DEFAULT_PLAN)); setPopulation(DEFAULT_PLAN.population); }}>Start again</button>}>
        <div className="lb-form">
          {FIELDS.map((f) => { const bad = wrong.includes(f); return <label key={f.key}><span>{f.label}</span><input type="number" inputMode="numeric" min={f.min} max={f.max} value={text[f.key]} aria-invalid={bad || undefined} onChange={(e) => setText({ ...text, [f.key]: e.target.value })} />{bad ? <small role="alert">A whole number from {f.min} to {f.max}</small> : null}</label>; })}
          <div className="lb-form-c"><span>Dogs in each area</span><Choice label="Dogs in each area" value={population} onChange={setPopulation} options={[["lower", "Lower bound"], ["estimate", "Estimate"], ["upper", "Upper bound"]]} /></div>
        </div>
      </Block>
      {!plan ? <p className="lb-note" role="status">Correct the numbers above to see a plan.</p> : "error" in plan ? <p className="lb-note" role="status">{plan.error}</p> : <>
        <Block title="Three ways to spend the days" kind="estimate" note={`${input!.teams * input!.days} team-days across the ${plan.usable.length} areas with a usable survey.`}>
          <div className="lb-strats" role="group" aria-label="Strategy">{plan.strategies.map((s) => <button key={s.id} type="button" aria-pressed={pick === s.id} onClick={() => setPick(s.id)}><strong>{s.name}</strong><b className="num">{s.reaching} of {plan.usable.length}</b><span>areas reach {pct(input!.target)}</span><small>{num(s.dogs)} dogs vaccinated. {s.rule}</small></button>)}</div>
        </Block>
        <Views label="The plan" items={[
          { id: "summary", label: "What it shows", node: <Findings items={planFindings(rows, input!)} /> },
          { id: "areas", label: "By area", node: <Block title={`Area by area: ${chosen!.name.toLowerCase()}`} kind="estimate" note="A draft to discuss. Nothing here is sent to anyone.">
          <DataTable caption="Team-days by area" rows={chosen!.rows} id={(r) => r.area} cap={8} start={{ key: "t", down: true }} columns={[
            { key: "a", label: "Area", cell: (r) => r.area, sort: (r) => r.area }, { key: "t", label: "Team-days", num: true, cell: (r) => r.teamDays, sort: (r) => r.teamDays }, { key: "b", label: "Coverage now", num: true, cell: (r) => pct(r.before), sort: (r) => r.before },
            { key: "e", label: "Coverage after", num: true, cell: (r) => pct(r.after), sort: (r) => r.after }, { key: "r", label: `Reaches ${pct(input!.target)}`, cell: (r) => (r.reaches ? "Yes" : "No"), sort: (r) => Number(r.reaches) },
          ]} />
        </Block> },
          { id: "changes", label: "If things change", node: <Block title="Does it survive the uncertainty?" kind="estimate" note="Areas reaching the target under the first plan, if the days or the number of dogs turn out different.">
          <div className="lb-scroll" tabIndex={0} role="region" aria-label="Sensitivity of the plan"><table className="lb-table"><thead><tr><th scope="col">Dogs in each area</th>{days.map((n) => <th key={n} scope="col" className="is-num">{n} day{n === 1 ? "" : "s"}</th>)}</tr></thead>
            <tbody>{grid.map((g) => <tr key={g.population}><th scope="row">{g.population === "estimate" ? "Estimate" : g.population === "lower" ? "Lower bound" : "Upper bound"}</th>{g.cells.map((c) => <td key={c.days} className={`is-num num${g.population === population && c.days === input!.days ? " is-now" : ""}`}>{c.reaching} of {c.of}</td>)}</tr>)}</tbody></table></div>
        </Block> },
          { id: "left-out", label: "Left out", node: <Block title="Left out of the plan" kind="record" note="Left out is not the same as not needing a visit. A survey here would let them be planned for.">
          <DataTable caption="Areas left out" rows={plan.excluded} id={(r) => r.code} cap={9} columns={[{ key: "a", label: "Area", cell: (r) => r.code }, { key: "w", label: "Why", cell: (r) => (r.survey ? `Survey too small: ${r.survey.seen} dogs seen, ${r.survey.marked} marked` : r.roundMarked ? "Vaccinated in Round 2, never surveyed" : "Not visited in Round 2, never surveyed") }]} />
        </Block> },
        ]} />
      </>}
    </Page>
  );
}

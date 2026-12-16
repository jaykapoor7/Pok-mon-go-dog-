"use client";

/* The panel that opens over the landscape in chapters 5 to 7. One
   illustrative scenario (scripts/atlas/scenario.mjs) read three ways: how
   it unfolds, what each intervention would change, and an agent working
   through the same data. Everything shown is computed here from the
   simulated runs; nothing is a deployed result. */

import { useEffect, useMemo, useState } from "react";
import { STRATEGY_NAMES, guidedPlan, riskAt, rampColor, type Scenario, type Strategy } from "../scenario";

export type ConsoleState = {
  step: "see" | "act" | "ask" | null;
  day: number;
  strat: Strategy;
  agent: number;
  selected: number | null;
  dayLocked: boolean;
  stratLocked: boolean;
};

type Props = { scenario: Scenario; state: ConsoleState; setState: (f: (s: ConsoleState) => ConsoleState) => void; km: [number, number] };

const fmt = (n: number) => Math.round(n).toLocaleString("en-IN");
const STRATS: Strategy[] = ["none", "ring", "guided"];
const STRAT_COLOR: Record<Strategy, string> = { none: "#d16830", ring: "#c9b27a", guided: "#7fc4cc" };

export function Console({ scenario: s, state, setState, km }: Props) {
  const [playing, setPlaying] = useState(false);
  const step = state.step;

  // Play through the days at about ten a second.
  useEffect(() => {
    if (!playing || step !== "see") return;
    const id = window.setInterval(() => setState((c) => (c.day >= 99 ? (setPlaying(false), c) : { ...c, day: c.day + 1, dayLocked: true })), 100);
    return () => window.clearInterval(id);
  }, [playing, step, setState]);
  useEffect(() => { if (step !== "see") setPlaying(false); }, [step]);

  return (
    <aside className={`at-console${step ? " is-open" : ""}`} aria-label="Illustrative outbreak scenario">
      <header className="at-con-head">
        <span className="at-con-title">Lumpy skin disease, Nilgiris and plains</span>
        <span className="at-con-tag">Illustrative scenario. Simulated data.</span>
      </header>
      {/* Closed, it still holds the time control, so the keyboard can reach it
          from the loop above; focusing it scrolls the story here. */}
      {(step === "see" || !step) && <See s={s} state={state} setState={setState} playing={playing} setPlaying={setPlaying} />}
      {step === "act" && <Act s={s} state={state} setState={setState} km={km} />}
      {step === "ask" && <Ask s={s} state={state} km={km} />}
    </aside>
  );
}

/* ── How it unfolds ─────────────────────────────────────────────────── */

function See({ s, state, setState, playing, setPlaying }: { s: Scenario; state: ConsoleState; setState: Props["setState"]; playing: boolean; setPlaying(b: boolean): void }) {
  const t = s.strategies.none.totals[state.day] ?? [0, 0, 0];
  const reports = s.strategies.none.reports.filter(([, d]) => d <= state.day).length;
  return (
    <div className="at-con-body">
      <div className="at-con-figures">
        <div><b>{fmt(t[1])}</b><span>cattle infected, median</span><small>{fmt(t[0])} to {fmt(t[2])} in 90% of runs</small></div>
        <div><b>{reports}</b><span>cases reported</span><small>About 4 in 10 infections reach a dispensary</small></div>
      </div>
      <Chart s={s} strats={["none"]} day={state.day} />
      <div className="at-con-scrub">
        <button type="button" className="at-con-play" onClick={() => { if (state.day >= 99) setState((c) => ({ ...c, day: 0 })); setPlaying(!playing); }} aria-label={playing ? "Pause" : "Play"}>
          {playing ? <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 2h2v8H3zM7 2h2v8H7z" /></svg> : <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5v9l7.5-4.5z" /></svg>}
        </button>
        <label className="at-con-range">
          <span>Day {state.day}</span>
          <input type="range" min={0} max={99} value={state.day} onChange={(e) => { setPlaying(false); setState((c) => ({ ...c, day: +e.target.value, dayLocked: true })); }} aria-label="Day of the outbreak" />
        </label>
      </div>
      <Legend />
      <Inspector s={s} state={state} />
      <details className="at-con-more">
        <summary>Model and assumptions</summary>
        <ul>{s.assumptions.map((a) => <li key={a}>{a}</li>)}</ul>
      </details>
    </div>
  );
}

function Legend() {
  const stops = [0.05, 0.3, 0.55, 0.8, 1].map((t) => `rgb(${rampColor(t).join(",")})`);
  return (
    <div className="at-con-legend" aria-label="Map legend">
      <span className="at-con-ramp" style={{ background: `linear-gradient(90deg, ${stops.join(",")})` }} />
      <span className="at-con-ramp-l"><span>Infected in few runs</span><span>in all runs</span></span>
      <span className="at-con-hatch"><i aria-hidden="true" /> Runs disagree</span>
    </div>
  );
}

function Inspector({ s, state }: { s: Scenario; state: ConsoleState }) {
  if (state.selected == null) return <p className="at-con-hint">Select an area on the map to inspect it.</p>;
  const c = s.cells[state.selected];
  const p = riskAt(s, "none", state.selected, state.day);
  const first = s.strategies.none.reports.find(([k]) => k === state.selected);
  return (
    <dl className="at-con-inspect">
      <div><dt>Area</dt><dd>{c.near ? `${c.near}, ` : ""}5 km² H3 cell</dd></div>
      <div><dt>Cattle</dt><dd>{fmt(c.cattle)}</dd></div>
      <div><dt>Mean temperature</dt><dd>{c.t.toFixed(1)} °C, modelled</dd></div>
      <div><dt>Vector suitability</dt><dd>{Math.round(c.suit * 100)}%</dd></div>
      <div><dt>Infected by day {state.day}</dt><dd>{Math.round(p * 100)}% of runs</dd></div>
      <div><dt>First report</dt><dd>{first ? `Day ${first[1]}` : "None in the reference run"}</dd></div>
    </dl>
  );
}

/* ── What each intervention would change ────────────────────────────── */

function Act({ s, state, setState, km }: { s: Scenario; state: ConsoleState; setState: Props["setState"]; km: [number, number] }) {
  const plan = useMemo(() => guidedPlan(s, 24, 24, km).slice(0, 5), [s, km]);
  return (
    <div className="at-con-body">
      <div className="at-con-seg" role="group" aria-label="Intervention">
        {STRATS.map((k) => (
          <button key={k} type="button" aria-pressed={state.strat === k} onClick={() => setState((c) => ({ ...c, strat: k, stratLocked: true }))}>
            <i style={{ background: STRAT_COLOR[k] }} aria-hidden="true" />{STRATEGY_NAMES[k]}
          </button>
        ))}
      </div>
      <Chart s={s} strats={STRATS} day={99} focus={state.strat} />
      <table className="at-con-table">
        <thead><tr><th scope="col">By day 99</th><th scope="col">Infected</th><th scope="col">Doses</th></tr></thead>
        <tbody>
          {STRATS.map((k) => {
            const z = s.strategies[k], f = z.totals[z.totals.length - 1];
            return (
              <tr key={k} className={state.strat === k ? "is-on" : undefined}>
                <th scope="row">{STRATEGY_NAMES[k]}</th>
                <td><b>{fmt(f[1])}</b> <small>{fmt(f[0])}–{fmt(f[2])}</small></td>
                <td>{z.vaccinated ? fmt(z.vaccinated) : "None"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="at-con-plan">
        <div className="at-con-sub"><span>Field plan from day 24</span><span className="at-con-tag is-quiet">Workflow concept</span></div>
        <ol>
          {plan.map((i, n) => (
            <li key={i}>
              <span>{s.cells[i].near ?? "Area"}</span>
              <span>{fmt(s.cells[i].cattle)} cattle</span>
              <span className={`at-con-state is-${["done", "done", "doing", "todo", "todo"][n]}`}>{["Verified", "Verified", "In progress", "Assigned", "Assigned"][n]}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ── An agent working through the same data ─────────────────────────── */

function Ask({ s, state, km }: { s: Scenario; state: ConsoleState; km: [number, number] }) {
  const facts = useMemo(() => {
    const day = 30;
    const known = s.strategies.none.reports.filter(([, d]) => d <= day);
    const kc = new Set(known.map(([c]) => c));
    const near = s.cells.filter((c) => [...kc].some((k) => Math.hypot((c.c[0] - s.cells[k].c[0]) * km[0], (c.c[1] - s.cells[k].c[1]) * km[1]) <= 12));
    const cattleNear = near.reduce((a, c) => a + c.cattle, 0);
    const gaps = near.filter((c, i) => c.cattle > 0 && c.suit > 0.5 && !kc.has(s.cells.indexOf(c)) && i >= 0).length;
    const plan = guidedPlan(s, day, 24, km);
    const planCattle = plan.reduce((a, i) => a + s.cells[i].cattle, 0);
    const g = s.strategies.guided.totals.at(-1)!, r = s.strategies.ring.totals.at(-1)!, n = s.strategies.none.totals.at(-1)!;
    return { day, reports: known.length, cells: kc.size, near: near.length, cattleNear, gaps, plan: plan.length, planCattle, g, r, n, runs: s.runs };
  }, [s, km]);
  const steps: [string, string][] = [
    ["Retrieved records", `${facts.reports} reported cases in ${facts.cells} areas up to day ${facts.day}, from dispensaries and the laboratory.`],
    ["Read the context", `${facts.near} areas within 12 km of a case hold ${fmt(facts.cattleNear)} cattle. Temperature and water from the landscape layers.`],
    ["Found a gap", `${facts.gaps} warm, watered areas with herds have no report at all. Absence of reports is not absence of disease.`],
    ["Ran the model", `${facts.runs} simulations per option. Model-guided vaccination: median ${fmt(facts.g[1])} infected, against ${fmt(facts.r[1])} for a 5 km ring and ${fmt(facts.n[1])} with no action.`],
    ["Prepared a plan", `Vaccinate ${facts.plan} areas, about ${fmt(facts.planCattle)} cattle, at 1,500 doses a day. Surveillance visits to the unreported areas.`],
    ["Asked for approval", "Sent to the district animal husbandry officer. Nothing is scheduled until it is approved."],
  ];
  return (
    <div className="at-con-body">
      <p className="at-con-q">Which populations should receive priority surveillance, given recent health observations and environmental conditions?</p>
      <ol className="at-con-agent">
        {steps.map(([t, d], i) => (
          <li key={t} className={i < state.agent ? "is-done" : i === state.agent ? "is-now" : undefined} aria-current={i === state.agent ? "step" : undefined}>
            <b>{t}</b><span>{d}</span>
          </li>
        ))}
      </ol>
      {state.agent >= 6 && (
        <div className="at-con-approve">
          <span>Awaiting approval</span>
          <span className="at-con-tag is-quiet">Demonstration on the simulated scenario</span>
        </div>
      )}
    </div>
  );
}

/* ── Infected over time: median line and 90% band ───────────────────── */

function Chart({ s, strats, day, focus }: { s: Scenario; strats: Strategy[]; day: number; focus?: Strategy }) {
  const W = 320, H = 112, P = { l: 30, r: 6, t: 8, b: 18 };
  const max = Math.max(...strats.map((k) => Math.max(...s.strategies[k].totals.map((x) => x[2]))));
  const top = Math.ceil(max / 2000) * 2000;
  const x = (d: number) => P.l + (d / 99) * (W - P.l - P.r);
  const y = (v: number) => H - P.b - (v / top) * (H - P.t - P.b);
  const line = (k: Strategy, j: number) => s.strategies[k].totals.map((t, d) => `${d ? "L" : "M"}${x(d).toFixed(1)},${y(t[j]).toFixed(1)}`).join("");
  const area = (k: Strategy) => {
    const T = s.strategies[k].totals;
    return T.map((t, d) => `${d ? "L" : "M"}${x(d).toFixed(1)},${y(t[2]).toFixed(1)}`).join("") + T.map((_, i) => { const d = T.length - 1 - i; return `L${x(d).toFixed(1)},${y(T[d][0]).toFixed(1)}`; }).join("") + "Z";
  };
  const ticks = [0, top / 2, top];
  return (
    <svg className="at-con-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Cattle infected over 100 days, median and 90% range, for ${strats.map((k) => STRATEGY_NAMES[k]).join(", ")}`}>
      {ticks.map((v) => (
        <g key={v}>
          <line x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} className="grid" />
          <text x={P.l - 5} y={y(v) + 3} textAnchor="end">{v >= 1000 ? `${v / 1000}k` : v}</text>
        </g>
      ))}
      {[0, 50, 99].map((d) => <text key={d} x={x(d)} y={H - 4} textAnchor={d ? (d > 60 ? "end" : "middle") : "start"}>{d ? `Day ${d === 99 ? 100 : d}` : "Day 0"}</text>)}
      {strats.map((k) => (
        <g key={k} opacity={focus && focus !== k ? 0.35 : 1}>
          <path d={area(k)} fill={STRAT_COLOR[k]} opacity={0.22} />
          <path d={line(k, 1)} fill="none" stroke={STRAT_COLOR[k]} strokeWidth={1.6} />
        </g>
      ))}
      {day < 99 && <line x1={x(day)} x2={x(day)} y1={P.t} y2={H - P.b} className="now" />}
    </svg>
  );
}

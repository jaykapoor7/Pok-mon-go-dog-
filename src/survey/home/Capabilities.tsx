"use client";

/* ════════════════════════════════════════════════════════════════════
   Chapter 3, explore the capabilities: the workspace, in five tabs.

   Each tab is a live state of the same code the workspace runs: the
   sample datasets as they are generated, the identity check counted on
   their rows, the explorer's map of the canine sample, the coverage
   model run on it, and Kaju's rules answering a question about it. The
   painted city carries the same wards. Tabs play on their own while on
   screen, can be paused, and never play with reduced motion.
   ════════════════════════════════════════════════════════════════════ */

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, Check, Pause, Play, Sparkles } from "lucide-react";
import { DATASETS, int } from "../explorer/data";
import { Go } from "../fx/parts";
import { PfScene, useOnScreen } from "../platform/pf-scene";
import { PfCard, PfRows } from "../platform/pf-shared";
import { MiniCoverage, MiniMap, VerdictKey } from "../workspace/minis";
import { ask } from "../workspace/kaju";
import { bind, defaultEntity, entityStats } from "../workspace/schema";
import { Animals, CANINE, CANINE_E, COVERAGE, COVERAGE_NAME, WORLD, WardCells, WardPlan, WardVerdicts } from "../workspace/scene";
import { PLAN_DEFAULT, title } from "../workspace/state";
import { top } from "../platform/pf-marks";
import "../workspace/workspace.css";
import "./capabilities.css";

const MS = 6500;
const Q = "Where should 3 teams go next?";
const pct = (v: number) => `${Math.round(v * 100)}%`;
const SAMPLE = <em className="pf-demo">Sample data</em>;

function useStates() {
  const sets = DATASETS.map((d) => { const e = defaultEntity(d); const b = bind(d, e); return { d, e, s: entityStats(b.rows, e.id) }; });
  const vax = CANINE.measures.find((m) => m.id === "vax") ?? CANINE.measures[0];
  const k = ask(Q, { ds: CANINE, e: CANINE_E, plan: PLAN_DEFAULT });
  return { sets, vax, k };
}

export function Capabilities() {
  const root = useRef<HTMLElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const visible = useOnScreen(root, false, "0px 0px -20% 0px");
  const [on, setOn] = useState(0);
  const [run, setRun] = useState(false);
  const [still, setStill] = useState(true);
  const [lap, setLap] = useState(0);
  useEffect(() => { const s = window.matchMedia("(prefers-reduced-motion: reduce)").matches; setStill(s); setRun(!s); }, []);
  const playing = run && visible && !still;
  const go = useCallback((n: number) => { setOn(n); setLap((x) => x + 1); }, []);
  const { sets, vax, k } = useStates();
  const can = sets[0], cold = sets.find((x) => x.d.id === "coldchain");

  const tabs = [
    { name: "Datasets", line: "Open a sample, or read your own CSV in the browser. Nothing is uploaded.", card: (
      <PfCard title="Start a project" sub="Three samples, or your own file" tag={SAMPLE}>
        <PfRows rows={sets.map(({ d }) => [title(d), `${int(d.rows.length)} rows · ${d.fields.length} columns`])} />
      </PfCard>
    ) },
    { name: "Entities", line: "Say what one row describes. Ids are counted and duplicates found, as Sangam does.", card: (
      <PfCard title={`${can.e.name}, by ${CANINE.fields.find((f) => f.key === can.e.id)?.label ?? "id"}`} sub={title(can.d)} tag={SAMPLE}>
        <PfRows rows={[
          [`${can.e.name}s`, int(can.s.entities)],
          ["Rows without an id", int(can.s.missing), "ok"],
          ["Duplicate ids", int(can.s.dupIds), "ok"],
          ...(cold ? [[`Cold chain: repeated ${cold.e.name.toLowerCase()} ids`, `${int(cold.s.dupIds)} of ${int(cold.s.entities)}`, "warn"] as [string, string, "warn"]] : []),
        ]} />
      </PfCard>
    ) },
    { name: "Maps", line: "Every record by place and time, on the explorer's own map.", card: (
      <PfCard title="Vaccinated share by ward" sub={`${title(CANINE)}, all months`} tag={SAMPLE} className="cap-card-map">
        <MiniMap ds={CANINE} rows={CANINE.rows} m={vax} />
      </PfCard>
    ) },
    { name: "Models", line: "Run a versioned model on the rows and read its assumptions.", card: COVERAGE?.ok ? (
      <PfCard title={COVERAGE_NAME} sub={`${COVERAGE.output.reached} of ${COVERAGE.output.rows.length} wards at ${pct(COVERAGE.output.target)}. Overall ${pct(COVERAGE.output.pooled.coverage)}`} tag={SAMPLE}>
        <MiniCoverage out={COVERAGE.output} rows={6} />
        <VerdictKey out={COVERAGE.output} />
      </PfCard>
    ) : <PfCard title="Vaccination coverage" />},
    { name: "Kaju", line: "Ask in plain words. Every step names its data or model.", card: (
      <PfCard title={<span className="cap-q"><Sparkles size={14} aria-hidden />{Q}</span>} demo={false} className="cap-card-kaju">
        <ol className="cap-steps">{k.steps.map((s, i) => <li key={i} style={{ ["--i" as string]: i }}><i aria-hidden><Check size={11} /></i><span>{s.text}</span><em>{s.src}</em></li>)}</ol>
        <p className="cap-answer">{k.answer}</p>
      </PfCard>
    ) },
  ];

  useEffect(() => {
    const r = row.current, b = r?.querySelectorAll<HTMLElement>("button.pf-tab")[on];
    if (!r || !b || r.scrollWidth <= r.clientWidth + 2) return;
    r.scrollTo({ left: Math.max(0, b.offsetLeft - 20), behavior: still ? "auto" : "smooth" });
  }, [on, still]);

  const city = top(WORLD, "city");
  return (
    <section ref={root} className="pf-sec pf-story cap" id="capabilities" aria-labelledby="cap-h" data-sy-sheet="" data-sy-name="Capabilities">
      <div className="sy-wrap pf-split">
        <div className="pf-copy">
          <h2 id="cap-h" className="pf-h2">From raw rows to answers.</h2>
          <p className="pf-lede">Open data, say what it describes, map it, run a model and ask. All in your browser.</p>
          <Go href="/capabilities/data-exploration">Open the workspace</Go>
        </div>
        <div className="pf-tabs">
          <div className="pf-tab-cap" aria-hidden>{tabs.map((t, n) => <p key={t.name} className={on === n ? "is-on" : undefined}>{t.line}</p>)}</div>
          <div className="pf-tabs-bar">
            <div className="pf-tabs-row" ref={row} role="group" aria-label="Workspace capabilities. Choose one to see it.">
              {tabs.map((t, n) => (
                <button key={t.name} type="button" className={`pf-tab${on === n ? " is-on" : ""}`} aria-pressed={on === n} onClick={() => go(n)}>
                  <b>{t.name}</b><span className="sy-vh">. {t.line}</span>
                  <i className="pf-tab-bar" aria-hidden>{on === n ? <u key={lap} className={playing ? "is-run" : still ? "is-full" : "is-hold"} style={{ animationDuration: `${MS}ms` }} onAnimationEnd={() => go((on + 1) % tabs.length)} /> : null}</i>
                </button>
              ))}
            </div>
            {still ? null : <button type="button" className="pf-pause" onClick={() => setRun(!run)} aria-label={run ? "Pause the tour of the workspace" : "Play the tour of the workspace"}>{run ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}</button>}
          </div>
        </div>
        <div className="pf-art">
          <PfScene art="world" step={on} ratio={[1.2, 1.0]} cardAt="br" sizes="(max-width: 960px) 200vw, 1400px"
            label="The painted world: a city, farms and a hospital. The canine sample's twenty wards are laid over the city, shaded by vaccinated share, then marked by the coverage model's verdicts and the draft plan's team-days. Sample data."
            cams={[[1500, 900, 2300], [2000, 860, 1100], [1990, 800, 1000], [1990, 800, 1000], [1960, 820, 1100]]}
            camsPhone={[[1600, 900, 1900], [2000, 860, 950], [1990, 800, 860], [1990, 800, 860], [1960, 820, 940]]}
            layers={[<g key="0" />, <Animals key="1" />, <WardCells key="2" />, <WardVerdicts key="3" />, <WardPlan key="4" />]}
            pins={[
              { at: [city[0] - 120, city[1] - 60], text: "Canine register", l: 0 },
              { at: top(WORLD, "farm-dairy", 30), text: "Herd visits", l: 0 },
              { at: top(WORLD, "hospital", 40), text: "Cold chain log", l: 0 },
            ]}
            card={<div className="pf-cards">{tabs.map((t, n) => <div key={t.name} className={`pf-cards-i${on === n ? " is-on" : ""}`} inert={on !== n}>{t.card}</div>)}</div>}
            over={<div className="cap-bar" aria-hidden><Sparkles size={14} /><span>{Q}</span><i><ArrowUp size={13} /></i></div>} />
        </div>
      </div>
    </section>
  );
}

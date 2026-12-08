"use client";

/* ════════════════════════════════════════════════════════════════════
   Sheet 05: Drishti, spatial and scientific intelligence.

   The site's own grammar at the scale of a city: round areas, hatched
   where nobody has surveyed. As the page moves, programmes put areas on
   the record, one after another, each spreading from where it began.
   Once an area is on record it can be shaded by a question, and the four
   questions here are ones no single register can answer.

   It is a diagram, not a map, and it says so. Every figure in the card
   is counted from the diagram on screen: nothing is typed in. The field
   is generated from whole-number hashes, so the server and the browser
   draw the same one. With reduced motion the finished field is shown.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { useProgress } from "./useProgress";
import "./intel.css";

const COLS = 36, ROWS = 17, DX = 44, DY = 23.4, RX = 19.2, RY = 11.9;
const W = COLS * DX + 22, H = (ROWS - 1) * DY + 2 * RY + 8;
const STEPS = 14;

const hash = (i: number, j: number, s: number) => { let h = Math.imul(i + 11, 374761393) ^ Math.imul(j + 7, 668265263) ^ Math.imul(s + 3, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const smooth = (x: number, y: number, s: number) => {
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash(x0, y0, s), b = hash(x0 + 1, y0, s), c = hash(x0, y0 + 1, s), d = hash(x0 + 1, y0 + 1, s);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
};

/* programmes, in the order they begin: where, and when */
const SEEDS = [{ x: 0.5, y: 0.5, t: 0 }, { x: 0.3, y: 0.3, t: 0.2 }, { x: 0.71, y: 0.72, t: 0.32 }, { x: 0.14, y: 0.74, t: 0.46 }, { x: 0.88, y: 0.26, t: 0.5 }, { x: 0.6, y: 0.12, t: 0.6 }];

type Cell = { k: string; x: number; y: number; t: number; d: number; vacc: number; bites: number; paid: number; need: number };
const CELLS: Cell[] = [];
for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
  const x = 22 + i * DX + (j & 1 ? DX / 2 : 0), y = RY + 4 + j * DY, nx = x / (DX * 4.4), ny = y / (DY * 4.4);
  let t = 9;
  for (const s of SEEDS) t = Math.min(t, s.t + Math.hypot((x - s.x * W) / W, (y - s.y * H) / W / 0.62) * 2.5);
  t += (smooth(nx * 2.3 + 4, ny * 2.3 + 9, 5) - 0.5) * 0.2;
  if (smooth(nx * 1.6 + 9, ny * 1.6 + 3, 7) > 0.73) t = 9;                 // areas no programme reaches: they stay hatched
  const vacc = smooth(nx * 1.25 + 1, ny * 1.25 + 5, 11), bites = smooth(nx * 2.1 + 7, ny * 2.1 + 2, 23), p = smooth(nx * 1.05 + 3, ny * 1.05 + 8, 31);
  CELLS.push({ k: `${i},${j}`, x, y, t, d: Math.round(hash(i, j, 41) * 420), vacc, bites, paid: Math.round(p * p * 22), need: (1 - vacc) * 0.6 + bites * 0.4 });
}
const reach = (step: number) => 0.12 + 0.9 * Math.min(1, Math.max(0, (step / (STEPS - 1) - 0.4) / 0.6));
/* shade by quarters of the field itself, so every question has all four shades in it */
const cut = (f: (c: Cell) => number, at: number[]) => { const v = CELLS.map(f).sort((a, b) => a - b); return at.map((q) => v[Math.min(v.length - 1, Math.floor(q * v.length))]); };
const band = (v: number, c: number[]) => (v < c[0] ? 0 : v < c[1] ? 1 : v < c[2] ? 2 : 3);
const VACC = cut((c) => c.vacc, [0.25, 0.5, 0.75, 0.04]), BITES = cut((c) => c.bites, [0.4, 0.7, 0.9, 0.95]), PAID = cut((c) => c.paid, [0.25, 0.55, 0.82]), NEED = cut((c) => c.need, [0.3, 0.6, 0.85]);

type Q = { ask: string; title: string; key: string[]; level: (c: Cell) => number; flag?: (c: Cell) => boolean };
const QS: Q[] = [
  { ask: "Where has vaccination not reached?", title: "Vaccination coverage", key: ["Lowest quarter", "", "", "Highest quarter"], level: (c) => band(c.vacc, VACC), flag: (c) => c.vacc < VACC[3] },
  { ask: "Where do bites cluster?", title: "Bite reports", key: ["Fewest reports", "", "", "Most"], level: (c) => band(c.bites, BITES), flag: (c) => c.bites >= BITES[3] },
  { ask: "What did the programme pay for?", title: "Paid work", key: ["Fewest procedures", "", "", "Most"], level: (c) => band(c.paid, PAID) },
  { ask: "Where should the next team go?", title: "Next visits", key: ["Lower", "", "", "Higher priority"], level: (c) => band(c.need, NEED) },
];

export function Intelligence({ page = false }: { page?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const [q, setQ] = useState(0);
  const [step, setStep] = useState(STEPS - 1);
  useEffect(() => { if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setStep(0); }, []);
  useProgress(root, { lead: 0.7, steps: STEPS, onStep: setStep });

  const view = useMemo(() => {
    const r = reach(step), Q = QS[q];
    const on = CELLS.filter((c) => c.t <= r);
    /* the three areas that most need a visit, among those on record */
    const top = q === 3 ? [...on].sort((a, b) => b.need - a.need).slice(0, 3) : [];
    const flagged = q === 3 ? top : Q.flag ? on.filter(Q.flag) : [];
    const paid = on.reduce((s, c) => s + c.paid, 0), paidIn = on.filter((c) => c.paid > 0).length;
    return { r, on: on.length, flagged, top, paid, paidIn };
  }, [q, step]);

  const Q = QS[q], n = view.flagged.length;
  const say = [
    <><b>{n} {n === 1 ? "area" : "areas"}</b> on record have the fewest vaccinations for the animals recorded there. Each is ringed.</>,
    <><b>{n} {n === 1 ? "area" : "areas"}</b> on record carry the most bite reports from hospital registers this quarter. Each is ringed.</>,
    <><b>{view.paid.toLocaleString("en-IN")} procedures</b> accepted for payment across {view.paidIn} areas. Each figure opens the claims and the evidence under it.</>,
    <><b>Three areas</b> rank highest on low vaccination and recent bite reports. The ranking shows its reasons, and a coordinator assigns the visit.</>,
  ][q];

  return (
    <section ref={root} className="sy-sec sy-iq sy-night" data-sy-sheet={page ? "2" : "5"} data-sy-name={page ? "Demonstration" : "Drishti"} data-pf="drishti" aria-labelledby="sy-iq-h">
      <div className="sy-wrap">
        <div className="sy-sh"><span className="sy-m">{page ? <><b>02</b> Demonstration</> : <><b>05</b> Drishti <i>Spatial and scientific intelligence</i></>}</span><span className="sy-m">A diagram, not a map</span></div>
        <div className="sy-duo">
          <h2 id="sy-iq-h" className="sy-h2">Questions no single register can answer.</h2>
          <p className="sy-p is-lg">Drishti means vision. On its maps, hatching means nobody has surveyed an area. Each programme replaces hatching with records, and with enough of a city on record, the map begins to answer.</p>
        </div>
        <div className="sy-iq-qs" role="group" aria-label="Ask the record a question">
          {QS.map((x, i) => <button key={x.ask} type="button" aria-pressed={q === i} onClick={() => setQ(i)}><b>{i + 1}</b><span>{x.ask}</span></button>)}
        </div>
      </div>

      <div className="sy-iq-stage">
        <div className="sy-iq-field" aria-hidden>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" focusable="false">
            <defs>
              <pattern id="sy-hatch-n" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="5" stroke="rgba(241,238,228,0.42)" strokeWidth="1" /></pattern>
            </defs>
            <g>{CELLS.map((c) => <ellipse key={c.k} className="sy-iq-h" cx={c.x} cy={c.y} rx={RX} ry={RY} style={{ fill: "url(#sy-hatch-n)" }} />)}</g>
            <g>{CELLS.map((c) => <ellipse key={c.k} className={`sy-iq-c is-v${Q.level(c)}${c.t <= view.r ? " is-on" : ""}`} cx={c.x} cy={c.y} rx={RX} ry={RY} style={{ "--d": `${c.d}ms` } as CSSProperties} />)}</g>
            <g>{view.flagged.map((c) => <ellipse key={c.k} className="sy-iq-f" cx={c.x} cy={c.y} rx={RX + 1.5} ry={RY + 1.5} />)}</g>
            <g>{view.top.map((c, i) => <text key={c.k} className="sy-iq-n" x={c.x} y={c.y + 4.6}>{i + 1}</text>)}</g>
          </svg>
        </div>
        <div className="sy-wrap sy-iq-over">
          <article className="sy-card sy-onpaper sy-iq-card" aria-live="polite">
            <header><b>{Q.title}</b><span className="sy-st is-demo">Illustrative</span></header>
            <p className="sy-iq-say">{say}</p>
            <p className="sy-iq-count"><b>{view.on}</b> of {CELLS.length} areas on record. The other {CELLS.length - view.on} carry no figure.</p>
          </article>
        </div>
      </div>

      <div className="sy-wrap">
        <ul className="sy-iq-key" aria-label={`How the areas are shaded: ${Q.title}`}>
          {Q.key.map((t, i) => <li key={i}><i className={`is-v${i}`} />{t}</li>)}
          {n ? <li><i className="is-flag" />{q === 3 ? "Ranked first to third" : "Ringed"}</li> : null}
          <li><i className="is-none" />Not surveyed</li>
        </ul>
        <p className="sy-s sy-iq-note">Shading here is a count of records. Prediction, simulation and optimisation are research: they will ship with their methods, validation and uncertainty, or not at all.</p>
        <p className="sy-data-more">{page ? null : <Link className="sy-link" href="/platforms/drishti">Drishti, in full<ArrowRight size={15} aria-hidden /></Link>}<Link className="sy-link" href="/research">Research and datasets<ArrowRight size={15} aria-hidden /></Link></p>
      </div>
    </section>
  );
}

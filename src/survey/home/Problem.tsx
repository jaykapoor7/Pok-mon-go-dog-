"use client";

/* ════════════════════════════════════════════════════════════════════
   Section 02, the problem: the living world is connected; its data is not.

   One drawing is held while six short steps scroll past, and it changes
   scale with them: rabies virions at a cell membrane, one animal, a
   population of 15.3 million drawn as 1,530 dots, the localities of one
   city, the country with a timeline, and finally the institutions that
   each hold one piece of the record. The dots are the same dots through
   the population, the city and the country, so the reader watches one
   thing change scale rather than a slideshow.

   Every figure is sourced and the source is printed under its step. The
   dot shading in the population step shows WHO's coverage figures, not a
   measured coverage, and says so. The city step uses one partner's
   archived register, located to the locality.

   With reduced motion every change is a cut.
   ════════════════════════════════════════════════════════════════════ */

import { ArrowDown } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import geo from "./problem-geo.json";
import "./problem.css";

type Step = { h: string; p: ReactNode; src?: { label: string; href: string }[] };

const STEPS: Step[] = [
  {
    h: "It begins in animals",
    p: "About 60% of known human infectious diseases are shared with animals, and about 75% of the ones now emerging. Rabies is one of them, and one of the oldest.",
    src: [{ label: "UNEP, Frontiers 2016", href: "https://www.unep.org/resources/frontiers-2016-emerging-issues-environmental-concern" }],
  },
  {
    h: "It reaches people through one bite",
    p: "Rabies kills about 59,000 people a year and is almost always fatal once symptoms appear. Dogs cause up to 99% of human cases.",
    src: [{ label: "WHO rabies fact sheet", href: "https://www.who.int/news-room/fact-sheets/detail/rabies" }],
  },
  {
    h: "It is controlled across a population",
    p: "India's 2019 livestock census counted 15.3 million street dogs. Transmission stops when at least 70% of a community's dogs are vaccinated; campaigns commonly reach 30 to 50%.",
    src: [
      { label: "20th Livestock Census, 2019", href: "https://pib.gov.in/PressReleasePage.aspx?PRID=1813802" },
      { label: "WHO, animal rabies", href: "https://www.who.int/teams/control-of-neglected-tropical-diseases/rabies/animal-rabies" },
    ],
  },
  {
    h: "It is decided locality by locality",
    p: `A city average hides the gaps that keep the virus circulating. One partner's register in Coimbatore places its animals in ${geo.areas.length} localities, and each needs its own count of who has been reached.`,
    src: [{ label: "Partner register, archived 2026", href: "/customers" }],
  },
  {
    h: "It is measured across a country",
    p: "India accounts for about 36% of the world's deaths from dog-mediated rabies, and its national action plan commits to ending them by 2030.",
    src: [{ label: "WHO, India's national action plan, 2021", href: "https://www.who.int/news/item/25-10-2021-adopt-one-health-stop-rabies-india-launches-new-national-action-plan-for-dog-mediated-rabies-elimination-by-2030" }],
  },
  {
    h: "And it is recorded in pieces",
    p: "The bite is logged at a hospital, the vaccination by a field team, the sterilisation by a municipal contractor and the diagnosis by a laboratory. The records rarely share an identifier, so no institution can see which animals, places and interventions explain the outcome.",
  },
];

/* ── 1 · virions at a membrane ─────────────────────────────────────── */
type Virion = { x: number; y: number; a: number; s: number };
const VIRIONS: Virion[] = [
  { x: 300, y: 360, a: -24, s: 1.05 }, { x: 560, y: 300, a: 12, s: 0.95 }, { x: 690, y: 470, a: 58, s: 1 },
  { x: 410, y: 520, a: 160, s: 0.9 }, { x: 250, y: 610, a: 34, s: 0.82 }, { x: 610, y: 640, a: -140, s: 0.88 },
];
const L = 150, R = 38; // a rabies virion is about 180 nm by 75 nm: a bullet, flat at one end
const BULLET = `M0,${-R} L${L - R},${-R} A${R},${R} 0 0 1 ${L - R},${R} L0,${R} Z`;
const SPIKES = (() => {
  const out: string[] = [];
  for (let x = 6; x <= L - R; x += 11) { out.push(`M${x},${-R}l0,-10`, `M${x},${R}l0,10`); }
  for (let t = -80; t <= 80; t += 20) { const r = (t * Math.PI) / 180; const cx = L - R + R * Math.cos(r), cy = R * Math.sin(r); out.push(`M${cx.toFixed(1)},${cy.toFixed(1)}l${(10 * Math.cos(r)).toFixed(1)},${(10 * Math.sin(r)).toFixed(1)}`); }
  return out.join("");
})();
const COIL = (() => { let d = ""; for (let x = 10; x < L - R + 8; x += 9) d += `M${x},${-R + 9} L${x + 5},${R - 9}`; return d; })();
const MEMBRANE = Array.from({ length: 34 }, (_, i) => { const x = 40 + i * 28; return { x, y: 800 - 70 * Math.sin((x - 40) / 290) }; });

/* ── 3 · the population: 1,530 dots, one for every 10,000 street dogs ─ */
const COLS = 51, ROWS = 30, N = COLS * ROWS;
const GX = 880 / COLS, X0 = 60 + GX / 2, Y0 = 500 - (ROWS * GX) / 2 + GX / 2;
type Dot = { grid: [number, number]; city: [number, number]; share: number };
const AREAS = geo.areas as [number, number, number][];
const DOTS: Dot[] = Array.from({ length: N }, (_, k) => {
  const col = Math.floor(k / ROWS), row = k % ROWS;
  const a = AREAS[k % AREAS.length];
  return { grid: [X0 + col * GX, Y0 + row * GX], city: [a[0], a[1]], share: k / N };
});
const THRESH_X = X0 + Math.floor(0.7 * COLS) * GX - GX / 2;
const COIM = geo.coimbatore as [number, number];

/* ── 5 · the timeline: sourced milestones only ─────────────────────── */
const TL = { x0: 120, x1: 880, y: 948, from: 2014, to: 2031 };
const tx = (y: number) => TL.x0 + ((y - TL.from) / (TL.to - TL.from)) * (TL.x1 - TL.x0);
const MILESTONES = [
  { y: 2015, t: "Global goal set", up: true },
  { y: 2019, t: "15.3 million street dogs counted", up: false },
  { y: 2021, t: "India's action plan", up: true },
  { y: 2030, t: "Target year", up: false },
];

/* ── 6 · where each piece of the record lives ──────────────────────── */
const HOLDERS = [
  { t: "Hospital bite register", x: 70, y: 150, kind: "rows" },
  { t: "Field team spreadsheet", x: 560, y: 110, kind: "grid" },
  { t: "Municipal sterilisation log", x: 120, y: 470, kind: "rows" },
  { t: "Laboratory results", x: 600, y: 430, kind: "bars" },
  { t: "Livestock census", x: 330, y: 760, kind: "grid" },
] as const;

function Holder({ t, x, y, kind, i }: { t: string; x: number; y: number; kind: "rows" | "grid" | "bars"; i: number }) {
  return (
    <g className="pb-holder" style={{ "--hx": `${x}px`, "--hy": `${y}px`, "--d": `${i * 90}ms` } as CSSProperties}>
      <rect width={330} height={190} rx={10} className="pb-holder-card" />
      <text x={22} y={42} className="pb-holder-t">{t}</text>
      {kind === "rows" ? [0, 1, 2, 3].map((r) => <g key={r}><rect x={22} y={66 + r * 28} width={60} height={12} rx={3} className="pb-ink-soft" /><rect x={96} y={66 + r * 28} width={150 - r * 22} height={12} rx={3} className="pb-ink-faint" /></g>) : null}
      {kind === "grid" ? [0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => <rect key={`${r}${c}`} x={22 + c * 58} y={64 + r * 28} width={50} height={20} rx={2} className={(r + c) % 3 ? "pb-ink-faint" : "pb-ink-soft"} />)) : null}
      {kind === "bars" ? [40, 70, 26, 88, 54, 36, 62].map((h, c) => <rect key={c} x={24 + c * 40} y={170 - h} width={26} height={h} rx={2} className={c === 3 ? "pb-ink-soft" : "pb-ink-faint"} />) : null}
    </g>
  );
}

export function Problem() {
  const root = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-pb-step]"));
    const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.pbStep)); }, { rootMargin: "-48% 0px -48% 0px" });
    items.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const dot = (d: Dot, k: number): CSSProperties => {
    let x = 500, y = 500, o = 0, r = 1;
    if (step === 2) { [x, y] = d.grid; o = 1; }
    else if (step === 3) { [x, y] = d.city; o = k < AREAS.length ? 1 : 0; r = 1.15; }
    else if (step >= 4) { [x, y] = COIM; o = 0; }
    return { transform: `translate(${x}px, ${y}px) scale(${r})`, opacity: o, "--d": `${(k % 97) * 7}ms` } as CSSProperties;
  };
  const cls = (d: Dot) => (d.share < 0.3 ? "is-vax" : d.share < 0.5 ? "is-maybe" : "");

  return (
    <section className="pb" data-sy-sheet="" data-sy-name="The problem" aria-labelledby="pb-h">
      <div className="sy-wrap pb-head">
        <h2 id="pb-h" className="fx-h2">The living world is connected. Its data isn&apos;t.</h2>
        <p className="fx-p">Disease moves between animals, people and places at every scale. The evidence about it sits with different institutions at each one.</p>
      </div>
      <div className="sy-wrap pb-scene" ref={root}>
        <div className="pb-stick">
          <div className="pb-stage" data-step={step} role="img" aria-label={`Illustration for step ${step + 1} of ${STEPS.length}: ${STEPS[step].h}.`}>
            <svg viewBox="0 0 1000 1000" className="pb-svg" aria-hidden>
              <defs>
                <filter id="pb-wet" x="-10%" y="-10%" width="120%" height="120%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" />
                  <feDisplacementMap in="SourceGraphic" scale="7" />
                </filter>
                <radialGradient id="pb-field" cx="50%" cy="45%" r="60%">
                  <stop offset="0" stopColor="#f6f1e3" /><stop offset="0.7" stopColor="#ece6d4" /><stop offset="1" stopColor="#dcd5bf" />
                </radialGradient>
                <clipPath id="pb-lens"><circle cx="500" cy="500" r="440" /></clipPath>
                <clipPath id="pb-lens2"><circle cx="500" cy="480" r="330" /></clipPath>
              </defs>

              {/* 1 · the microscope field */}
              <g className="pb-micro">
                <circle cx="500" cy="500" r="440" fill="url(#pb-field)" />
                <g clipPath="url(#pb-lens)">
                  <path className="pb-membrane-fill" d={`M0,1000 L0,${MEMBRANE[0].y} ${MEMBRANE.map((m) => `L${m.x},${m.y}`).join(" ")} L1000,${MEMBRANE[MEMBRANE.length - 1].y} L1000,1000 Z`} filter="url(#pb-wet)" />
                  {MEMBRANE.map((m, i) => <g key={i}><circle cx={m.x} cy={m.y} r={9} className="pb-lipid" /><circle cx={m.x} cy={m.y + 26} r={9} className="pb-lipid" /></g>)}
                  {VIRIONS.map((v, i) => (
                    <g key={i} className="pb-virion" style={{ "--d": `${i * 120}ms` } as CSSProperties} transform={`translate(${v.x} ${v.y}) rotate(${v.a}) scale(${v.s})`}>
                      <path d={SPIKES} className="pb-spike" />
                      <path d={BULLET} className="pb-coat" filter="url(#pb-wet)" />
                      <path d={COIL} className="pb-coil" />
                    </g>
                  ))}
                </g>
                <circle cx="500" cy="500" r="440" className="pb-ring" />
                <g transform="translate(140 900)"><path d="M0,0 h83" className="pb-scale" /><text x={0} y={-14} className="pb-cap">100 nm</text></g>
              </g>

              {/* 2 · one animal */}
              <g className="pb-one">
                <image href="/photos/register/355928620.webp" x="170" y="150" width="660" height="660" preserveAspectRatio="xMidYMid slice" clipPath="url(#pb-lens2)" />
                <circle cx="500" cy="480" r="330" className="pb-ring" />
                <text x="500" y="868" className="pb-cap is-mid">Photograph: Alix Sanchis, CC BY 4.0, via iNaturalist</text>
              </g>

              {/* 3 to 5 · the same dots at three scales */}
              <g className="pb-pop">
                <line x1={THRESH_X} x2={THRESH_X} y1={Y0 - 40} y2={Y0 + ROWS * GX} className="pb-thresh" />
                <text x={THRESH_X} y={Y0 - 52} className="pb-cap is-mid is-ink">70% needed</text>
                <text x={X0 + 0.4 * COLS * GX - GX / 2} y={Y0 - 52} className="pb-cap is-mid">30 to 50% common</text>
                <text x={60} y={Y0 + ROWS * GX + 44} className="pb-cap">Each dot is 10,000 street dogs.</text>
                <text x={60} y={Y0 + ROWS * GX + 78} className="pb-cap">Shading shows WHO&apos;s coverage figures, not a measurement.</text>
              </g>
              <g className="pb-city-cap"><text x={500} y={930} className="pb-cap is-mid">Coimbatore: one dot per locality in a partner&apos;s register.</text><text x={500} y={964} className="pb-cap is-mid">Rings mark open rescue requests.</text></g>
              <g className="pb-rings">{AREAS.filter((a) => a[2] > 0).map((a, i) => <circle key={i} cx={a[0]} cy={a[1]} r={8 + 4 * a[2]} className="pb-open" />)}</g>
              <g className="pb-dots">{DOTS.map((d, k) => <circle key={k} r={5.2} className={`pb-dot ${cls(d)}`} style={dot(d, k)} />)}</g>

              {/* 5 · the country, and its timeline */}
              <g className="pb-country">
                <g className="pb-india">{geo.india.map((d, i) => <path key={i} d={d} pathLength={1} className="pb-land" />)}</g>
                {geo.cities.map((c) => <g key={c.name} className="pb-city" transform={`translate(${c.at[0]} ${c.at[1]})`}><circle r={7} /><text x={12} y={6} className="pb-cap is-ink">{c.name}</text></g>)}
                <g className="pb-tl">
                  <line x1={TL.x0} x2={TL.x1} y1={TL.y} y2={TL.y} className="pb-tl-line" />
                  <line x1={tx(2026.9)} x2={tx(2026.9)} y1={TL.y - 14} y2={TL.y + 14} className="pb-tl-now" />
                  <text x={tx(2026.9)} y={TL.y + 40} className="pb-cap is-mid">Today</text>
                  {MILESTONES.map((m, i) => (
                    <g key={m.y} className="pb-ms" style={{ "--d": `${300 + i * 260}ms` } as CSSProperties} transform={`translate(${tx(m.y)} ${TL.y})`}>
                      <circle r={8} />
                      <text y={m.up ? -22 : 36} className="pb-cap is-mid is-ink"><tspan className="pb-yr">{m.y}</tspan> {m.t}</text>
                    </g>
                  ))}
                </g>
              </g>

              {/* 6 · the pieces of the record, apart */}
              <g className="pb-holders">
                {HOLDERS.map((h, i) => <Holder key={h.t} {...h} i={i} />)}
                <path d="M400 245 L560 205 M285 345 L285 470 M615 300 L700 430 M450 565 L600 525 M450 660 L470 760" className="pb-broken" />
              </g>
            </svg>
          </div>
        </div>

        <ol className="pb-steps">
          {STEPS.map((s, k) => (
            <li key={s.h} data-pb-step={k} className={`pb-step${k === step ? " is-on" : ""}`} aria-current={k === step ? "step" : undefined}>
              <h3 className="pb-step-h">{s.h}</h3>
              <p className="pb-step-p">{s.p}</p>
              {s.src ? <p className="pb-src">Source: {s.src.map((x, i) => <span key={x.href}>{i ? "; " : ""}<a href={x.href} target={x.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">{x.label}</a></span>)}</p> : null}
              {k === STEPS.length - 1 ? <a href="#city" className="sy-link pb-next">See how Junewell joins them<ArrowDown size={15} aria-hidden /></a> : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

"use client";

/* ════════════════════════════════════════════════════════════════════
   The hero's painting: one world, asked five questions.

   The world painting holds a city, a research campus, a hospital, a
   government office, a veterinary centre, a river and the farms beyond
   it, and its manifest (art/world.json) says where each of them stands.
   Each scene is a question in the prompt bar and its answer drawn on the
   painting: the camera moves toward the places the answer is about,
   their footprints are outlined, and one small card gives the figures.
   Every figure is demo data and says so. Each scene names its
   application and how far that application has got.

   Scenes turn every 6.5 seconds. They hold while the pointer is over the
   picture or a control has keyboard focus, while the tab is hidden, and
   after someone presses pause. With reduced motion nothing turns by
   itself and the camera cuts instead of moving.
   ════════════════════════════════════════════════════════════════════ */

import { ArrowUp, Pause, Play, Sparkle } from "lucide-react";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import world from "./art/world.json";
import { arc, projector, ring, type Man } from "./geo";
import { Painting } from "./Painting";
import { CLAIMS, FLAGGED, PACKAGE, PASSING } from "./story";
import "./world.css";

type Thing = { id: string; label?: string; at: number[]; base: number[]; map: number[]; poly?: number[][] };
const M = world as unknown as Man & { places: Thing[]; animals: Thing[]; people: Thing[] };
const find = (list: Thing[], id: string) => {
  const t = list.find((x) => x.id === id);
  if (!t) throw new Error(`The world painting holds no "${id}"`);
  return t;
};
const place = (id: string) => find(M.places, id);
const animal = (id: string) => find(M.animals, id);
const P = projector(M);
const pts = (ps: number[][]) => ps.map((p) => `${p[0]},${p[1]}`).join(" ");
/** A ground rectangle, in metres, as it lies on the painting. */
const box = (x0: number, y0: number, x1: number, y1: number) => [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)];
const foot = (id: string) => place(id).poly ?? box(-5, -5, 5, 5);

/** The places a caller may point at, where the painting holds them. */
export const WORLD_NODES: { id: string; label: string; at: number[] }[] = ["city", "hospital", "lab", "office", "vetcentre", "farm-dairy", "farm-fields", "village"].map((id) => {
  const p = place(id);
  return { id, label: p.label ?? id, at: p.at };
});

/* the river's south bank, as the painter draws it, and a band 100 m deep beside it */
const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const sBank = (x: number) => 3.4 * Math.sin(x / 60) + 1.6 * (Math.sin(x / 19 + 1.3) - Math.sin(1.3)) + 9 * smooth(-110, -280, x) * Math.sin((x + 110) / 46) + (22.5 + 2.4 * Math.sin(x / 41 + 0.7) + 5 * smooth(-150, -300, x)) / 2;
const XS = Array.from({ length: 24 }, (_, k) => -130 + k * 10);
const BAND = [...XS.map((x) => P(x, sBank(x) + 2)), ...[...XS].reverse().map((x) => P(x, sBank(x) + 100))];

type Stage = "live" | "emerging" | "staging" | "building";
type Key = "area" | "dot" | "route" | "ok" | "flag";
type Scene = {
  key: string; app: string; stage: Stage; ask: string; tone: "blue" | "amber" | "flame" | "neem";
  /** the painted point the camera looks at (fractions of the painting), where it lands on a wide
      stage (sx, sy) and how close it comes there (z) and on a phone (zp) */
  cam: { fx: number; fy: number; z: number; zp: number; sx: number; sy: number };
  card: { title: string; rows: { key: Key; text: string; n?: string }[]; k: string; v: string };
  draw: ReactNode;
};

/* overlay parts: a footprint, a route that draws itself in, a pin that drops onto its place */
const Area = ({ p, i = 0, soft = false }: { p: number[][]; i?: number; soft?: boolean }) => <polygon className={`sy-wa-area${soft ? " is-soft" : ""}`} points={pts(p)} style={{ "--i": i } as CSSProperties} />;
const Route = ({ a, b, bow = 0.2, i = 0 }: { a: number[]; b: number[]; bow?: number; i?: number }) => <path className="sy-wa-route" d={arc(a, b, bow)} pathLength={1} style={{ "--i": i } as CSSProperties} />;
const Pin = ({ p, i = 0, tone }: { p: number[]; i?: number; tone?: "flame" }) => (
  <g className={`sy-wa-pin${tone ? ` is-${tone}` : ""}`} transform={`translate(${p[0]} ${p[1]})`} style={{ "--i": i } as CSSProperties}>
    <g><circle r={9} /><circle r={3.6} /></g>
  </g>
);
const Spot = ({ p, r, i = 0 }: { p: number[]; r: number; i?: number }) => { const e = ring(M, r); return <ellipse className="sy-wa-area is-spot" cx={p[0]} cy={p[1]} rx={e.rx} ry={e.ry} style={{ "--i": i } as CSSProperties} />; };

/* scene 1: three wards below their vaccination target (city blocks, between street centres), and the dogs seen there without a dose */
const WARDS = [box(0, -192, 46, -104), box(46, -148, 92, -24), box(92, -62, 138, -24)];
const SEEN = [[22, -150], [34, -116], [70, -62], [60, -128], [84, -98], [112, -42], [124, -30]].map(([x, y]) => P(x, y));
/* scene 3: where bites were reported, by area, and the hospital that saw each patient */
const BITES: [number, number, number][] = [[-40, -14, 13], [28, -6, 10], [64, -84, 12], [-6, -130, 10]];
const hospital = place("hospital"), lab = place("lab"), office = place("office"), vet = place("vetcentre"), dairy = place("farm-dairy"), village = place("village");

const SCENES: Scene[] = [
  {
    key: "animal", app: "Animal health", stage: "live", tone: "blue", ask: "Which wards have dogs not yet vaccinated?",
    cam: { fx: 0.788, fy: 0.465, z: 1.1, zp: 1, sx: 0.6, sy: 0.5 },
    card: { title: "Dogs not yet vaccinated", rows: [{ key: "area", text: "Wards below target", n: "3" }, { key: "dot", text: "Dogs seen, no dose", n: String(SEEN.length) }], k: "Vaccinated in these wards", v: "64%" },
    draw: <>{WARDS.map((w, i) => <Area key={i} p={w} i={i} />)}{SEEN.map((p, i) => <Pin key={i} p={p} i={i} tone="flame" />)}</>,
  },
  {
    key: "livestock", app: "Livestock", stage: "emerging", tone: "amber", ask: "Which villages near the river have herds without a recent check?",
    cam: { fx: 0.479, fy: 0.664, z: 0.95, zp: 0.75, sx: 0.6, sy: 0.52 },
    card: { title: "Herds without a recent check", rows: [{ key: "area", text: "Within 100 m of the river" }, { key: "dot", text: "Herds, last check over 90 days", n: "4" }], k: "Animals in those herds", v: "38" },
    draw: <>
      <Area p={BAND} soft />
      <Area p={box(-96, 46, -2, 124)} i={1} />
      {[animal("cow-village").at, animal("goat-1").at, animal("cow-3").at, P(-116, 31, 2)].map((p, i) => <Pin key={i} p={p} i={i} />)}
    </>,
  },
  {
    key: "public", app: "Public health", stage: "staging", tone: "flame", ask: "Where were animal bites reported this week?",
    cam: { fx: 0.632, fy: 0.471, z: 1.2, zp: 1, sx: 0.58, sy: 0.53 },
    card: { title: "Animal bites, this week", rows: [{ key: "area", text: "Areas with reports", n: String(BITES.length) }, { key: "route", text: "Patients seen at the hospital", n: "9" }], k: "First dose within a day", v: "9 of 9" },
    draw: <>
      <Area p={foot("hospital")} />
      {BITES.map(([x, y, r], i) => <Spot key={i} p={P(x, y)} r={r} i={i + 1} />)}
      {BITES.map(([x, y], i) => <Route key={i} a={P(x, y)} b={hospital.base} bow={0.16} i={i} />)}
    </>,
  },
  {
    key: "research", app: "Research", stage: "building", tone: "blue", ask: "Which records match this cohort?",
    cam: { fx: 0.623, fy: 0.434, z: 0.85, zp: 0.75, sx: 0.5, sy: 0.55 },
    card: { title: "Cohort match", rows: [{ key: "route", text: "Hospital records", n: "612" }, { key: "route", text: "Veterinary records", n: "498" }, { key: "route", text: "Herd register", n: "174" }], k: "Records matched", v: "1,284" },
    draw: <>
      <Area p={foot("lab")} />
      {[hospital.at, vet.at, dairy.at].map((p, i) => <Route key={i} a={p} b={[lab.base[0], lab.base[1] - 40]} bow={0.22} i={i} />)}
      {[hospital.at, vet.at, dairy.at].map((p, i) => <Pin key={i} p={p} i={i} />)}
    </>,
  },
  {
    key: "government", app: "Government", stage: "staging", tone: "neem", ask: "Which claims can the ward office accept?",
    cam: { fx: 0.673, fy: 0.482, z: 1.45, zp: 1.4, sx: 0.56, sy: 0.52 },
    card: { title: `${PACKAGE.period} claims`, rows: [{ key: "ok", text: "Pass every check", n: String(PASSING) }, { key: "flag", text: "Returned with a reason", n: String(FLAGGED) }], k: "Ready to accept", v: `${PASSING} of ${CLAIMS.length}` },
    draw: <>
      <Area p={foot("vetcentre")} soft />
      <Area p={foot("office")} i={1} />
      <Route a={[vet.at[0] + 20, vet.at[1]]} b={office.base} bow={0.3} />
      <Pin p={office.at} i={2} />
    </>,
  },
];
/* the opening question is not about dogs: animal health comes round third */
SCENES.splice(2, 0, SCENES.shift() as Scene);

const N = SCENES.length;

/* the quiet hero: the whole world, and the institutions in it joined once by lines that draw themselves in */
const LINKS: [string, string][] = [["farm-dairy", "vetcentre"], ["vetcentre", "lab"], ["lab", "hospital"], ["hospital", "office"], ["office", "city"], ["village", "hospital"], ["farm-fields", "lab"]];
export function WorldQuiet({ eager = false }: { eager?: boolean }) {
  return (
    <div className="sy-wa is-blue is-quiet" aria-hidden>
      <div className="sy-wa-stage">
        <div className="sy-wa-cam" style={{ "--fx": 0.5, "--fy": 0.5, "--z": 1.04, "--zp": 1.45, "--sxd": 0.5, "--syd": 0.5 } as CSSProperties}>
          <Painting name="world" sizes="(max-width: 1020px) 230vw, 100vw" eager={eager} scale={false} />
          <svg viewBox={`0 0 ${M.w} ${M.h}`} focusable="false">
            <g className="sy-wa-g is-blue is-on">
              {LINKS.map(([a, b], k) => <Route key={a + b} a={place(a).base} b={place(b).base} bow={0.25} i={k + 2} />)}
              {[...new Set(LINKS.flat())].map((id, k) => <Pin key={id} p={place(id).at} i={k + 1} />)}
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}

export function WorldArt({ eager = false, className = "" }: { eager?: boolean; className?: string }) {
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [still, setStill] = useState(false);
  const [said, setSaid] = useState("");

  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(q.matches);
    const vis = () => setHidden(document.hidden);
    sync(); vis();
    q.addEventListener("change", sync);
    document.addEventListener("visibilitychange", vis);
    return () => { q.removeEventListener("change", sync); document.removeEventListener("visibilitychange", vis); };
  }, []);

  /* a person chose: show it, and say it to a screen reader (turns on their own stay quiet) */
  const choose = (k: number) => {
    const n = (k + N) % N, s = SCENES[n];
    setI(n);
    setSaid(`${s.app}. ${s.ask} ${s.card.k}: ${s.card.v}. Demo data.`);
  };
  const s = SCENES[i];

  return (
    <div className={`sy-wa is-${s.tone} ${className}`} data-scene={s.key} data-hold={held || hidden ? "" : undefined} role="region" aria-roledescription="carousel" aria-label="Questions asked of one world">
      <div className="sy-wa-stage">
        <div className="sy-wa-cam" style={{ "--fx": s.cam.fx, "--fy": s.cam.fy, "--z": s.cam.z, "--zp": s.cam.zp, "--sxd": s.cam.sx, "--syd": s.cam.sy } as CSSProperties}>
          <Painting name="world" sizes="(max-width: 1020px) 230vw, 100vw" eager={eager} scale={false} />
          <svg viewBox={`0 0 ${M.w} ${M.h}`} aria-hidden focusable="false">
            {SCENES.map((sc, k) => <g key={sc.key} className={`sy-wa-g is-${sc.tone}${k === i ? " is-on" : ""}`}>{sc.draw}</g>)}
          </svg>
        </div>
      </div>

      <div className="sy-wa-cards">
        {SCENES.map((sc, k) => (
          <article key={sc.key} className={`sy-wa-card is-${sc.tone}${k === i ? " is-on" : ""}`} aria-hidden={k !== i}>
            <header><b>{sc.card.title}</b></header>
            <ul>{sc.card.rows.map((r) => <li key={r.text}><i className={`sy-wa-key is-${r.key}`} aria-hidden /><span>{r.text}</span>{r.n ? <b>{r.n}</b> : null}</li>)}</ul>
            <p className="sy-wa-big"><span>{sc.card.k}</span><b>{sc.card.v}</b><span className="sy-st is-demo">Demo data</span></p>
          </article>
        ))}
      </div>

      <div className="sy-wa-ask">
        <Sparkle size={18} aria-hidden className="sy-wa-ask-mark" />
        <p>{SCENES.map((sc, k) => <span key={sc.key} className={k === i ? "is-on" : undefined} aria-hidden={k !== i}>{sc.ask}</span>)}</p>
        <button type="button" onClick={() => choose(i + 1)} aria-label="Next question"><ArrowUp size={16} aria-hidden /></button>
      </div>

      <div className="sy-wa-nav">
        {still ? null : (
          <button type="button" className="sy-wa-play" onClick={() => setHeld((h) => !h)} aria-label={held ? "Play the questions" : "Pause the questions"}>
            {held ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}
          </button>
        )}
        <ol className="sy-wa-dots" aria-label="Questions">
          {SCENES.map((sc, k) => (
            <li key={sc.key}>
              <button type="button" className={k === i ? "is-on" : undefined} aria-current={k === i ? "true" : undefined} aria-label={`${sc.app}: ${sc.ask}`} onClick={() => choose(k)}>
                <i>{k === i && !still ? <b className="sy-wa-run" onAnimationEnd={() => setI((i + 1) % N)} /> : null}</i>
              </button>
            </li>
          ))}
        </ol>
        <p className="sy-wa-app">{s.app}</p>
      </div>
      <p className="sy-wa-sr" aria-live="polite">{said}</p>
    </div>
  );
}

"use client";

/* ════════════════════════════════════════════════════════════════════
   Sheet 03: the platform.

   The platform as four layers of one ward: the ground as it is, the
   record made from it, the picture the records add up to, and the
   decision an office takes. The ward is a painted plate; the three
   layers above it are drawn in the plate's own coordinates and lifted
   straight up, which in this projection is exactly what height looks
   like. So a dot on the record layer hangs on a plumb line over the dog
   it describes, and a shaded area sits over the dogs it counts.

   The page's scroll lifts the layers one at a time (useProgress). The
   four names are buttons: each scrolls to its layer. With reduced motion
   the stack is shown already lifted, with all four descriptions.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import plateJson from "./art/plate.json";
import { arc, lattice, type Area, type Man, type Pt } from "./geo";
import { Painting } from "./Painting";
import { FLAGGED, PASSING } from "./story";
import { useProgress } from "./useProgress";

type Thing = { id: string; at: number[]; base: number[]; map: number[]; kind?: string; tag?: string; poly?: number[][] };
const M = plateJson as unknown as Man & { places: Thing[]; animals: Thing[]; people: Thing[]; roads: { w: number; poly: number[][] }[]; plate: number[][] };
const by = (list: Thing[], id: string) => list.find((x) => x.id === id) as Thing;
const DOGS = M.animals.filter((a) => a.kind === "dog");
const pts = (p: number[][]) => p.map((q) => `${q[0]},${q[1]}`).join(" ");

/* the plate's ground, in metres: the same rectangle the painter was given */
const RECT = { x0: -78, y0: -62, x1: 84, y1: 57 };
const inside = (a: Area) => a.map[0] > RECT.x0 + 9 && a.map[0] < RECT.x1 - 9 && a.map[1] > RECT.y0 + 7 && a.map[1] < RECT.y1 - 7;
const unsurveyed = (a: Area) => a.map[0] > 26 && a.map[1] < -30;
const GRID = lattice(M, DOGS, 12, [-9, -15]);
const AREAS = GRID.cover(inside);

const LIFT = 300;                       // one layer's rise, in the painting's own pixels
const TOP = 3 * LIFT - 190;             // room above the painting for three layers (its own top margin is empty)
const BOX = { w: M.w, h: M.h + TOP };
const PLANE = pts(M.plate);
const corner = (i: number): Pt => [M.plate[i][0], M.plate[i][1]];

const office = by(M.people, "clerk"), centre = by(M.places, "abc"), patient = by(M.people, "patient"), van = by(M.places, "van"), plot = by(M.places, "plot"), subject = by(M.animals, "d-banyan-3");
const HOUSES = ["office", "hospital", "abc"].map((id) => by(M.places, id)).filter((p) => p?.poly);

const LAYERS = [
  { name: "The world", line: "A city as it is. Animals, people, clinics, vans and offices, most of it on no register, or in pieces that never meet.", st: null },
  { name: "Sangam", line: "Data infrastructure. Every animal, place and event as one record: where it came from, who touched it, and what is still unknown.", st: "/platforms/sangam" },
  { name: "Drishti", line: "Geospatial intelligence, analytics and research. Records read by place, by programme and over time. An area nobody has surveyed is drawn as unsurveyed, never as zero.", st: "/platforms/drishti" },
  { name: "Chakra", line: "Procurement, verification and operational intelligence. A claim checked before an office accepts it, a team sent where the record says it is due. Each decision carries a name and opens all the way down to the street.", st: "/platforms/chakra" },
] as const;

export function Stack() {
  const root = useRef<HTMLElement>(null);
  const [live, setLive] = useState(false);
  const [step, setStep] = useState(3);
  useEffect(() => { const on = !window.matchMedia("(prefers-reduced-motion: reduce)").matches; setLive(on); if (on) setStep(0); }, []);
  useProgress(root, { steps: 4, onStep: setStep });

  const go = (i: number) => {
    const el = root.current;
    if (!el || !live) return;
    const top = el.getBoundingClientRect().top + window.scrollY, span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + span * Math.min(0.97, (i + 0.62) / 4), behavior: "smooth" });
  };

  return (
    <section ref={root} className={`sy-stack${live ? " is-live" : ""}`} data-step={step} data-sy-sheet="3" data-sy-name="The platform" aria-labelledby="sy-stack-h">
      <div className="sy-stack-pin">
        <div className="sy-wrap sy-stack-grid">
          <div className="sy-stack-copy">
            <div className="sy-sh"><span className="sy-m"><b>03</b> The platform</span></div>
            <h2 id="sy-stack-h" className="sy-h2">One foundation, from the street to the decision.</h2>
            <p className="sy-p is-lg">Three platforms, each made from the one beneath it, so any figure at the top opens all the way down to the street. Kaju, the fourth, works inside all of them.</p>
            <ol className="sy-stack-list">
              {LAYERS.map((l, i) => (
                <li key={l.name} className={step === i ? "is-on" : undefined}>
                  <button type="button" onClick={() => go(i)} aria-current={step === i ? "step" : undefined} tabIndex={live ? 0 : -1}><b>{i + 1}</b>{l.name}</button>
                  <div><div><p>{l.line}</p>{l.st ? <Link className="sy-link is-sm" href={l.st} tabIndex={live && step !== i ? -1 : 0}>About {l.name}<ArrowRight size={14} aria-hidden /></Link> : null}</div></div>
                </li>
              ))}
            </ol>
          </div>

          <div className="sy-stack-art">
            <div className="sy-stack-box" style={{ aspectRatio: `${BOX.w} / ${BOX.h}` }}>
              <Painting name="plate" sizes="(max-width: 960px) 100vw, 56vw" className="sy-stack-plate" />
              <svg viewBox={`0 ${-TOP} ${BOX.w} ${BOX.h}`} aria-hidden focusable="false">
                <defs>
                  <pattern id="sy-hatch-b" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="11" stroke="#141a35" strokeWidth="2.6" opacity="0.5" /></pattern>
                  <clipPath id="sy-plane-clip"><polygon points={PLANE} /></clipPath>
                </defs>

                {/* 2 · the record */}
                <g className="sy-ly is-1">
                  {[0, 1, 2, 3].map((i) => <line key={i} className="sy-post" x1={corner(i)[0]} y1={corner(i)[1]} x2={corner(i)[0]} y2={corner(i)[1] + LIFT} />)}
                  <polygon className="sy-plane" points={PLANE} />
                  <g clipPath="url(#sy-plane-clip)">{M.roads.map((r, i) => <polygon key={i} className="sy-road" points={pts(r.poly)} />)}</g>
                  {HOUSES.map((h) => <polygon key={h.id} className="sy-house" points={pts(h.poly as number[][])} />)}
                  {M.people.map((p) => <g key={p.id}><line className="sy-plumb" x1={p.base[0]} y1={p.base[1]} x2={p.base[0]} y2={p.base[1] + LIFT} /><rect className="sy-person" x={p.base[0] - 7} y={p.base[1] - 7} width="14" height="14" /></g>)}
                  {DOGS.map((d) => <g key={d.id}><line className="sy-plumb is-dog" x1={d.base[0]} y1={d.base[1]} x2={d.base[0]} y2={d.base[1] + LIFT} /><circle className={`sy-dot${d.tag === "notch" ? " is-done" : ""}`} cx={d.base[0]} cy={d.base[1]} r="11" /></g>)}
                </g>

                {/* 3 · the picture */}
                <g className="sy-ly is-2">
                  {[0, 1, 2, 3].map((i) => <line key={i} className="sy-post" x1={corner(i)[0]} y1={corner(i)[1]} x2={corner(i)[0]} y2={corner(i)[1] + LIFT} />)}
                  <polygon className="sy-plane" points={PLANE} />
                  {AREAS.map((a) => { const hatch = !a.n && unsurveyed(a); return <ellipse key={a.key} className={`sy-cell is-n${Math.min(a.n, 3)}${hatch ? " is-hatch" : ""}`} style={hatch ? { fill: "url(#sy-hatch-b)" } : undefined} cx={a.c[0]} cy={a.c[1]} rx={GRID.rx} ry={GRID.ry} />; })}
                  {AREAS.filter((a) => a.n > 1).map((a) => <text key={a.key} className="sy-cell-n" x={a.c[0]} y={a.c[1] + 12}>{a.n}</text>)}
                </g>

                {/* 4 · the decision */}
                <g className="sy-ly is-3">
                  {[0, 1, 2, 3].map((i) => <line key={i} className="sy-post" x1={corner(i)[0]} y1={corner(i)[1]} x2={corner(i)[0]} y2={corner(i)[1] + LIFT} />)}
                  <polygon className="sy-plane" points={PLANE} />
                  <ellipse className="sy-due" cx={plot.base[0]} cy={plot.base[1] + 20} rx={GRID.rx * 1.2} ry={GRID.ry * 1.2} />
                  <path className="sy-go" d={arc([centre.at[0] + 40, centre.at[1] + 40], office.base, 0.2)} />
                  <path className="sy-go" d={arc(patient.base, [subject.base[0] + 14, subject.base[1]], 0.3)} />
                  <path className="sy-go is-flame" d={arc(van.base, [plot.base[0] + 30, plot.base[1] + 30], 0.22)} />
                  <circle className="sy-end" cx={office.base[0]} cy={office.base[1]} r="11" />
                  <circle className="sy-end" cx={subject.base[0] + 14} cy={subject.base[1]} r="11" />
                  <circle className="sy-end is-flame" cx={plot.base[0] + 30} cy={plot.base[1] + 30} r="11" />
                </g>
              </svg>

              {/* what each layer says, pinned to its own height */}
              <div className="sy-stack-notes" aria-hidden>
                <span className="sy-tag is-n0" style={{ left: `${(by(M.places, "banyan").at[0] / BOX.w) * 100}%`, top: `${((by(M.places, "banyan").at[1] + TOP - 6) / BOX.h) * 100}%` }}>The banyan</span>
                <span className="sy-tag is-n1 is-id" style={{ left: `${(subject.base[0] / BOX.w) * 100}%`, top: `${((subject.base[1] + TOP - 16) / BOX.h) * 100}%` }}>One record per animal</span>
                <span className="sy-tag is-n2" style={{ left: `${(M.plate[1][0] / BOX.w) * 100 - 15}%`, top: `${((M.plate[1][1] + TOP - 120) / BOX.h) * 100}%` }}>Hatched: not surveyed</span>
                <span className="sy-tag is-n3" style={{ left: `${(office.base[0] / BOX.w) * 100}%`, top: `${((office.base[1] + TOP - 16) / BOX.h) * 100}%` }}>Accept {PASSING}, return {FLAGGED}</span>
                <span className="sy-tag is-n3 is-flame" style={{ left: `${((plot.base[0] + 30) / BOX.w) * 100}%`, top: `${((plot.base[1] + TOP + 14) / BOX.h) * 100}%` }}>Round due</span>
                {LAYERS.map((l, i) => <span key={l.name} className={`sy-stack-name is-n${i}`} style={{ left: `${(M.plate[3][0] / BOX.w) * 100}%`, top: `${((M.plate[3][1] + TOP) / BOX.h) * 100}%`, "--k": i } as CSSProperties}><b>{i + 1}</b>{l.name}</span>)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

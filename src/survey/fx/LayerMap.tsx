"use client";

/* Drishti, on the painted ward: the same ground read as layers over time.

   Three layers can be switched on and off, and a month can be chosen or
   left to play. Everything shown is counted from the painting itself:
   each painted dog is given the month it went on record and, where its
   ear is notched, the month it was vaccinated; the areas are the
   product's round areas; the chart is those same counts by month. An
   area nobody has surveyed is hatched and carries no number. */

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Pause, Play } from "lucide-react";
import { arc, at, lattice, ring, type Area } from "../geo";
import { Painting } from "../Painting";
import { dogs, manifest, thing } from "./Scene";
import { useInView } from "./useInView";
import "./layermap.css";

const W = manifest("ward");
const MONTHS = ["Apr", "May", "Jun", "Jul", "Aug", "Sep"];
const DOGS = dogs(W).map((d, i, all) => { const rec = Math.floor((i * 5) / all.length); return { ...d, rec, vac: d.tag === "notch" ? Math.min(5, rec + 1 + (i % 2)) : 9 }; });
const DOT = ring(W, 1.55);
const BITES = [
  { id: "b1", p: thing(W, "patient").base, m: 1, dog: "d-banyan-3" },
  { id: "b2", p: [thing(W, "market").base[0] + 40, thing(W, "market").base[1] + 60], m: 3, dog: "d-market-1" },
  { id: "b3", p: [thing(W, "plot").base[0] - 30, thing(W, "plot").base[1] - 10], m: 4, dog: "" },
];
const BITE_RING = ring(W, 4.2);
const GRID = lattice(W, DOGS, 12, [-9, -15]);
const unsurveyed = (a: Area) => a.map[0] > -12 && a.map[0] < 30 && a.map[1] < -66 && a.map[1] > -110;
const painted = (a: Area) => { const u = a.c[0] / W.w, v = a.c[1] / W.h; const l = Math.max(0, 1 - u / 0.3), t = Math.max(0, 1 - v / 0.14), b = Math.max(0, 1 - (1 - v) / 0.12); return u < 0.99 && 1 - Math.hypot(l, Math.max(t, b)) > 0.8; };
const AREAS = GRID.cover(painted);
const near = (a: Area) => DOGS.filter((d) => Math.hypot(d.map[0] - a.map[0], d.map[1] - a.map[1]) <= 12.1);

const LAYERS = [
  { id: "animals", name: "Animals on record", sw: "is-blue" },
  { id: "coverage", name: "Vaccination coverage", sw: "is-neem" },
  { id: "bites", name: "Bite reports", sw: "is-flame" },
] as const;
type LayerId = (typeof LAYERS)[number]["id"];

export function LayerMap({ sizes = "(max-width: 960px) 160vw, 1320px", compact = false }: { sizes?: string; compact?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, "0px 0px -30% 0px");
  const [on, setOn] = useState<Record<LayerId, boolean>>({ animals: true, coverage: false, bites: false });
  const [t, setT] = useState(5);
  const [play, setPlay] = useState(false);
  const began = useRef(false);

  /* the first time it is seen, it plays itself through once: months, then the other layers */
  useEffect(() => {
    if (!seen || began.current) return;
    began.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setOn({ animals: true, coverage: true, bites: true }); return; }
    setT(0); setPlay(true);
  }, [seen]);
  useEffect(() => {
    if (!play) return;
    const id = window.setTimeout(() => {
      if (t < 5) { setT(t + 1); if (t === 1) setOn((o) => ({ ...o, coverage: true })); if (t === 3) setOn((o) => ({ ...o, bites: true })); }
      else setPlay(false);
    }, 1500);
    return () => window.clearTimeout(id);
  }, [play, t]);

  const stop = () => setPlay(false);
  const recorded = DOGS.filter((d) => d.rec <= t), vaccinated = recorded.filter((d) => d.vac <= t), bites = BITES.filter((b) => b.m <= t);
  const series = useMemo(() => MONTHS.map((_, m) => ({ r: DOGS.filter((d) => d.rec <= m).length, v: DOGS.filter((d) => d.vac <= m).length, b: BITES.filter((x) => x.m <= m).length })), []);
  const pct = recorded.length ? Math.round((vaccinated.length / recorded.length) * 100) : 0;

  return (
    <div ref={root} className={`fx-lm${seen ? " is-in" : ""}${compact ? " is-compact" : ""}`} data-animals={on.animals ? 1 : 0} data-coverage={on.coverage ? 1 : 0} data-bites={on.bites ? 1 : 0}>
      <div className="fx-lm-map">
        <div className="fx-lm-canvas" style={{ aspectRatio: `${W.w} / ${W.h}` }}>
          <Painting name="ward" sizes={sizes} />
          <svg viewBox={`0 0 ${W.w} ${W.h}`} aria-hidden focusable="false">
            <defs><pattern id="fx-lm-hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="9" stroke="#141a35" strokeWidth="2.4" opacity="0.5" /></pattern></defs>
            <g className="fx-lm-l is-coverage">
              {AREAS.map((a, i) => {
                const here = near(a).filter((d) => d.rec <= t), vac = here.filter((d) => d.vac <= t).length;
                const hatch = !GRID.cells.get(a.key)?.n && unsurveyed(a);
                const lv = !here.length ? 0 : vac === 0 ? 1 : vac / here.length < 0.6 ? 2 : 3;
                return <ellipse key={a.key} className={`fx-lm-area is-${lv}${hatch ? " is-hatch" : ""}`} cx={a.c[0]} cy={a.c[1]} rx={GRID.rx} ry={GRID.ry} style={{ "--i": Math.min(i, 40), ...(hatch ? { fill: "url(#fx-lm-hatch)" } : null) } as CSSProperties} />;
              })}
            </g>
            <g className="fx-lm-l is-animals">
              {DOGS.map((d) => (
                <g key={d.id} className={`fx-lm-dog${d.rec <= t ? " is-on" : ""}`}>
                  <ellipse cx={d.base[0]} cy={d.base[1]} rx={DOT.rx} ry={DOT.ry} />
                  {d.vac <= t ? <ellipse className="is-fill" cx={d.base[0]} cy={d.base[1]} rx={DOT.rx * 0.42} ry={DOT.ry * 0.42} /> : null}
                </g>
              ))}
            </g>
            <g className="fx-lm-l is-bites">
              {BITES.map((b) => { const dog = b.dog ? DOGS.find((d) => d.id === b.dog) : null; return (
                <g key={b.id} className={`fx-lm-bite${b.m <= t ? " is-on" : ""}`}>
                  {dog ? <path pathLength={1} d={arc(b.p, dog.base, 0.3)} /> : null}
                  <ellipse cx={b.p[0]} cy={b.p[1]} rx={BITE_RING.rx} ry={BITE_RING.ry} />
                  <ellipse className="is-core" cx={b.p[0]} cy={b.p[1]} rx={BITE_RING.rx * 0.3} ry={BITE_RING.ry * 0.3} />
                </g>
              ); })}
            </g>
          </svg>
          <div className="fx-lm-tags" aria-hidden>
            {BITES.map((b) => <span key={b.id} className={`sy-tag is-flame fx-lm-tag is-bites${b.m <= t ? " is-on" : ""}`} style={at(W, [b.p[0], b.p[1] - 26])}>{b.dog ? "Bite report, animal linked" : "Bite report, animal not found"}</span>)}
          </div>
        </div>
      </div>

      <div className="fx-lm-panel" role="group" aria-label="Map layers">
        <p className="fx-lm-h">Layers</p>
        {LAYERS.map((l) => (
          <button key={l.id} type="button" className="fx-lm-layer" aria-pressed={on[l.id]} onClick={() => { stop(); setOn((o) => ({ ...o, [l.id]: !o[l.id] })); }}>
            <i className={l.sw} aria-hidden />{l.name}<span aria-hidden />
          </button>
        ))}
        <p className="fx-lm-legend"><i className="is-hatch" aria-hidden />Hatched: not surveyed. No number is shown.</p>
      </div>

      <div className="fx-lm-read">
        <div className="fx-lm-top">
          <p><b>{MONTHS[t]} 2026</b><span>Ward 12, demo data</span></p>
          <button type="button" className="fx-lm-play" onClick={() => { if (!play && t === 5) setT(0); setPlay(!play); }} aria-label={play ? "Pause" : "Play the months"}>{play ? <Pause size={13} aria-hidden /> : <Play size={13} aria-hidden />}</button>
        </div>
        <dl>
          <div><dt>On record</dt><dd>{recorded.length}</dd></div>
          <div><dt>Vaccinated</dt><dd>{vaccinated.length}<small>{pct}%</small></dd></div>
          <div><dt>Bite reports</dt><dd>{bites.length}</dd></div>
        </dl>
        <div className="fx-lm-chart" role="group" aria-label="Choose a month">
          {series.map((s, m) => (
            <button key={m} type="button" aria-pressed={t === m} aria-label={`${MONTHS[m]}: ${s.r} on record, ${s.v} vaccinated`} onClick={() => { stop(); setT(m); }}>
              <span className="fx-lm-bar" style={{ height: `${(s.r / DOGS.length) * 100}%` }}><span style={{ height: `${s.r ? (s.v / s.r) * 100 : 0}%` }} /></span>
              <em>{MONTHS[m]}</em>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

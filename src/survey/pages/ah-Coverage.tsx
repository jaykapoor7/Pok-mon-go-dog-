"use client";

/* A programme's reach, ward by ward, month by month.

   Each ward is a column. Its width is the number of animals on record
   there and its filled height is the share of them recorded sterilised
   (or vaccinated), so the filled area is animals. The line across is the
   programme's own target. A ward nobody has surveyed has no height at
   all: it is hatched and says so. The months play once when the chart is
   first seen, and can be stepped by hand. */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Pause, Play } from "lucide-react";
import { useInView } from "../fx/useInView";

const MONTHS = ["Apr", "May", "Jun", "Jul", "Aug", "Sep"];
const TARGET = 70;
type N = number | null;
const WARDS: { ward: string; name: string; n: N[]; s: number[]; v: number[] }[] = [
  { ward: "Ward 12", name: "Market street", n: [60, 105, 150, 180, 200, 212], s: [20, 52, 90, 124, 148, 161], v: [18, 48, 84, 112, 136, 148] },
  { ward: "Ward 14", name: "Tank road", n: [null, null, 48, 90, 120, 134], s: [0, 0, 12, 34, 56, 71], v: [0, 0, 20, 48, 72, 88] },
  { ward: "Ward 17", name: "Hospital quarter", n: [30, 52, 70, 84, 92, 97], s: [14, 32, 50, 66, 75, 80], v: [6, 14, 22, 31, 38, 43] },
  { ward: "Ward 21", name: "Banyan colony", n: [null, null, null, 22, 44, 58], s: [0, 0, 0, 4, 11, 19], v: [0, 0, 0, 6, 14, 22] },
  { ward: "Ward 23", name: "East plots", n: [null, null, null, null, null, null], s: [0, 0, 0, 0, 0, 0], v: [0, 0, 0, 0, 0, 0] },
];
const METRICS = [{ id: "s", label: "Sterilised" }, { id: "v", label: "Vaccinated" }] as const;
type Metric = (typeof METRICS)[number]["id"];

export function AhCoverage() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, "0px 0px -30% 0px");
  const [t, setT] = useState(5);
  const [metric, setMetric] = useState<Metric>("s");
  const [play, setPlay] = useState(false);
  const began = useRef(false);

  useEffect(() => {
    if (!seen || began.current) return;
    began.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setT(0); setPlay(true);
  }, [seen]);
  useEffect(() => {
    if (!play) return;
    const id = window.setTimeout(() => { if (t < 5) setT(t + 1); else setPlay(false); }, 1100);
    return () => window.clearTimeout(id);
  }, [play, t]);

  const rows = WARDS.map((w) => { const n = w.n[t], k = n === null ? 0 : w[metric][t]; return { ...w, now: n, k, pct: n ? Math.round((k / n) * 100) : 0 }; });
  const surveyed = rows.filter((r) => r.now !== null);
  const total = surveyed.reduce((a, r) => a + (r.now ?? 0), 0), done = surveyed.reduce((a, r) => a + r.k, 0);
  const at = surveyed.filter((r) => r.pct >= TARGET).length;
  const word = metric === "s" ? "sterilised" : "vaccinated";

  return (
    <div ref={root} className={`ah-cov${seen ? " is-in" : ""}`}>
      <div className="ah-cov-top">
        <div className="ah-cov-seg" role="group" aria-label="What to measure">
          {METRICS.map((m) => <button key={m.id} type="button" aria-pressed={metric === m.id} onClick={() => setMetric(m.id)}>{m.label}</button>)}
        </div>
        <dl aria-live="polite">
          <div><dt>{MONTHS[t]} 2026, {word}</dt><dd>{done}<small>of {total} on record</small></dd></div>
          <div><dt>At the target</dt><dd>{at}<small>of {surveyed.length} surveyed wards</small></dd></div>
          <div><dt>Not surveyed</dt><dd>{rows.length - surveyed.length}<small>{rows.length - surveyed.length === 1 ? "ward" : "wards"}</small></dd></div>
        </dl>
      </div>

      <div className="ah-cov-plot">
        <div className="ah-cov-y" aria-hidden><span>100%</span><span>50</span><span>0</span></div>
        <ul className="ah-cov-cols" aria-label={`Share of animals on record ${word}, by ward, ${MONTHS[t]} 2026`}>
          {rows.map((r, i) => (
            <li key={r.ward} className={r.now === null ? "is-unknown" : r.pct >= TARGET ? "is-at" : undefined} style={{ flexGrow: r.now ?? 34, ["--v" as string]: r.pct / 100, ["--i" as string]: i } as CSSProperties}>
              <div className="ah-cov-bar">
                {r.now === null ? <em>Not surveyed</em> : <><i /><b>{r.pct}%</b></>}
              </div>
              <p><b>{r.ward}</b><span>{r.name}</span><small>{r.now === null ? "No count" : `${r.k} of ${r.now}`}</small></p>
            </li>
          ))}
          <li className="ah-cov-target" style={{ ["--t" as string]: TARGET / 100 }} aria-hidden><span>Programme target, {TARGET}%</span></li>
        </ul>
      </div>

      <div className="ah-cov-foot">
        <button type="button" className="ah-cov-play" onClick={() => { if (!play && t === 5) setT(0); setPlay(!play); }} aria-label={play ? "Pause" : "Play the months"}>{play ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}</button>
        <div className="ah-cov-months" role="group" aria-label="Month">
          {MONTHS.map((m, i) => <button key={m} type="button" aria-pressed={t === i} className={i < t ? "is-past" : undefined} onClick={() => { setPlay(false); setT(i); }}>{m}</button>)}
        </div>
        <p>A wider column is more animals on record. Demo data.</p>
      </div>
    </div>
  );
}

"use client";

/* The gallery's scientific analyses, drawn as SVG at the figure's own
   size. Each answers the pointer and the arrow keys, and states its
   reading in a line of text that screen readers hear. */

import { useCallback, useMemo, useState, type CSSProperties } from "react";
import { Seg, Tip, band, int, line, one, useScrub, useSize, when } from "./fig";
import { COLD_UNITS, LAB_TESTS, sample } from "./samples";

const ticksBetween = (lo: number, hi: number, step: number) => { const out: number[] = []; for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(Math.round(v * 100) / 100); return out; };

/* ── Cold chain: one refrigerator's temperature against the safe band ── */

export function ColdChainChart({ compact = false }: { compact?: boolean }) {
  const all = useMemo(() => sample("cold-chain-logs").rows(), []);
  const units = useMemo(() => COLD_UNITS.map((u) => {
    const rows = all.filter((r) => r.unit === u.unit).map((r) => ({ at: String(r.logged_at), t: Number(r.temp_c), door: Number(r.door_open_min) }));
    const runs: [number, number][] = [];
    rows.forEach((r, i) => { if (r.t >= 2 && r.t <= 8) return; const last = runs[runs.length - 1]; if (last && last[1] === i - 1) last[1] = i; else runs.push([i, i]); });
    const hours = runs.reduce((s, [a, b]) => s + b - a + 1, 0);
    return { ...u, rows, runs, hours };
  }), [all]);
  const [pick, setPick] = useState("CC-04");
  const u = units.find((x) => x.unit === pick) ?? units[0];
  const [ref, size] = useSize<HTMLDivElement>(900, 380);
  const m = { l: 44, r: 16, t: 16, b: 30 };
  const iw = Math.max(40, size.w - m.l - m.r), ih = Math.max(40, size.h - m.t - m.b);
  const n = u.rows.length;
  const lo = Math.min(0, Math.floor(Math.min(...u.rows.map((r) => r.t)) - 1)), hi = Math.max(10, Math.ceil(Math.max(...u.rows.map((r) => r.t)) + 1));
  const x = (i: number) => m.l + (i / (n - 1)) * iw, y = (t: number) => m.t + (1 - (t - lo) / (hi - lo)) * ih;
  const at = useCallback((cx: number, rect: DOMRect) => Math.round(((cx - rect.left - m.l) / Math.max(1, rect.width - m.l - m.r)) * (n - 1)), [n, m.l, m.r]);
  const scrub = useScrub(n, at);
  const cur = scrub.i == null ? null : u.rows[scrub.i];
  const worst = u.runs.length ? u.runs.map(([a, b]) => ({ a, b, peak: u.rows.slice(a, b + 1).reduce((p, r) => (Math.abs(r.t - 5) > Math.abs(p - 5) ? r.t : p), 5) })).sort((p, q) => q.b - q.a - (p.b - p.a))[0] : null;
  const reading = worst
    ? `${u.unit} at ${u.site} spent ${u.hours} ${u.hours === 1 ? "hour" : "hours"} outside 2 to 8 °C in ${u.runs.length} ${u.runs.length === 1 ? "excursion" : "excursions"}. The longest began ${when(u.rows[worst.a].at, true)}, lasted ${worst.b - worst.a + 1} hours and reached ${one(worst.peak)} °C.`
    : `${u.unit} at ${u.site} stayed inside 2 to 8 °C for all ${n} readings.`;

  return (
    <div className="gl-chart gl-cold">
      <div className="gl-units" role="group" aria-label="Refrigerator">
        {units.map((x) => <button key={x.unit} type="button" aria-pressed={x.unit === u.unit} onClick={() => { setPick(x.unit); scrub.setI(null); }}><b>{x.unit}</b><span>{x.hours ? `${x.hours} h out` : "in range"}</span></button>)}
      </div>
      <div ref={ref} className="gl-plot" style={compact ? { height: 240 } : undefined} tabIndex={0} role="group" aria-label={`Temperature of ${u.unit}, hourly for fourteen days. Use the left and right arrow keys to read values.`} {...scrub.bind}>
        <svg width={size.w} height={size.h} aria-hidden key={u.unit}>
          <rect className="gl-safe" x={m.l} y={y(8)} width={iw} height={y(2) - y(8)} />
          {ticksBetween(lo, hi, 2).map((t) => <g key={t}><line className="gl-grid" x1={m.l} x2={m.l + iw} y1={y(t)} y2={y(t)} /><text className="gl-tick" x={m.l - 8} y={y(t) + 4} textAnchor="end">{t}</text></g>)}
          <text className="gl-tick" x={m.l - 8} y={m.t - 4} textAnchor="end">°C</text>
          <text className="gl-note" x={m.l + iw - 6} y={y(8) + 14} textAnchor="end">Safe range, 2 to 8 °C</text>
          {Array.from({ length: 7 }, (_, d) => d * 48).filter((_, k) => iw > 460 || k % 2 === 0).map((i) => <text key={i} className="gl-tick" x={x(i)} y={m.t + ih + 20} textAnchor={i === 0 ? "start" : "middle"}>{when(u.rows[i].at)}</text>)}
          <path className="gl-line gl-draw" pathLength={1} d={line(u.rows.map((r, i) => [x(i), y(r.t)]))} />
          {u.runs.map(([a, b]) => { const s = Math.max(0, a - 1), e = Math.min(n - 1, b + 1); return <path key={a} className="gl-line is-out" d={line(u.rows.slice(s, e + 1).map((r, k) => [x(s + k), y(r.t)]))} />; })}
          {cur && scrub.i != null ? <g><line className="gl-cross" x1={x(scrub.i)} x2={x(scrub.i)} y1={m.t} y2={m.t + ih} /><circle className={`gl-dot${cur.t < 2 || cur.t > 8 ? " is-out" : ""}`} cx={x(scrub.i)} cy={y(cur.t)} r={4.5} /></g> : null}
        </svg>
        <Tip w={size.w} tip={cur && scrub.i != null ? { x: x(scrub.i), y: y(cur.t), title: when(cur.at, true), lines: [`${one(cur.t)} °C, ${cur.t < 2 ? "below range" : cur.t > 8 ? "above range" : "in range"}`, cur.door ? `Door open ${cur.door} min` : "Door closed"] } : null} />
      </div>
      <p className="gl-reading" aria-live="polite">{cur ? `${when(cur.at, true)}: ${one(cur.t)} °C. ` : ""}{reading}</p>
    </div>
  );
}

/* ── Air quality: two groups of sensors, mean and 95% interval by day ── */

const T11 = 2.201; /* Student's t, 11 degrees of freedom, two-sided 95% */
export function AirBandChart() {
  const rows = useMemo(() => sample("air-quality-sensors").rows(), []);
  const [smooth, setSmooth] = useState<"day" | "week">("day");
  const series = useMemo(() => {
    const days = [...new Set(rows.map((r) => String(r.date)))].sort();
    const stat = (type: string) => days.map((d) => {
      const v = rows.filter((r) => r.date === d && r.site_type === type).map((r) => Number(r.pm25));
      const mean = v.reduce((s, a) => s + a, 0) / v.length;
      const sd = Math.sqrt(v.reduce((s, a) => s + (a - mean) ** 2, 0) / (v.length - 1));
      return { mean, half: (T11 * sd) / Math.sqrt(v.length) };
    });
    const roll = (s: { mean: number; half: number }[]) => s.map((_, i) => { const w = s.slice(Math.max(0, i - 6), i + 1); return { mean: w.reduce((a, b) => a + b.mean, 0) / w.length, half: w.reduce((a, b) => a + b.half, 0) / w.length / Math.sqrt(w.length) }; });
    const road = stat("Roadside"), back = stat("Background");
    return { days, day: { road, back }, week: { road: roll(road), back: roll(back) } };
  }, [rows]);
  const { road, back } = series[smooth];
  const n = series.days.length;
  const [ref, size] = useSize<HTMLDivElement>(900, 420);
  const m = { l: 44, r: size.w < 560 ? 16 : 96, t: 26, b: 30 };
  const iw = Math.max(40, size.w - m.l - m.r), ih = Math.max(40, size.h - m.t - m.b);
  const hi = 40;
  const x = (i: number) => m.l + (i / (n - 1)) * iw, y = (v: number) => m.t + (1 - v / hi) * ih;
  const at = useCallback((cx: number, rect: DOMRect) => Math.round(((cx - rect.left - m.l) / Math.max(1, rect.width - m.l - m.r)) * (n - 1)), [n, m.l, m.r]);
  const scrub = useScrub(n, at);
  const xs = series.days.map((_, i) => x(i));
  const i = scrub.i;
  const gap = road.reduce((s, r, k) => s + r.mean - back[k].mean, 0) / n;
  const range = (s: { mean: number; half: number }) => `${one(s.mean)} (${one(s.mean - s.half)} to ${one(s.mean + s.half)})`;
  const wide = size.w >= 560;

  return (
    <div className="gl-chart gl-air">
      <div className="gl-chart-bar">
        <ul className="gl-key" aria-label="Series">
          <li data-s="road"><i aria-hidden />Roadside, 12 sensors</li>
          <li data-s="back"><i aria-hidden />Background, 12 sensors</li>
        </ul>
        <Seg label="Smoothing" value={smooth} options={[["day", "Daily"], ["week", "7-day mean"]]} onChange={setSmooth} />
      </div>
      <div ref={ref} className="gl-plot" tabIndex={0} role="group" aria-label="Mean PM2.5 by day for roadside and background sensors, with 95% intervals. Use the left and right arrow keys to read values." {...scrub.bind}>
        <svg width={size.w} height={size.h} aria-hidden>
          {ticksBetween(0, hi, 10).map((t) => <g key={t}><line className="gl-grid" x1={m.l} x2={m.l + iw} y1={y(t)} y2={y(t)} /><text className="gl-tick" x={m.l - 8} y={y(t) + 4} textAnchor="end">{t}</text></g>)}
          <text className="gl-tick" x={m.l - 36} y={m.t - 14}>µg/m³</text>
          {[0, 14, 28, 42, 56, 70, 84].filter((_, k) => iw > 460 || k % 2 === 0).map((d) => <text key={d} className="gl-tick" x={x(d)} y={m.t + ih + 20} textAnchor={d === 0 ? "start" : "middle"}>{when(series.days[d])}</text>)}
          <path className="gl-band is-back" d={band(xs, back.map((s) => y(s.mean - s.half)), back.map((s) => y(s.mean + s.half)))} />
          <path className="gl-band is-road" d={band(xs, road.map((s) => y(s.mean - s.half)), road.map((s) => y(s.mean + s.half)))} />
          <path key={`b${smooth}`} className="gl-line is-back gl-draw" pathLength={1} d={line(back.map((s, k) => [x(k), y(s.mean)]))} />
          <path key={`r${smooth}`} className="gl-line is-road gl-draw" pathLength={1} d={line(road.map((s, k) => [x(k), y(s.mean)]))} />
          {wide ? <><text className="gl-end is-road" x={m.l + iw + 8} y={y(road[n - 1].mean) + 4}>Roadside</text><text className="gl-end is-back" x={m.l + iw + 8} y={y(back[n - 1].mean) + 4}>Background</text></> : null}
          {i != null ? <g><line className="gl-cross" x1={x(i)} x2={x(i)} y1={m.t} y2={m.t + ih} /><circle className="gl-dot is-road" cx={x(i)} cy={y(road[i].mean)} r={4.5} /><circle className="gl-dot is-back" cx={x(i)} cy={y(back[i].mean)} r={4.5} /></g> : null}
        </svg>
        <Tip w={size.w} tip={i != null ? { x: x(i), y: y(road[i].mean), title: `${when(series.days[i])}${smooth === "week" ? ", 7-day mean" : ""}`, lines: [`Roadside ${range(road[i])}`, `Background ${range(back[i])}`, `Difference ${one(road[i].mean - back[i].mean)} µg/m³`] } : null} />
      </div>
      <p className="gl-reading" aria-live="polite">{i != null ? `${when(series.days[i])}: roadside ${range(road[i])}, background ${range(back[i])} µg/m³. ` : ""}Across the ninety days roadside sensors read {one(gap)} µg/m³ higher than background sensors on average.</p>
    </div>
  );
}

/* ── Laboratory turnaround: cohorts compared by test ──────────────────── */

const COHORTS = { priority: ["Routine", "Urgent"], lab: ["Lab A", "Lab B", "Lab C"] } as const;
export function LabCohortChart() {
  const rows = useMemo(() => sample("lab-sample-register").rows().filter((r) => r.turnaround_h !== ""), []);
  const [by, setBy] = useState<"priority" | "lab">("priority");
  const [focus, setFocus] = useState<string | null>(null);
  const groups = COHORTS[by];
  const cells = useMemo(() => LAB_TESTS.map((test) => ({
    test,
    marks: groups.map((g, gi) => {
      const v = rows.filter((r) => r.test === test && r[by] === g).map((r) => Number(r.turnaround_h));
      const mean = v.reduce((s, a) => s + a, 0) / v.length;
      const se = Math.sqrt(v.reduce((s, a) => s + (a - mean) ** 2, 0) / (v.length - 1) / v.length);
      return { key: `${test}|${g}`, g, gi, n: v.length, mean, lo: mean - 1.96 * se, hi: mean + 1.96 * se };
    }),
  })), [rows, by, groups]);
  const [ref, size] = useSize<HTMLDivElement>(900, 380);
  const phone = size.w < 520;
  const m = { l: phone ? 78 : 104, r: 24, t: 12, b: 38 };
  const iw = Math.max(40, size.w - m.l - m.r), ih = Math.max(40, size.h - m.t - m.b);
  const hi = 150;
  const x = (v: number) => m.l + (v / hi) * iw;
  const rowH = ih / LAB_TESTS.length;
  const cy = (ti: number, gi: number) => m.t + rowH * ti + rowH / 2 + (gi - (groups.length - 1) / 2) * Math.min(20, rowH / (groups.length + 0.6));
  const all = cells.flatMap((c, ti) => c.marks.map((k) => ({ ...k, ti, test: c.test })));
  const f = all.find((k) => k.key === focus) ?? null;
  const say = (k: (typeof all)[number]) => `${k.test}, ${k.g}: mean ${one(k.mean)} hours, 95% interval ${one(k.lo)} to ${one(k.hi)}, ${k.n} samples`;

  return (
    <div className="gl-chart gl-lab">
      <div className="gl-chart-bar">
        <ul className="gl-key" aria-label="Cohorts">{groups.map((g, gi) => <li key={g} data-g={gi}><i aria-hidden />{g}</li>)}</ul>
        <Seg label="Compare by" value={by} options={[["priority", "Priority"], ["lab", "Laboratory"]]} onChange={(v) => { setBy(v); setFocus(null); }} />
      </div>
      <div ref={ref} className="gl-plot">
        <svg width={size.w} height={size.h} role="group" aria-label={`Mean turnaround in hours by test and ${by === "lab" ? "laboratory" : "priority"}, with 95% intervals`}>
          {ticksBetween(0, hi, 25).map((t) => <g key={t} aria-hidden><line className="gl-grid" x1={x(t)} x2={x(t)} y1={m.t} y2={m.t + ih} /><text className="gl-tick" x={x(t)} y={m.t + ih + 18} textAnchor="middle">{t}</text></g>)}
          <text className="gl-tick" x={m.l + iw} y={m.t + ih + 34} textAnchor="end" aria-hidden>Hours from receipt to report</text>
          {cells.map((c, ti) => <g key={c.test} aria-hidden>{ti ? <line className="gl-rule" x1={0} x2={size.w} y1={m.t + rowH * ti} y2={m.t + rowH * ti} /> : null}<text className="gl-rowname" x={0} y={m.t + rowH * ti + rowH / 2 + 5}>{c.test}</text></g>)}
          {all.map((k, n) => (
            <g key={k.key} className={`gl-mark${focus === k.key ? " is-on" : ""}`} data-g={k.gi} style={{ "--i": n } as CSSProperties} tabIndex={0} role="img" aria-label={say(k)}
              onPointerEnter={() => setFocus(k.key)} onPointerLeave={(e) => { if (e.pointerType === "mouse") setFocus(null); }} onFocus={() => setFocus(k.key)} onBlur={() => setFocus(null)}>
              <rect className="gl-hit" x={x(k.lo) - 10} y={cy(k.ti, k.gi) - 10} width={x(k.hi) - x(k.lo) + 20} height={20} />
              <line className="gl-ci" x1={x(k.lo)} x2={x(k.hi)} y1={cy(k.ti, k.gi)} y2={cy(k.ti, k.gi)} />
              <line className="gl-cap" x1={x(k.lo)} x2={x(k.lo)} y1={cy(k.ti, k.gi) - 5} y2={cy(k.ti, k.gi) + 5} />
              <line className="gl-cap" x1={x(k.hi)} x2={x(k.hi)} y1={cy(k.ti, k.gi) - 5} y2={cy(k.ti, k.gi) + 5} />
              <circle cx={x(k.mean)} cy={cy(k.ti, k.gi)} r={5.5} />
            </g>
          ))}
        </svg>
        <Tip w={size.w} tip={f ? { x: x(f.mean), y: cy(f.ti, f.gi), title: `${f.test}, ${f.g}`, lines: [`Mean ${one(f.mean)} h`, `95% interval ${one(f.lo)} to ${one(f.hi)} h`, `${int(f.n)} samples`] } : null} />
      </div>
      <p className="gl-reading" aria-live="polite">{f ? `${say(f)}.` : `${int(rows.length)} reported samples. Each mark is a cohort mean with a 95% interval of 1.96 standard errors either side.`}</p>
    </div>
  );
}

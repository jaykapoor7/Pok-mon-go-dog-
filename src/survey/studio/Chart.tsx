"use client";

/* A bar or line chart of one aggregate by one column. The same component draws charts in SQL results and on dashboards. */

import { useCallback, useMemo, useRef, useState } from "react";
import { niceMax, ticks } from "../explorer/data";
import { aggLabel, blank, colIndex, column, fmtNum, num } from "./data";
import type { Agg, Cell, Column, Loaded } from "./model";

export type Series = { points: { x: string; v: number }[]; xLabel: string; yLabel: string; dropped: number };
const natural = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
export const MAX_BARS = 16;
const MAX_LINE = 120;

/** Groups rows by `x` and summarises `y`. Dates are grouped by month when there are more than 60 distinct days. */
export function series(ds: Loaded, x: string, y: string | null, agg: Agg, kind: "bar" | "line"): Series | null {
  const xi = colIndex(ds, x), xc = column(ds, x);
  if (xi < 0 || !xc) return null;
  const yc: Column | null = agg === "count" ? null : column(ds, y);
  if (agg !== "count" && !yc) return null;
  const yi = yc ? colIndex(ds, yc.key) : -1;
  let keyOf = (v: Cell) => String(v);
  if (xc.type === "date") { const days = new Set<string>(); for (const r of ds.rows) if (!blank(r[xi])) days.add(String(r[xi]).slice(0, 10)); keyOf = days.size > 60 ? (v) => String(v).slice(0, 7) : (v) => String(v).slice(0, 10); }
  const groups = new Map<string, { n: number; sum: number; k: number; lo: number; hi: number; set: Set<string> }>();
  for (const r of ds.rows) {
    if (blank(r[xi])) continue;
    const k = keyOf(r[xi]);
    const g = groups.get(k) ?? { n: 0, sum: 0, k: 0, lo: Infinity, hi: -Infinity, set: new Set<string>() };
    g.n++;
    if (yi >= 0) { if (agg === "distinct") { if (!blank(r[yi])) g.set.add(String(r[yi])); } else { const v = num(r[yi]); if (v != null) { g.sum += v; g.k++; if (v < g.lo) g.lo = v; if (v > g.hi) g.hi = v; } } }
    groups.set(k, g);
  }
  let points = [...groups].map(([k, g]) => ({ x: k, v: agg === "count" ? g.n : agg === "distinct" ? g.set.size : !g.k ? NaN : agg === "sum" ? g.sum : agg === "mean" ? g.sum / g.k : agg === "min" ? g.lo : g.hi })).filter((p) => Number.isFinite(p.v));
  const ordered = xc.type === "date" || xc.type === "number" || kind === "line";
  const total = points.length;
  if (ordered) points = points.sort((a, b) => natural.compare(a.x, b.x)).slice(0, kind === "line" ? MAX_LINE : MAX_BARS);
  else points = points.sort((a, b) => b.v - a.v).slice(0, MAX_BARS);
  return { points, xLabel: xc.label, yLabel: aggLabel(agg, yc), dropped: total - points.length };
}

export function Chart({ ds, x, y, agg, kind, height = 260 }: { ds: Loaded; x: string; y: string | null; agg: Agg; kind: "bar" | "line"; height?: number }) {
  const s = useMemo(() => series(ds, x, y, agg, kind), [ds, x, y, agg, kind]);
  /* The drawing is laid out at the width it is shown at, so its labels stay the same size on a phone and on a wide tile. */
  const [W, setW] = useState(640);
  const seen = useRef<ResizeObserver | null>(null);
  const fig = useCallback((el: HTMLElement | null) => {
    seen.current?.disconnect();
    seen.current = null;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => { const w = Math.round(Math.max(260, Math.min(960, e.contentRect.width))); setW((was) => (Math.abs(was - w) > 4 ? w : was)); });
    ro.observe(el);
    seen.current = ro;
  }, []);
  if (!s) return <p className="st-chart-none">Choose the columns to chart.</p>;
  if (!s.points.length) return <p className="st-chart-none">There is nothing to draw: no row has a value in both columns.</p>;
  const H = height, L = 52, R = 12, T = 12, B = 54;
  const lo = Math.min(0, ...s.points.map((p) => p.v));
  const max = niceMax(Math.max(...s.points.map((p) => p.v), 0) - lo) + lo;
  const tk = ticks(max - lo, 4).map((t) => t + lo);
  const Y = (v: number) => T + (H - T - B) * (1 - (v - lo) / (max - lo || 1));
  const n = s.points.length, band = (W - L - R) / n;
  const X = (i: number) => L + band * (i + 0.5);
  const every = Math.ceil(n / Math.max(3, Math.floor((W - L - R) / 72)));
  const cut = (t: string) => (t.length > 14 ? `${t.slice(0, 13)}…` : t);
  const top = [...s.points].sort((a, b) => b.v - a.v)[0];
  const desc = `${s.yLabel} by ${s.xLabel.toLowerCase()}, ${n} ${n === 1 ? "value" : "values"}. Highest: ${top.x}, ${fmtNum(top.v)}.`;
  return (
    <figure className="st-chart" ref={fig}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={desc}>
        {tk.map((t) => <g key={t}><line x1={L} x2={W - R} y1={Y(t)} y2={Y(t)} className="st-chart-grid" /><text x={L - 8} y={Y(t)} dy="0.34em" textAnchor="end" className="st-chart-tick">{fmtNum(t)}</text></g>)}
        {kind === "bar"
          ? s.points.map((p, i) => <rect key={p.x} x={X(i) - Math.min(band * 0.36, 26)} width={Math.min(band * 0.72, 52)} y={Math.min(Y(p.v), Y(0))} height={Math.max(1, Math.abs(Y(0) - Y(p.v)))} rx={2} className="st-chart-bar"><title>{`${p.x}: ${fmtNum(p.v)}`}</title></rect>)
          : <><polyline points={s.points.map((p, i) => `${X(i)},${Y(p.v)}`).join(" ")} className="st-chart-line" />{n <= 40 ? s.points.map((p, i) => <circle key={p.x} cx={X(i)} cy={Y(p.v)} r={3} className="st-chart-dot"><title>{`${p.x}: ${fmtNum(p.v)}`}</title></circle>) : null}</>}
        {s.points.map((p, i) => (i % every ? null : <text key={p.x} x={X(i)} y={H - B + 16} textAnchor={n > 6 ? "end" : "middle"} transform={n > 6 ? `rotate(-32 ${X(i)} ${H - B + 16})` : undefined} className="st-chart-tick">{cut(p.x)}</text>))}
      </svg>
      <figcaption><b>{s.yLabel}</b> by {s.xLabel.toLowerCase()}{s.dropped > 0 ? `. The ${kind === "bar" ? "largest" : "first"} ${n} of ${n + s.dropped} are drawn.` : ""}</figcaption>
    </figure>
  );
}

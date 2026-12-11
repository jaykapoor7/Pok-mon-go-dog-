/* ════════════════════════════════════════════════════════════════════
   Small pictures of real results, for the dashboard, the model step,
   Kaju's answers and the homepage preview. Each is drawn from rows or
   from a model's output at the moment it is shown; none holds a number
   of its own. Every one carries a text equivalent for screen readers.
   ════════════════════════════════════════════════════════════════════ */

import type { CSSProperties } from "react";
import type { CoverageOut } from "@/lib/models/coverage";
import type { PlanOut } from "@/lib/models/planning";
import { HEX_R, HEX_W, RAMP, RAMP_INK, classes, fmt, groupBy, hexCentre, hexPath, int, measure, monthLabel, niceMax, type Dataset, type Measure, type Row } from "../explorer/data";

const pct = (v: number) => `${Math.round(v * 100)}%`;
const said = (v: number | null, m: Measure, ds: Dataset) => (v == null ? "too few to show" : m.kind === "count" ? `${int(v)} ${ds.records}` : m.kind === "sum" ? `${int(v)} ${m.unit}` : fmt(v, m));

/* ── a map of the areas, shaded by one measure ───────────────────────── */
export function MiniMap({ ds, rows, m, sel, labels = true, className = "" }: { ds: Dataset; rows: Row[]; m: Measure; sel?: string | null; labels?: boolean; className?: string }) {
  if (!ds.areas.length) return <p className="ws-mini-note">No place column, so there is nothing to map.</p>;
  const aggs = new Map(groupBy(rows, "_a", m, ds.areas.map((a) => a.id)).map((g) => [g.key, g]));
  const cls = classes([...aggs.values()].map((g) => g.v), m);
  const pts = ds.areas.map((a) => ({ a, c: hexCentre(a.col, a.row) }));
  const xs = pts.map((p) => p.c[0]), ys = pts.map((p) => p.c[1]);
  const x0 = Math.min(...xs) - HEX_W / 2 - 4, y0 = Math.min(...ys) - HEX_R - 4;
  const w = Math.max(...xs) - Math.min(...xs) + HEX_W + 8, h = Math.max(...ys) - Math.min(...ys) + HEX_R * 2 + 8;
  const ranked = [...aggs.values()].filter((g) => g.v != null).sort((p, q) => q.v! - p.v!);
  const desc = ranked.length ? `${m.label} by ${ds.noun}. Highest ${ranked[0].key}, ${said(ranked[0].v, m, ds)}; lowest ${ranked[ranked.length - 1].key}, ${said(ranked[ranked.length - 1].v, m, ds)}.` : `${m.label} by ${ds.noun}: too few ${ds.records} to show.`;
  return (
    <figure className={`ws-mmap ${className}`}>
      <svg viewBox={`${x0} ${y0} ${w} ${h}`} role="img" aria-label={desc}>
        {pts.map(({ a, c }) => {
          const g = aggs.get(a.id);
          const k = g && g.v != null && g.n > 0 ? cls.of(g.v) : -1;
          return (
            <g key={a.id}>
              <path d={hexPath(c[0], c[1], HEX_R - 2.4)} fill={k >= 0 ? RAMP[k] : g && g.n > 0 ? "#f3efe3" : "#ece7d9"} stroke={sel === a.id ? "#0756d6" : "rgba(17,36,63,0.18)"} strokeWidth={sel === a.id ? 4 : 1} strokeDasharray={g && g.n === 0 ? "3 4" : undefined} />
              {labels ? <text x={c[0]} y={c[1]} dy="0.36em" textAnchor="middle" fontSize="13" fill={k >= 0 ? RAMP_INK[k] : "#3b4a60"}>{a.short}</text> : null}
            </g>
          );
        })}
      </svg>
      <figcaption className="ws-ramp" aria-hidden>
        <span>{fmt(cls.edges[0], m, false)}</span>
        <i>{RAMP.map((c) => <b key={c} style={{ background: c }} />)}</i>
        <span>{fmt(cls.edges[5], m, false)}{m.kind === "share" ? "%" : ""}</span>
      </figcaption>
    </figure>
  );
}

/* ── bars, highest first ─────────────────────────────────────────────── */
export function MiniBars({ ds, rows, m, by, n = 6, order }: { ds: Dataset; rows: Row[]; m: Measure; by: string; n?: number; order?: string[] }) {
  const keys = by === "_a" ? ds.areas.map((a) => a.id) : order;
  const data = groupBy(rows, by, m, keys).filter((d) => d.n > 0).sort((a, b) => (b.v ?? -1) - (a.v ?? -1) || b.n - a.n);
  if (!data.length) return <p className="ws-mini-note">Nothing matches these filters.</p>;
  const shown = data.slice(0, n);
  const max = m.kind === "share" ? Math.min(100, niceMax(Math.max(...shown.map((d) => d.v ?? 0)))) : niceMax(Math.max(...shown.map((d) => d.v ?? 0)));
  return (
    <div className="ws-mbars">
      <ol aria-label={`${m.label} by ${by === "_a" ? ds.noun : by}, highest first`}>
        {shown.map((d) => (
          <li key={d.key}>
            <span className="ws-mbars-l">{d.key}</span>
            <span className="ws-mbars-t"><i style={{ width: `${d.v == null ? 0 : (100 * d.v) / max}%` }} /></span>
            <b>{d.v == null ? "–" : fmt(d.v, m)}</b>
          </li>
        ))}
      </ol>
      {data.length > shown.length ? <p className="ws-mini-foot">{shown.length} of {data.length} shown</p> : null}
    </div>
  );
}

/* ── one value a month ───────────────────────────────────────────────── */
export function MiniLine({ ds, rows, m, range }: { ds: Dataset; rows: Row[]; m: Measure; range?: [number, number] | null }) {
  const N = ds.months.length;
  if (N < 2) return <p className="ws-mini-note">No date column, so there is no timeline.</p>;
  const buckets: Row[][] = ds.months.map(() => []);
  for (const r of rows) { const i = r._m - ds.months[0]; if (i >= 0 && i < N) buckets[i].push(r); }
  const s = buckets.map((b) => measure(b, m));
  const top = Math.max(0, ...s.map((p) => p.v ?? 0));
  const max = m.kind === "share" ? Math.min(100, niceMax(top)) : niceMax(top);
  const W = 320, H = 120, ml = 4, mr = 4, mt = 16, mb = 22;
  const band = (W - ml - mr) / N;
  const x = (i: number) => ml + band * (i + 0.5);
  const y = (v: number) => mt + (H - mt - mb) * (1 - v / max);
  const line = m.kind === "share" || m.kind === "mean";
  const [a, b] = range ?? [0, N - 1];
  let d = "", pen = false;
  if (line) s.forEach((p, i) => { if (p.v == null) { pen = false; return; } d += `${pen ? "L" : "M"}${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`; pen = true; });
  const vals = s.map((p, i) => `${monthLabel(ds.months[i])}: ${p.v == null ? "too few" : fmt(p.v, m)}`);
  return (
    <figure className="ws-mline">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${m.label} by month. ${vals.join("; ")}.`}>
        <line x1={ml} x2={W - mr} y1={y(0)} y2={y(0)} className="ws-mline-base" />
        <line x1={ml} x2={W - mr} y1={y(max)} y2={y(max)} className="ws-mline-rule" />
        <text x={ml} y={y(max) - 5} className="ws-mline-t">{fmt(max, m)}</text>
        {line ? <path d={d} className="ws-mline-path" /> : null}
        {s.map((p, i) => {
          const out = i < a || i > b;
          if (p.v == null) return null;
          if (line) return <circle key={i} cx={x(i)} cy={y(p.v)} r={2.6} className="ws-mline-dot" data-out={out || undefined} />;
          const bw = Math.max(2, band * 0.66), hh = Math.max(1, y(0) - y(p.v));
          return <rect key={i} x={x(i) - bw / 2} y={y(0) - hh} width={bw} height={hh} rx={1.5} className="ws-mline-col" data-out={out || undefined} />;
        })}
        <text x={x(0)} y={H - 6} className="ws-mline-t">{monthLabel(ds.months[0])}</text>
        <text x={x(N - 1)} y={H - 6} className="ws-mline-t" textAnchor="end">{monthLabel(ds.months[N - 1])}</text>
      </svg>
    </figure>
  );
}

/* ── coverage with its interval, against the target ──────────────────── */
export const VERDICT_TONE = { reached: "is-ok", uncertain: "is-mid", "not-reached": "is-no" } as const;

export function MiniCoverage({ out, rows: cap, big = false }: { out: CoverageOut; rows?: number; big?: boolean }) {
  const data = [...out.rows].sort((a, b) => b.coverage - a.coverage);
  const shown = cap ? data.slice(0, cap) : data;
  const rh = big ? 22 : 15, lw = big ? 74 : 54, W = big ? 680 : 320, top = 20, H = top + rh * shown.length + 6;
  const x = (v: number) => lw + (W - lw - 10) * v;
  const desc = `Coverage in each of ${data.length} areas with its 95% interval, against a target of ${pct(out.target)}. ${out.reached} reached.`;
  return (
    <figure className={`ws-mcov${big ? " is-big" : ""}`}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={desc} style={{ "--rh": rh } as CSSProperties}>
        {[0, 0.25, 0.5, 0.75, 1].map((t) => <g key={t}><line x1={x(t)} x2={x(t)} y1={top - 4} y2={H - 4} className="ws-mcov-grid" /><text x={x(t)} y={top - 8} textAnchor="middle" className="ws-mcov-t">{pct(t)}</text></g>)}
        <line x1={x(out.target)} x2={x(out.target)} y1={top - 4} y2={H - 4} className="ws-mcov-target" />
        {shown.map((r, i) => {
          const cy = top + rh * i + rh / 2;
          return (
            <g key={r.area} className={`ws-mcov-r ${VERDICT_TONE[r.verdict]}`}>
              <text x={lw - 8} y={cy} dy="0.35em" textAnchor="end" className="ws-mcov-l">{r.area}</text>
              <line x1={x(r.lower)} x2={x(r.upper)} y1={cy} y2={cy} className="ws-mcov-ci" />
              <circle cx={x(r.coverage)} cy={cy} r={big ? 4.5 : 3.6} className="ws-mcov-dot" />
            </g>
          );
        })}
      </svg>
      {cap && data.length > cap ? <p className="ws-mini-foot">{cap} of {data.length} areas shown, highest first</p> : null}
    </figure>
  );
}

export function VerdictKey({ out }: { out: CoverageOut }) {
  const n = (v: string) => out.rows.filter((r) => r.verdict === v).length;
  return (
    <ul className="ws-vkey">
      <li className="is-ok"><i aria-hidden />Reached <b>{n("reached")}</b></li>
      <li className="is-mid"><i aria-hidden />Too close to call <b>{n("uncertain")}</b></li>
      <li className="is-no"><i aria-hidden />Not reached <b>{n("not-reached")}</b></li>
      <li className="is-target"><i aria-hidden />Target {pct(out.target)}</li>
    </ul>
  );
}

/* ── a draft plan: where the team-days go ────────────────────────────── */
export function MiniPlan({ out, noun, rows: cap, many = "animals" }: { out: PlanOut; noun: string; rows?: number; many?: string }) {
  const tasks = out.rows.filter((r) => r.teamDays > 0).sort((a, b) => b.teamDays - a.teamDays || a.before - b.before);
  const shown = cap ? tasks.slice(0, cap) : tasks;
  if (!tasks.length) return <p className="ws-mini-note">No team-days are needed: every {noun} is at or above the target.</p>;
  return (
    <div className="ws-mplan">
      <ol aria-label={`Draft plan: ${tasks.length} ${noun}s`}>
        {shown.map((t) => (
          <li key={t.area} data-reach={t.reaches || undefined}>
            <span className="ws-mplan-a">{t.area}</span>
            <span className="ws-mplan-d" aria-label={`${t.teamDays} team-days, ${int(t.dogs)} ${many}`}>{Array.from({ length: Math.min(t.teamDays, 12) }, (_, i) => <i key={i} />)}{t.teamDays > 12 ? <em>+{t.teamDays - 12}</em> : null}<small>{t.teamDays}</small></span>
            <span className="ws-mplan-c">{pct(t.before)} <span aria-hidden>→</span><span className="ws-vh"> to </span> <b>{pct(t.after)}</b></span>
          </li>
        ))}
      </ol>
      {cap && tasks.length > cap ? <p className="ws-mini-foot">{cap} of {tasks.length} {noun}s shown</p> : null}
    </div>
  );
}

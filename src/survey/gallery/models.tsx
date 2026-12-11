"use client";

/* The gallery's model pieces. Each runs a model from the Model Library
   (src/lib/models/registry) on one of the gallery's sample datasets and
   draws what comes back. A model is looked up by id, so a piece whose
   model is absent from the registry is left out of the gallery. */

import { useCallback, useMemo, useState, type CSSProperties } from "react";
import { getModel, runModel } from "@/lib/models/registry";
import type { ModelSpec } from "@/lib/models/types";
import { CLINICS, EAST, KM, NORTH, RIVER, ROADS, SOUTH, WEST, day, type LngLat } from "./geo";
import { Tip, band, int, line, one, pct, useScrub, useSize, when } from "./fig";
import { REQUEST_START, REQUEST_WEEKS, VILLAGES, sample } from "./samples";

export const hasModel = (id: string) => { const m = getModel(id); return !!m && typeof m.run === "function"; };
/** The first of these ids the registry can run here, or null. */
export const firstModel = (...ids: string[]) => ids.find(hasModel) ?? null;

/** Runs a registry model by id. Null when the model is absent, cannot run here, or rejects the input. */
export function run<O>(id: string, input: unknown): O | null {
  const spec = getModel(id) as ModelSpec<unknown, O> | null;
  if (!spec) return null;
  try { const r = runModel(spec, input); return r.ok ? r.output : null; } catch { return null; }
}

/* ── A share with an interval, by group, against a target ────────────── */

type ShareRow = { name: string; p: number; lower: number; upper: number; chance: number | null; verdict: "reached" | "not-reached" | "uncertain" | null; n: number };
type ProportionOut = { rows: { group: string; p: number; lower: number; upper: number; chance: number | null; verdict: ShareRow["verdict"] }[]; pooled: { p: number; lower: number; upper: number }; reached: number };
type CoverageOut = { rows: { area: string; coverage: number; lower: number; upper: number; chance: number; verdict: ShareRow["verdict"] }[]; pooled: { coverage: number; lower: number; upper: number }; reached: number };
export const SHARE_MODEL = firstModel("proportion-interval", "vaccination-coverage");
const VERDICT = { reached: "target reached", "not-reached": "below target", uncertain: "too close to call" } as const;

export function CoverageForest({ compact = false }: { compact?: boolean }) {
  const groups = useMemo(() => {
    const rows = sample("herd-health-visits").rows();
    return VILLAGES.map((v) => { const mine = rows.filter((r) => r.village === v.name); return { name: v.name, n: mine.reduce((s, r) => s + Number(r.examined), 0), k: mine.reduce((s, r) => s + Number(r.vaccinated), 0) }; });
  }, []);
  const [target, setTarget] = useState(80);
  const [focus, setFocus] = useState<string | null>(null);
  const out = useMemo(() => {
    const t = target / 100;
    if (SHARE_MODEL === "proportion-interval") {
      const o = run<ProportionOut>(SHARE_MODEL, { groups: groups.map((g) => ({ group: g.name, n: g.n, k: g.k })), target: t });
      return o && { rows: o.rows.map((r, i): ShareRow => ({ name: r.group, p: r.p, lower: r.lower, upper: r.upper, chance: r.chance, verdict: r.verdict, n: groups[i].n })), pooled: o.pooled, reached: o.reached };
    }
    if (SHARE_MODEL === "vaccination-coverage") {
      const o = run<CoverageOut>(SHARE_MODEL, { areas: groups.map((g) => ({ area: g.name, seen: g.n, marked: g.k })), target: t });
      return o && { rows: o.rows.map((r, i): ShareRow => ({ name: r.area, p: r.coverage, lower: r.lower, upper: r.upper, chance: r.chance, verdict: r.verdict, n: groups[i].n })), pooled: { p: o.pooled.coverage, lower: o.pooled.lower, upper: o.pooled.upper }, reached: o.reached };
    }
    return null;
  }, [groups, target]);
  const [ref, size] = useSize<HTMLDivElement>(820, 440);
  if (!out) return null;
  const rows = out.rows.slice().sort((a, b) => b.p - a.p);
  const phone = size.w < 520;
  const m = { l: phone ? 74 : 92, r: phone ? 14 : 62, t: 26, b: 30 };
  const iw = Math.max(40, size.w - m.l - m.r), ih = Math.max(40, size.h - m.t - m.b);
  const lo = 0.4, hi = 1;
  const x = (v: number) => m.l + ((Math.max(lo, v) - lo) / (hi - lo)) * iw;
  const rowH = ih / rows.length;
  const f = rows.find((r) => r.name === focus) ?? null;
  const fi = f ? rows.indexOf(f) : -1;
  const say = (r: ShareRow) => `${r.name}: ${pct(r.p, 1)} vaccinated, 95% interval ${pct(r.lower, 1)} to ${pct(r.upper, 1)}, ${int(r.n)} animals examined${r.verdict ? `, ${VERDICT[r.verdict]}` : ""}`;
  const undecided = rows.filter((r) => r.verdict === "uncertain").length;

  return (
    <div className="gl-chart gl-forest">
      <div className="gl-chart-bar">
        <label className="gl-slider"><span>Target coverage</span><input type="range" min={50} max={95} step={1} value={target} onChange={(e) => setTarget(Number(e.target.value))} /><output>{target}%</output></label>
        <ul className="gl-key" aria-label="Verdicts"><li data-v="reached"><i aria-hidden />Reached</li><li data-v="uncertain"><i aria-hidden />Too close to call</li><li data-v="not-reached"><i aria-hidden />Below</li></ul>
      </div>
      <div ref={ref} className="gl-plot" style={compact ? { height: 300 } : undefined}>
        <svg width={size.w} height={size.h} role="group" aria-label="Vaccinated share of examined animals by village, with 95% intervals and the target">
          {[0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map((t, k) => <g key={t} aria-hidden><line className="gl-grid" x1={x(t)} x2={x(t)} y1={m.t} y2={m.t + ih} />{iw > 260 || k % 2 === 0 ? <text className="gl-tick" x={x(t)} y={m.t + ih + 18} textAnchor="middle">{pct(t)}</text> : null}</g>)}
          <g className="gl-target" aria-hidden style={{ transform: `translateX(${x(target / 100)}px)` }}><line x1={0} x2={0} y1={m.t - 6} y2={m.t + ih} /><text x={0} y={m.t - 12} textAnchor="middle">Target {target}%</text></g>
          {rows.map((r, i) => {
            const cy = m.t + rowH * i + rowH / 2;
            return (
              <g key={r.name} className={`gl-mark${focus === r.name ? " is-on" : ""}`} data-v={r.verdict ?? "none"} style={{ "--i": i } as CSSProperties} tabIndex={0} role="img" aria-label={say(r)}
                onPointerEnter={() => setFocus(r.name)} onPointerLeave={(e) => { if (e.pointerType === "mouse") setFocus(null); }} onFocus={() => setFocus(r.name)} onBlur={() => setFocus(null)}>
                <rect className="gl-hit" x={0} y={cy - rowH / 2} width={size.w} height={rowH} />
                <text className="gl-rowname" x={0} y={cy + 4}>{r.name}</text>
                <line className="gl-ci" x1={x(r.lower)} x2={x(r.upper)} y1={cy} y2={cy} />
                <circle cx={x(r.p)} cy={cy} r={5.5} />
                {!phone ? <text className="gl-val" x={size.w} y={cy + 4} textAnchor="end">{pct(r.p, 1)}</text> : null}
              </g>
            );
          })}
        </svg>
        <Tip w={size.w} tip={f ? { x: x(f.p), y: m.t + rowH * fi + rowH / 2, title: f.name, lines: [`${pct(f.p, 1)} vaccinated (${pct(f.lower, 1)} to ${pct(f.upper, 1)})`, `${int(f.n)} animals examined`, f.chance != null ? `Chance target is met: ${pct(f.chance)}` : ""].filter(Boolean) } : null} />
      </div>
      <p className="gl-reading" aria-live="polite">
        {out.reached} of {rows.length} villages have reached {target}%{undecided ? `, and ${undecided} ${undecided === 1 ? "is" : "are"} too close to call` : ""}. Pooled coverage is {pct(out.pooled.p, 1)} ({pct(out.pooled.lower, 1)} to {pct(out.pooled.upper, 1)}).
      </p>
    </div>
  );
}

/* ── Facility location: where p sites would stand ────────────────────── */

type LocateOut = { chosen: { id: string; x: number; y: number; served: number; load: number }[]; assignment: number[]; meanDistance: number; maxDistance: number; steps: { p: number; meanDistance: number }[]; swaps: number };
export const LOCATE_MODEL = firstModel("facility-location-p-median");
const toKm = (p: LngLat): [number, number] => [(p[0] - WEST) * KM, (p[1] - SOUTH) * KM];
const SPAN: [number, number] = [(EAST - WEST) * KM, (NORTH - SOUTH) * KM];

export function LocatePlan() {
  const demand = useMemo(() => sample("clinic-catchments").rows().map((r) => { const [x, y] = toKm([Number(r.lon), Number(r.lat)]); return { id: String(r.settlement), x, y, weight: Number(r.population) }; }), []);
  const candidates = useMemo(() => { const out: { id: string; x: number; y: number }[] = []; for (let r = 0; r < 9; r++) for (let c = 0; c < 12; c++) out.push({ id: `G${r * 12 + c + 1}`, x: ((c + 0.5) / 12) * SPAN[0], y: ((r + 0.5) / 9) * SPAN[1] }); return out; }, []);
  const [p, setP] = useState(7);
  const [compare, setCompare] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);
  const out = useMemo(() => (LOCATE_MODEL ? run<LocateOut>(LOCATE_MODEL, { demand, p, candidates }) : null), [demand, candidates, p]);
  const current = useMemo(() => {
    const sites = CLINICS.map((c) => toKm(c.at));
    let total = 0, w = 0;
    for (const d of demand) { total += d.weight * Math.min(...sites.map((s) => Math.hypot(s[0] - d.x, s[1] - d.y))); w += d.weight; }
    return { sites, mean: total / w };
  }, [demand]);
  const [ref, size] = useSize<HTMLDivElement>(900, 520);
  if (!out) return null;
  const pad = 18;
  const s = Math.min((size.w - pad * 2) / SPAN[0], (size.h - pad * 2) / SPAN[1]);
  const ox = (size.w - SPAN[0] * s) / 2, oy = (size.h - SPAN[1] * s) / 2;
  const X = (x: number) => ox + x * s, Y = (y: number) => oy + (SPAN[1] - y) * s;
  const geo = (pts: LngLat[]) => line(pts.map((q) => { const [x, y] = toKm(q); return [X(x), Y(y)]; }));
  const f = focus != null ? out.chosen[focus] : null;
  const people = demand.reduce((t, d) => t + d.weight, 0);

  return (
    <div className="gl-chart gl-locate">
      <div className="gl-chart-bar">
        <label className="gl-slider"><span>Sites to place</span><input type="range" min={3} max={12} step={1} value={p} onChange={(e) => { setP(Number(e.target.value)); setFocus(null); }} /><output>{p}</output></label>
        <button type="button" className="gl-check" aria-pressed={compare} onClick={() => setCompare((v) => !v)}><i aria-hidden />Show the seven existing clinics</button>
      </div>
      <div ref={ref} className="gl-plot">
        <svg width={size.w} height={size.h} role="group" aria-label={`Plan of the district with ${p} sites placed by the model`}>
          <g aria-hidden>
            <rect className="gl-plan-edge" x={X(0)} y={Y(SPAN[1])} width={SPAN[0] * s} height={SPAN[1] * s} />
            <path className="gl-plan-river" d={geo(RIVER)} />
            {ROADS.map((r, i) => <path key={i} className="gl-plan-road" d={geo(r)} />)}
            <g key={p}>
              {demand.map((d, j) => { const c = out.chosen[out.assignment[j]]; return <line key={d.id} className={`gl-spoke${focus != null && out.assignment[j] !== focus ? " is-dim" : ""}`} x1={X(d.x)} y1={Y(d.y)} x2={X(c.x)} y2={Y(c.y)} />; })}
            </g>
            {demand.map((d, j) => <circle key={d.id} className={`gl-home${focus != null && out.assignment[j] !== focus ? " is-dim" : ""}`} cx={X(d.x)} cy={Y(d.y)} r={Math.max(1.2, Math.sqrt(d.weight) / 22)} />)}
            {compare ? current.sites.map((c, i) => <rect key={i} className="gl-existing" x={X(c[0]) - 5} y={Y(c[1]) - 5} width={10} height={10} />) : null}
          </g>
          {out.chosen.map((c, i) => (
            <g key={`${p}-${c.id}`} className={`gl-site${focus === i ? " is-on" : ""}`} style={{ "--i": i } as CSSProperties} tabIndex={0} role="img" aria-label={`Site ${i + 1}: serves ${c.served} settlements and ${int(c.load)} people`}
              onPointerEnter={() => setFocus(i)} onPointerLeave={(e) => { if (e.pointerType === "mouse") setFocus(null); }} onFocus={() => setFocus(i)} onBlur={() => setFocus(null)}>
              <circle className="gl-hit" cx={X(c.x)} cy={Y(c.y)} r={18} />
              <circle className="gl-site-ring" cx={X(c.x)} cy={Y(c.y)} r={11} />
              <circle className="gl-site-dot" cx={X(c.x)} cy={Y(c.y)} r={4} />
              <text x={X(c.x)} y={Y(c.y) - 16} textAnchor="middle">{i + 1}</text>
            </g>
          ))}
        </svg>
        <Tip w={size.w} tip={f && focus != null ? { x: X(f.x), y: Y(f.y), title: `Site ${focus + 1}`, lines: [`${f.served} settlements`, `${int(f.load)} people (${pct(f.load / people)})`] } : null} />
      </div>
      <div className="gl-figures" aria-live="polite">
        <p><b>{one(out.meanDistance)} km</b><span>mean distance to the nearest of {p} placed sites, weighted by population</span></p>
        <p><b>{one(out.maxDistance)} km</b><span>farthest settlement from its site</span></p>
        <p><b>{one(current.mean)} km</b><span>the same mean for the seven existing clinics</span></p>
      </div>
    </div>
  );
}

/* ── Forecast: weekly counts with a prediction interval ──────────────── */

type ForecastShape = { forecast: { mean: number; lower: number; upper: number }[]; backtest: { mae: number; naiveMae: number; origins: number } | null };
export const FORECAST_MODEL = firstModel("holt-winters");

const SHOWN_DAYS = 84;
/** Requests opened on each of the last eighty-four days of the sample. */
export function dailyRequests() {
  const rows = sample("service-requests").rows();
  const days = REQUEST_WEEKS * 7;
  const counts = new Array<number>(days).fill(0);
  const t0 = Date.parse(`${REQUEST_START}T00:00:00Z`);
  for (const r of rows) counts[Math.round((Date.parse(`${r.opened}T00:00:00Z`) - t0) / 864e5)]++;
  return { series: counts.slice(-SHOWN_DAYS), first: days - SHOWN_DAYS };
}

export function ForecastChart() {
  const { series, first } = useMemo(dailyRequests, []);
  const [h, setH] = useState(14);
  const out = useMemo(() => (FORECAST_MODEL ? run<ForecastShape>(FORECAST_MODEL, { series, horizon: h, period: 7 }) : null), [series, h]);
  const [ref, size] = useSize<HTMLDivElement>(900, 400);
  const total = series.length + h;
  const m = { l: 44, r: 18, t: 18, b: 30 };
  const iw = Math.max(40, size.w - m.l - m.r), ih = Math.max(40, size.h - m.t - m.b);
  const at = useCallback((cx: number, rect: DOMRect) => Math.round(((cx - rect.left - m.l) / Math.max(1, rect.width - m.l - m.r)) * (total - 1)), [total, m.l, m.r]);
  const scrub = useScrub(total, at);
  if (!out || !Array.isArray(out.forecast) || !out.forecast.length) return null;
  const fc = out.forecast;
  const hi = Math.ceil(Math.max(...series, ...fc.map((f) => f.upper)) / 5) * 5;
  const x = (i: number) => m.l + (i / (total - 1)) * iw, y = (v: number) => m.t + (1 - v / hi) * ih;
  const n = series.length;
  const fx = [n - 1, ...fc.map((_, k) => n + k)].map(x);
  const i = scrub.i;
  const date = (k: number) => when(day(REQUEST_START, first + k));
  const tip = i == null ? null : i < n ? { x: x(i), y: y(series[i]), title: date(i), lines: [`${series[i]} requests`] } : { x: x(i), y: y(fc[i - n].mean), title: `${date(i)}, forecast`, lines: [`${Math.round(fc[i - n].mean)} requests expected`, `95% interval ${Math.round(fc[i - n].lower)} to ${Math.round(fc[i - n].upper)}`] };

  return (
    <div className="gl-chart gl-forecast">
      <div className="gl-chart-bar">
        <label className="gl-slider"><span>Days ahead</span><input type="range" min={7} max={28} step={7} value={h} onChange={(e) => setH(Number(e.target.value))} /><output>{h}</output></label>
        <ul className="gl-key" aria-label="Series"><li data-s="obs"><i aria-hidden />Observed</li><li data-s="fc"><i aria-hidden />Forecast and 95% interval</li></ul>
      </div>
      <div ref={ref} className="gl-plot" tabIndex={0} role="group" aria-label="Service requests per day, observed and forecast. Use the left and right arrow keys to read values." {...scrub.bind}>
        <svg width={size.w} height={size.h} aria-hidden>
          {Array.from({ length: hi / 5 + 1 }, (_, k) => k * 5).map((t) => <g key={t}><line className="gl-grid" x1={m.l} x2={m.l + iw} y1={y(t)} y2={y(t)} /><text className="gl-tick" x={m.l - 8} y={y(t) + 4} textAnchor="end">{t}</text></g>)}
          {Array.from({ length: Math.ceil(total / 14) }, (_, k) => k * 14).filter((_, k) => iw > 460 || k % 2 === 0).map((k) => <text key={k} className="gl-tick" x={x(k)} y={m.t + ih + 20} textAnchor={k === 0 ? "start" : "middle"}>{date(k)}</text>)}
          <line className="gl-now" x1={x(n - 1)} x2={x(n - 1)} y1={m.t} y2={m.t + ih} />
          <text className="gl-note" x={x(n - 1) - 6} y={m.t + 10} textAnchor="end">Last observed day</text>
          <path className="gl-band is-fc" d={band(fx, [y(series[n - 1]), ...fc.map((f) => y(f.lower))], [y(series[n - 1]), ...fc.map((f) => y(f.upper))])} />
          <path className="gl-line gl-draw" pathLength={1} d={line(series.map((v, k) => [x(k), y(v)]))} />
          <path className="gl-line is-fc" d={line([[fx[0], y(series[n - 1])], ...fc.map((f, k): [number, number] => [fx[k + 1], y(f.mean)])])} />
          {i != null && tip ? <g><line className="gl-cross" x1={tip.x} x2={tip.x} y1={m.t} y2={m.t + ih} /><circle className={`gl-dot${i >= n ? " is-fc" : ""}`} cx={tip.x} cy={tip.y} r={4.5} /></g> : null}
        </svg>
        <Tip w={size.w} tip={tip} />
      </div>
      <p className="gl-reading" aria-live="polite">{tip ? `${tip.title}: ${tip.lines.join(", ")}. ` : ""}The model expects {Math.round(fc.reduce((t, f) => t + f.mean, 0))} requests over the next {h} days.{out.backtest ? ` Backtested from ${out.backtest.origins} earlier starting points, its mean absolute error was ${one(out.backtest.mae)} requests a day, against ${one(out.backtest.naiveMae)} for repeating the same weekday of the week before.` : ""}</p>
    </div>
  );
}

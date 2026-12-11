"use client";

/* ════════════════════════════════════════════════════════════════════
   The general models' results, drawn: a grid coloured by z-score, a
   density surface under its points, clusters on a scatter, a forecast
   with its interval band, an allocation per unit, sites and the demand
   they serve. Each figure has a legend, a hover readout on its marks and
   one sentence that states the result in words, which a screen reader
   hears in place of the drawing. `compact` gives the small version used
   beside a family in the library.

   Colour does one job per chart. Hot and cold are a red and blue pair
   around a neutral grey; density is one blue from light to dark;
   clusters and sites take a fixed categorical order and are also
   numbered, so identity never rests on colour alone.
   ════════════════════════════════════════════════════════════════════ */

import { useState, type CSSProperties, type ReactNode } from "react";
import type { DensityOut, HotspotOut, Point } from "@/lib/models/spatial";
import type { AbundanceOut, MeanOut, ProportionOut, ProportionVerdict } from "@/lib/models/estimation";
import type { DbscanOut, KmeansOut, XY } from "@/lib/models/clustering";
import type { ForecastOut } from "@/lib/models/forecasting";
import type { AllocOut, LocateOut, Site } from "@/lib/models/optimisation";
import { pc, Track } from "./outputs";
import "./models.css";

const n0 = (v: number) => Math.round(v).toLocaleString("en-GB");
const nf = (v: number, dp = 1) => v.toLocaleString("en-GB", { minimumFractionDigits: 0, maximumFractionDigits: dp });
const L = (v: string) => ({ "--at": v }) as CSSProperties;
const at = (v: number, lo: number, hi: number) => `${Math.max(0, Math.min(100, ((v - lo) / (hi - lo || 1)) * 100))}%`;

/** Categorical slots, in fixed order. A cluster or site keeps its slot whatever else changes. */
const SERIES = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
const slot = (i: number) => SERIES[i % SERIES.length];
/** One blue, light to dark, for magnitude. */
const BLUES = ["#cce3fd", "#9dc8f7", "#6aabf1", "#338ced", "#2370cd", "#1757ac", "#0e3d7e"];

function Fig({ kind, compact, children, say }: { kind: string; compact: boolean; children: ReactNode; say: string }) {
  return (
    <figure className={`ch ch-k-${kind}${compact ? " is-compact" : ""}`}>
      {children}
      {compact ? <figcaption className="sy-vh">{say}</figcaption> : <figcaption className="mo-say">{say}</figcaption>}
    </figure>
  );
}

function Key({ items }: { items: { label: ReactNode; swatch: CSSProperties; ring?: boolean }[] }) {
  return (
    <ul className="ch-key">
      {items.map((k, i) => <li key={i}><i style={k.swatch} className={k.ring ? "is-ring" : undefined} aria-hidden />{k.label}</li>)}
    </ul>
  );
}

/** A box fitted to points with a margin, and the functions that place a point in an SVG of the given size. */
function frame(points: XY[], w: number, h: number, pad = 0.08) {
  const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const span = Math.max(x1 - x0, y1 - y0, 1e-9);
  x0 -= span * pad; x1 += span * pad; y0 -= span * pad; y1 += span * pad;
  // One scale for both axes, so distance on the page is distance in the data.
  const k = Math.min(w / (x1 - x0), h / (y1 - y0));
  const ox = (w - k * (x1 - x0)) / 2, oy = (h - k * (y1 - y0)) / 2;
  return { x: (v: number) => ox + (v - x0) * k, y: (v: number) => h - oy - (v - y0) * k, k };
}

/* ── hotspots: the grid, coloured by z ───────────────────────────────── */
const pText = (p: number) => (p < 0.001 ? "p below 0.001" : `p ${p.toFixed(3)}`);
function zFill(z: number, band: string, threshold: number) {
  if (band === "none") return "#e6e3d8";
  const step = Math.abs(z) >= Math.max(3.29, threshold + 1.2) ? 2 : Math.abs(z) >= Math.max(2.58, threshold + 0.6) ? 1 : 0;
  return band === "hot" ? ["#f4a38f", "#e5654a", "#b8321c"][step] : ["#9dc8f7", "#519ced", "#1757ac"][step];
}
export function hotspotSentence(o: HotspotOut) {
  const top = o.cells.reduce((a, b) => (b.z > a.z ? b : a));
  return `${o.hot} of ${o.rows * o.cols} cells are significantly high and ${o.cold} significantly low at the ${pc(o.level, 1)} level${o.fdr ? ", after the false discovery rate correction" : ""}. The strongest is row ${top.row + 1}, column ${top.col + 1}, with z ${top.z.toFixed(2)}.`;
}
export function HotspotMap({ o, compact = false }: { o: HotspotOut; compact?: boolean }) {
  const S = 40, G = 2, showValues = !compact && o.rows * o.cols <= 240;
  const flagged = o.cells.filter((c) => c.band !== "none").sort((a, b) => Math.abs(b.z) - Math.abs(a.z));
  return (
    <Fig kind="cells" compact={compact} say={hotspotSentence(o)}>
      {compact ? null : (
        <p className="mo-vs">
          <span><b>{o.hot}</b> hot {o.hot === 1 ? "cell" : "cells"}</span>
          <span><b>{o.cold}</b> cold</span>
          <span>|z| at or above {Number.isFinite(o.threshold) ? o.threshold.toFixed(2) : "no cell passes"}</span>
        </p>
      )}
      <svg className="ch-svg" viewBox={`0 0 ${o.cols * S} ${o.rows * S}`} role="img" aria-label={`Grid of ${o.rows} rows and ${o.cols} columns coloured by Gi* z-score`} style={{ maxWidth: compact ? undefined : Math.max(280, o.cols * 56) }}>
        {o.cells.map((c) => {
          const fill = zFill(c.z, c.band, o.threshold), dark = fill === "#b8321c" || fill === "#1757ac";
          return (
            <g key={`${c.row}-${c.col}`}>
              <rect x={c.col * S + G / 2} y={c.row * S + G / 2} width={S - G} height={S - G} rx="3" fill={fill}>
                <title>{`Row ${c.row + 1}, column ${c.col + 1}: value ${nf(c.value, 2)}, z ${c.z.toFixed(2)}, ${pText(c.p)}${c.band === "none" ? "" : `, ${c.band}`}`}</title>
              </rect>
              {showValues ? <text x={c.col * S + S / 2} y={c.row * S + S / 2 + 4} textAnchor="middle" className={`ch-cell-t${dark ? " is-on-dark" : ""}`}>{nf(c.value, 1)}</text> : null}
            </g>
          );
        })}
      </svg>
      <Key items={[
        { label: "Significantly high", swatch: { background: "#e5654a" } },
        { label: "Significantly low", swatch: { background: "#519ced" } },
        { label: "No significant pattern", swatch: { background: "#e6e3d8" } },
      ]} />
      {compact || !flagged.length ? null : (
        <details className="ch-table">
          <summary>Flagged cells as a table</summary>
          <div className="ch-scroll" role="region" aria-label="Flagged cells" tabIndex={0}>
            <table>
              <thead><tr><th scope="col">Row</th><th scope="col">Column</th><th scope="col">Value</th><th scope="col">z</th><th scope="col">p</th><th scope="col">Band</th></tr></thead>
              <tbody>{flagged.map((c) => <tr key={`${c.row}-${c.col}`}><td>{c.row + 1}</td><td>{c.col + 1}</td><td>{nf(c.value, 2)}</td><td>{c.z.toFixed(2)}</td><td>{c.p < 0.001 ? "<0.001" : c.p.toFixed(3)}</td><td>{c.band === "hot" ? "High" : "Low"}</td></tr>)}</tbody>
            </table>
          </div>
        </details>
      )}
    </Fig>
  );
}

/* ── kernel density: the surface under its points ────────────────────── */
export function densitySentence(o: DensityOut) {
  return `Density from ${n0(o.n)} points with a bandwidth of ${nf(o.bandwidth, 2)}${o.chosen ? " from Scott's rule" : ""}. It peaks at x ${nf(o.peak.x, 2)}, y ${nf(o.peak.y, 2)}, and ${pc(o.mass, 0)} of the estimated density lies inside the grid.`;
}
export function DensityMap({ o, points, compact = false }: { o: DensityOut; points: Point[]; compact?: boolean }) {
  const W = o.cols * o.cell, H = o.rows * o.cell, k = 480 / W;
  const px = (x: number) => (x - o.x0) * k, py = (y: number) => (H - (y - o.y0)) * k;
  const c = o.cell * k;
  return (
    <Fig kind="density" compact={compact} say={densitySentence(o)}>
      <svg className="ch-svg" viewBox={`0 0 ${W * k} ${H * k}`} role="img" aria-label="Density surface with the input points drawn on it">
        <rect width={W * k} height={H * k} fill="#f3f1e9" />
        {o.grid.map((line, r) => line.map((d, j) => {
          const t = d / o.peak.density;
          if (t < 0.04) return null;
          return <rect key={`${r}-${j}`} x={j * c} y={(o.rows - 1 - r) * c} width={c + 0.4} height={c + 0.4} fill={BLUES[Math.min(BLUES.length - 1, Math.floor(t * BLUES.length))]} />;
        }))}
        {points.map((p, i) => <circle key={i} cx={px(p.x)} cy={py(p.y)} r={compact ? 3 : 3.2} className="ch-pt"><title>{`x ${nf(p.x, 2)}, y ${nf(p.y, 2)}`}</title></circle>)}
        <g transform={`translate(${px(o.peak.x)} ${py(o.peak.y)})`} className="ch-peak"><path d="M-8 0H8M0 -8V8" /><title>{`Peak density ${o.peak.density.toPrecision(3)} per unit area`}</title></g>
      </svg>
      <div className="ch-ramp" aria-hidden><span>Lower density</span><i style={{ background: `linear-gradient(90deg, ${BLUES.join(",")})` }} /><span>Higher</span></div>
      <Key items={[{ label: "Input point", swatch: { background: "#11243f", borderRadius: "50%" } }, { label: "Peak", swatch: { background: "linear-gradient(#fff,#fff) center/2px 100% no-repeat, linear-gradient(#fff,#fff) center/100% 2px no-repeat, #0e3d7e" } }]} />
    </Fig>
  );
}

/* ── a proportion per group, against the target ──────────────────────── */
const VERDICT: Record<ProportionVerdict, string> = { reached: "Target met", "not-reached": "Below target", uncertain: "Uncertain" };
const vClass = (v: ProportionVerdict | null) => (v === "reached" ? "is-reached" : v === "not-reached" ? "is-short" : v === "uncertain" ? "is-close" : "");
const chanceText = (v: number) => (v < 0.001 ? "under 0.1%" : v > 0.999 ? "over 99.9%" : pc(v));
export function proportionSentence(o: ProportionOut) {
  const pooled = `The pooled share is ${pc(o.pooled.p)}, with a ${pc(o.level, 0)} Wilson interval of ${pc(o.pooled.lower)} to ${pc(o.pooled.upper)}.`;
  return o.target === null ? pooled : `${o.reached} of ${o.rows.length} ${o.rows.length === 1 ? "group has" : "groups have"} an interval wholly at or above the ${pc(o.target, 0)} target. ${pooled}`;
}
export function ProportionRows({ o, compact = false }: { o: ProportionOut; compact?: boolean }) {
  const target = o.target ?? -1;
  return (
    <figure className={`mo-cov ch-prop${compact ? " is-compact" : ""}`}>
      <ul className="mo-rows">
        {o.rows.map((r) => (
          <li key={r.group} className={vClass(r.verdict)}>
            <b className="mo-rows-name">{r.group}</b>
            <Track v={r.p} lower={compact ? undefined : r.lower} upper={compact ? undefined : r.upper} target={target} />
            <span className="mo-rows-v"><b>{pc(r.p)}</b>{compact ? null : <small>{pc(r.lower)} to {pc(r.upper)}</small>}</span>
            {r.verdict ? <span className="mo-verdict"><i aria-hidden />{VERDICT[r.verdict]}</span> : <span className="mo-verdict is-quiet">No target set</span>}
            {compact ? null : (
              <span className="mo-rows-more">
                Beta interval {pc(r.betaLower)} to {pc(r.betaUpper)}
                {r.chance === null ? "" : ` · probability the target is met ${chanceText(r.chance)}`}
                {r.toTarget === null ? "" : r.toTarget > 0 ? ` · ${n0(r.toTarget)} more needed` : " · none more needed"}
              </span>
            )}
          </li>
        ))}
        {compact ? null : (
          <li className="is-pooled">
            <b className="mo-rows-name">All groups</b>
            <Track v={o.pooled.p} lower={o.pooled.lower} upper={o.pooled.upper} target={target} />
            <span className="mo-rows-v"><b>{pc(o.pooled.p)}</b><small>{pc(o.pooled.lower)} to {pc(o.pooled.upper)}</small></span>
            <span className="mo-verdict is-quiet">Pooled</span>
          </li>
        )}
      </ul>
      <p className="mo-key" aria-hidden>{o.target === null ? null : <><i className="mo-key-target" />Target {pc(o.target, 0)}</>}{compact ? null : <><i className="mo-key-band" />{pc(o.level, 0)} Wilson interval</>}</p>
      {compact ? <figcaption className="sy-vh">{proportionSentence(o)}</figcaption> : <figcaption className="mo-say">{proportionSentence(o)}</figcaption>}
    </figure>
  );
}

/* ── an estimate on a number line ────────────────────────────────────── */
function ticksFor(lo: number, hi: number, want: number) {
  const raw = (hi - lo) / want, mag = 10 ** Math.floor(Math.log10(raw || 1)), step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? mag * 10;
  const out: number[] = [];
  for (let t = Math.ceil(lo / step) * step; t <= hi + step * 1e-9; t += step) out.push(Number(t.toPrecision(12)));
  return { ticks: out, step };
}
export function abundanceSentence(o: AbundanceOut) {
  return `The estimated population is ${n0(o.estimate)}, with a ${pc(o.level, 0)} interval of ${n0(o.lower)} to ${n0(o.upper)}. ${n0(o.known)} distinct units appear in the two samples${o.lincolnPetersen === null ? "" : `, and the uncorrected Lincoln-Petersen estimate is ${n0(o.lincolnPetersen)}`}.`;
}
export function AbundanceLine({ o, compact = false }: { o: AbundanceOut; compact?: boolean }) {
  const { ticks } = ticksFor(Math.min(o.known, o.lower) * 0.92, o.upper * 1.05, compact ? 4 : 7);
  const lo = Math.min(ticks[0], Math.min(o.known, o.lower) * 0.92), hi = Math.max(ticks.at(-1)!, o.upper * 1.05);
  return (
    <figure className={`mo-pop${compact ? " is-compact" : ""}`}>
      <p className="mo-big"><b>{n0(o.estimate)}</b> <span>estimated population</span></p>
      <p className="mo-sub">{pc(o.level, 0)} interval {n0(o.lower)} to {n0(o.upper)} · standard error {nf(o.se)}</p>
      <div className="mo-line" aria-hidden>
        <i className="mo-line-axis" />
        <i className="mo-line-band" style={{ left: at(o.lower, lo, hi), width: `calc(${at(o.upper, lo, hi)} - ${at(o.lower, lo, hi)})` }} />
        <i className="mo-line-known" style={L(at(o.known, lo, hi))}><em>{n0(o.known)} seen in the samples</em></i>
        <i className="mo-line-dot" style={L(at(o.estimate, lo, hi))} />
        {ticks.map((t) => <span key={t} className="mo-line-tick" style={L(at(t, lo, hi))}>{n0(t)}</span>)}
      </div>
      {compact ? null : <figcaption className="mo-say">{abundanceSentence(o)}</figcaption>}
    </figure>
  );
}

/* ── a mean: the values, and two intervals for their mean ────────────── */
export function meanSentence(o: MeanOut) {
  return `The mean of ${n0(o.n)} values is ${nf(o.mean, 2)} and the median ${nf(o.median, 2)}. The ${pc(o.level, 0)} t interval is ${nf(o.t.lower, 2)} to ${nf(o.t.upper, 2)}; the bootstrap interval from ${n0(o.resamples)} resamples is ${nf(o.bootstrap.lower, 2)} to ${nf(o.bootstrap.upper, 2)}.`;
}
export function MeanView({ o, values, compact = false }: { o: MeanOut; values: number[]; compact?: boolean }) {
  const min = Math.min(...values, o.t.lower), max = Math.max(...values, o.t.upper);
  const { ticks } = ticksFor(min, max, 6);
  const lo = Math.min(min, ticks[0]) - (max - min) * 0.03, hi = Math.max(max, ticks.at(-1)!) + (max - min) * 0.03;
  const W = 600, x = (v: number) => 10 + ((v - lo) / (hi - lo || 1)) * (W - 20);
  const shown = values.length > 400 ? values.filter((_, i) => i % Math.ceil(values.length / 400) === 0) : values;
  return (
    <Fig kind="mean" compact={compact} say={meanSentence(o)}>
      <p className="mo-big"><b>{nf(o.mean, 2)}</b> <span>mean of {n0(o.n)} values · standard deviation {nf(o.sd, 2)}</span></p>
      <svg className="ch-svg" viewBox={`0 0 ${W} 150`} role="img" aria-label="The values on an axis, with the t interval and the bootstrap interval for their mean">
        <line x1="10" x2={W - 10} y1="112" y2="112" className="ch-axis" />
        {ticks.map((t) => <g key={t}><line x1={x(t)} x2={x(t)} y1="112" y2="117" className="ch-axis" /><text x={x(t)} y="132" textAnchor="middle" className="ch-tick">{nf(t, 2)}</text></g>)}
        {shown.map((v, i) => <circle key={i} cx={x(v)} cy="98" r="4" className="ch-val"><title>{nf(v, 3)}</title></circle>)}
        <line x1={x(o.median)} x2={x(o.median)} y1="86" y2="112" className="ch-median"><title>{`Median ${nf(o.median, 2)}`}</title></line>
        <g><rect x={x(o.t.lower)} y="26" width={Math.max(1, x(o.t.upper) - x(o.t.lower))} height="10" rx="3" fill={SERIES[0]}><title>{`t interval ${nf(o.t.lower, 2)} to ${nf(o.t.upper, 2)}`}</title></rect><text x={x(o.t.upper) + 8} y="35" className="ch-lab">t</text></g>
        <g><rect x={x(o.bootstrap.lower)} y="50" width={Math.max(1, x(o.bootstrap.upper) - x(o.bootstrap.lower))} height="10" rx="3" fill={SERIES[1]}><title>{`Bootstrap interval ${nf(o.bootstrap.lower, 2)} to ${nf(o.bootstrap.upper, 2)}`}</title></rect><text x={x(o.bootstrap.upper) + 8} y="59" className="ch-lab">Bootstrap</text></g>
        <line x1={x(o.mean)} x2={x(o.mean)} y1="16" y2="112" className="ch-mean" /><text x={x(o.mean)} y="11" textAnchor="middle" className="ch-lab">Mean</text>
      </svg>
      <Key items={[
        { label: `t interval ${nf(o.t.lower, 2)} to ${nf(o.t.upper, 2)}`, swatch: { background: SERIES[0] } },
        { label: `Bootstrap interval ${nf(o.bootstrap.lower, 2)} to ${nf(o.bootstrap.upper, 2)}`, swatch: { background: SERIES[1] } },
        { label: "One value", swatch: { background: "rgba(17,36,63,0.35)", borderRadius: "50%" } },
        { label: `Median ${nf(o.median, 2)}`, swatch: { background: "linear-gradient(90deg, transparent 5px, #11243f 5px 7px, transparent 7px)" } },
      ]} />
    </Fig>
  );
}

/* ── clusters on a scatter ───────────────────────────────────────────── */
function Scatter({ points, labels, centres, compact, label, core }: { points: XY[]; labels: number[]; centres: { x: number; y: number; n: number }[]; compact: boolean; label: string; core?: boolean[] }) {
  const W = 480, H = compact ? 300 : 360, f = frame(points, W, H);
  return (
    <svg className="ch-svg ch-plot" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <rect width={W} height={H} rx="4" className="ch-plot-bg" />
      {points.map((p, i) => labels[i] < 0
        ? <circle key={i} cx={f.x(p.x)} cy={f.y(p.y)} r="4" className="ch-noise"><title>{`x ${nf(p.x, 2)}, y ${nf(p.y, 2)}: noise`}</title></circle>
        : <circle key={i} cx={f.x(p.x)} cy={f.y(p.y)} r={core && !core[i] ? 3.6 : 5} fill={slot(labels[i])} className="ch-dot"><title>{`x ${nf(p.x, 2)}, y ${nf(p.y, 2)}: cluster ${labels[i] + 1}${core ? (core[i] ? ", core point" : ", border point") : ""}`}</title></circle>)}
      {centres.map((c, i) => (
        <g key={i} transform={`translate(${f.x(c.x)} ${f.y(c.y)})`} className="ch-centre">
          <circle r="11" /><text y="4" textAnchor="middle">{i + 1}</text>
          <title>{`Cluster ${i + 1}: ${c.n} points, centre x ${nf(c.x, 2)}, y ${nf(c.y, 2)}`}</title>
        </g>
      ))}
    </svg>
  );
}
export function dbscanSentence(o: DbscanOut) {
  const n = o.labels.length;
  return `${o.clusters.length} ${o.clusters.length === 1 ? "cluster" : "clusters"} found among ${n0(n)} points with a radius of ${nf(o.eps, 2)} and a minimum of ${o.minPoints}. ${o.noise} ${o.noise === 1 ? "point is" : "points are"} noise${o.clusters.length ? `; cluster sizes are ${o.clusters.map((c) => c.size).join(", ")}` : ""}.`;
}
export function DbscanView({ o, points, compact = false }: { o: DbscanOut; points: XY[]; compact?: boolean }) {
  return (
    <Fig kind="scatter" compact={compact} say={dbscanSentence(o)}>
      {compact ? null : <p className="mo-vs"><span><b>{o.clusters.length}</b> {o.clusters.length === 1 ? "cluster" : "clusters"}</span><span><b>{o.noise}</b> noise {o.noise === 1 ? "point" : "points"}</span></p>}
      <Scatter points={points} labels={o.labels} core={o.core} compact={compact} centres={o.clusters.map((c) => ({ x: c.cx, y: c.cy, n: c.size }))} label={`Scatter of ${points.length} points coloured by cluster, noise points drawn hollow`} />
      <Key items={[
        ...o.clusters.slice(0, 8).map((c) => ({ label: `Cluster ${c.id + 1}, ${c.size} points`, swatch: { background: slot(c.id), borderRadius: "50%" } })),
        { label: `Noise, ${o.noise}`, swatch: { borderRadius: "50%" }, ring: true },
      ]} />
    </Fig>
  );
}
export function kmeansSentence(o: KmeansOut) {
  const best = o.scan.length ? o.scan.reduce((a, b) => (b.silhouette > a.silhouette ? b : a)) : null;
  return `${o.k} clusters of ${o.centres.map((c) => c.size).join(", ")} points, with a mean silhouette of ${o.silhouette.toFixed(2)} and a within-cluster sum of squares of ${nf(o.inertia, 1)}.${best ? ` Across k from 2 to ${o.scan.at(-1)!.k} the silhouette is highest at k = ${best.k} (${best.silhouette.toFixed(2)}).` : ""}`;
}
export function KmeansView({ o, points, compact = false }: { o: KmeansOut; points: XY[]; compact?: boolean }) {
  const top = Math.max(0.01, ...o.scan.map((s) => s.silhouette));
  return (
    <Fig kind="scatter" compact={compact} say={kmeansSentence(o)}>
      {compact ? null : <p className="mo-vs"><span><b>{o.silhouette.toFixed(2)}</b> mean silhouette at k = {o.k}</span><span>{o.iterations} {o.iterations === 1 ? "iteration" : "iterations"} to converge</span></p>}
      <Scatter points={points} labels={o.labels} compact={compact} centres={o.centres.map((c) => ({ x: c.x, y: c.y, n: c.size }))} label={`Scatter of ${points.length} points coloured by cluster, with each cluster centre numbered`} />
      <Key items={o.centres.slice(0, 8).map((c, i) => ({ label: `Cluster ${i + 1}, ${c.size} points`, swatch: { background: slot(i), borderRadius: "50%" } }))} />
      {compact || !o.scan.length ? null : (
        <div className="ch-scan">
          <p className="ch-scan-h">Mean silhouette by number of clusters</p>
          <ul>
            {o.scan.map((s) => (
              <li key={s.k} className={s.k === o.k ? "is-on" : undefined}>
                <span>k = {s.k}</span>
                <i aria-hidden><b style={{ width: `${Math.max(0, s.silhouette / top) * 100}%` }} /></i>
                <em>{s.silhouette.toFixed(2)}</em>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Fig>
  );
}

/* ── a forecast: history, forecast and interval band ─────────────────── */
export function forecastSentence(o: ForecastOut) {
  const f = o.forecast, last = f.at(-1)!;
  const bt = o.backtest;
  return `${o.method === "holt" ? "Holt's linear trend" : `Additive Holt-Winters with a season of ${o.period}`} forecasts ${nf(f[0].mean, 1)} for the next step and ${nf(last.mean, 1)} at step ${last.step}, with a ${pc(o.level, 0)} interval of ${nf(last.lower, 1)} to ${nf(last.upper, 1)} there.${bt ? ` In a rolling-origin backtest over ${bt.origins} origins the mean absolute error was ${nf(bt.mae, 1)}${bt.mape === null ? "" : `, or ${pc(bt.mape)}`}, against ${nf(bt.naiveMae, 1)} for the naive forecast.` : " The series is too short for a backtest."}`;
}
export function ForecastChart({ o, series, compact = false }: { o: ForecastOut; series: number[]; compact?: boolean }) {
  const [hover, setHover] = useState<number | null>(null);
  const n = series.length, H = o.forecast.length, total = n + H;
  const W = 640, Ht = compact ? 240 : 300, m = { l: 60, r: 14, t: 16, b: 34 };
  const all = [...series, ...o.forecast.flatMap((f) => [f.lower, f.upper])];
  const { ticks } = ticksFor(Math.min(...all), Math.max(...all), 4);
  const y0 = Math.min(ticks[0], Math.min(...all)), y1 = Math.max(ticks.at(-1)!, Math.max(...all));
  const x = (i: number) => m.l + (i / Math.max(1, total - 1)) * (W - m.l - m.r);
  const y = (v: number) => Ht - m.b - ((v - y0) / (y1 - y0 || 1)) * (Ht - m.t - m.b);
  const path = (vs: number[], from: number) => vs.map((v, i) => `${i ? "L" : "M"}${x(from + i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  const fc = [series[n - 1], ...o.forecast.map((f) => f.mean)];
  const band = `${o.forecast.map((f, i) => `${i ? "L" : "M"}${x(n + i).toFixed(1)} ${y(f.upper).toFixed(1)}`).join("")}${[...o.forecast].reverse().map((f, i) => `L${x(n + H - 1 - i).toFixed(1)} ${y(f.lower).toFixed(1)}`).join("")}Z`;
  const step = o.period > 1 ? o.period * Math.max(1, Math.ceil(total / o.period / 8)) : Math.max(1, Math.ceil(total / 8 / 5) * 5);
  const xt: number[] = [];
  for (let i = 0; i < total; i += step) xt.push(i);
  const hv = hover === null ? null : hover < n ? { v: series[hover], f: null } : { v: o.forecast[hover - n].mean, f: o.forecast[hover - n] };
  const move = (e: React.PointerEvent<SVGRectElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - box.left) / box.width) * (total - 1));
    setHover(Math.max(0, Math.min(total - 1, i)));
  };
  const bt = o.backtest;
  return (
    <Fig kind="line" compact={compact} say={forecastSentence(o)}>
      {compact || !bt ? null : (
        <p className="mo-vs">
          <span><b>{nf(bt.mae, 1)}</b> backtest MAE</span>
          {bt.mape === null ? null : <span><b>{pc(bt.mape)}</b> MAPE</span>}
          <span><b>{nf(bt.naiveMae, 1)}</b> naive MAE</span>
        </p>
      )}
      <div className="ch-hold">
        <svg className="ch-svg" viewBox={`0 0 ${W} ${Ht}`} role="img" aria-label={`Line chart of ${n} observed values followed by ${H} forecast steps with a ${pc(o.level, 0)} prediction interval`}>
          {ticks.map((t) => <g key={t}><line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} className="ch-grid" /><text x={m.l - 8} y={y(t) + 4} textAnchor="end" className="ch-tick">{nf(t, 2)}</text></g>)}
          {xt.map((i) => <text key={i} x={x(i)} y={Ht - 8} textAnchor="middle" className="ch-tick">{i + 1}</text>)}
          <line x1={x(n - 0.5)} x2={x(n - 0.5)} y1={m.t} y2={Ht - m.b} className="ch-now" />
          <path d={band} className="ch-band" />
          <path d={path(series, 0)} className="ch-hist" />
          <path d={path(fc, n - 1)} className="ch-fc" />
          {compact ? null : <><text x={x(n - 0.5) - 8} y={m.t + 10} textAnchor="end" className="ch-lab">Observed</text><text x={x(n - 0.5) + 8} y={m.t + 10} className="ch-lab">Forecast</text></>}
          {hover !== null && hv ? <g><line x1={x(hover)} x2={x(hover)} y1={m.t} y2={Ht - m.b} className="ch-cross" /><circle cx={x(hover)} cy={y(hv.v)} r="4.5" className={hv.f ? "ch-mark is-fc" : "ch-mark"} /></g> : null}
          <rect x={m.l} y={m.t} width={W - m.l - m.r} height={Ht - m.t - m.b} fill="transparent" onPointerMove={move} onPointerLeave={() => setHover(null)} />
        </svg>
        {hover !== null && hv ? (
          <p className="ch-tip" style={{ left: `${(x(hover) / W) * 100}%` }} data-side={hover > total / 2 ? "left" : "right"}>
            <b>Step {hover + 1}</b>
            {hv.f ? <>Forecast {nf(hv.f.mean, 1)}<br />{pc(o.level, 0)} interval {nf(hv.f.lower, 1)} to {nf(hv.f.upper, 1)}</> : <>Observed {nf(hv.v, 2)}<br />Fitted {nf(o.fitted[hover], 1)}</>}
          </p>
        ) : null}
      </div>
      <Key items={[
        { label: "Observed", swatch: { background: "#11243f", height: 2 } },
        { label: "Forecast", swatch: { background: SERIES[0], height: 2 } },
        { label: `${pc(o.level, 0)} prediction interval`, swatch: { background: "rgba(37,125,224,0.22)" } },
      ]} />
      {compact ? null : (
        <>
          <p className="ch-params">
            alpha {o.params.alpha} · beta {o.params.beta}{o.params.gamma === null ? "" : ` · gamma ${o.params.gamma}`} · one-step error standard deviation {nf(o.sigma, 2)}
            {bt ? ` · backtest: ${bt.origins} origins, ${bt.horizon} steps ahead each` : ""}
          </p>
          <details className="ch-table">
            <summary>Forecast as a table</summary>
            <div className="ch-scroll" role="region" aria-label="Forecast values" tabIndex={0}>
              <table>
                <thead><tr><th scope="col">Step</th><th scope="col">Forecast</th><th scope="col">Lower</th><th scope="col">Upper</th></tr></thead>
                <tbody>{o.forecast.map((f) => <tr key={f.step}><td>{n + f.step}</td><td>{nf(f.mean, 1)}</td><td>{nf(f.lower, 1)}</td><td>{nf(f.upper, 1)}</td></tr>)}</tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </Fig>
  );
}

/* ── an allocation: budget per unit and the share it buys ────────────── */
export function allocationSentence(o: AllocOut) {
  return `With a budget of ${n0(o.budget)}, ${o.reaching} of ${o.rows.length} units reach ${pc(o.target, 0)}; a split in proportion to size reaches ${o.baseline.reaching}. ${n0(o.used)} of the budget is used, completing ${n0(o.items)} items.`;
}
export function AllocationRows({ o, compact = false }: { o: AllocOut; compact?: boolean }) {
  const most = Math.max(1, ...o.rows.map((r) => r.effort));
  return (
    <figure className={`mo-plan${compact ? " is-compact" : ""}`}>
      <p className="mo-vs">
        <span><b>{o.reaching}</b> of {o.rows.length} units reach {pc(o.target, 0)} with this allocation</span>
        <span><b>{o.baseline.reaching}</b> of {o.rows.length} under a proportional split</span>
      </p>
      {compact ? null : (
        <ul className="mo-rows is-plan">
          {o.rows.map((r) => (
            <li key={r.unit} className={r.reaches ? "is-reached" : "is-short"}>
              <b className="mo-rows-name">{r.unit}</b>
              <span className="mo-days" aria-hidden><i style={{ width: `${(r.effort / most) * 100}%` }} /></span>
              <span className="mo-rows-v"><b>{r.effort}</b><small>of budget</small></span>
              <Track v={r.after} from={r.before} target={o.target} />
              <span className="mo-rows-v is-cov"><b>{pc(r.before, 0)} to {pc(r.after, 0)}</b><small>{r.reaches ? "Reaches target" : `Needs ${r.needed} in all`}</small></span>
            </li>
          ))}
        </ul>
      )}
      {compact ? null : <p className="mo-key" aria-hidden><i className="mo-key-target" />Target {pc(o.target, 0)}</p>}
      {compact ? <figcaption className="sy-vh">{allocationSentence(o)}</figcaption> : <figcaption className="mo-say">{allocationSentence(o)}</figcaption>}
    </figure>
  );
}

/* ── facility location: sites, and the demand each serves ────────────── */
export function locateSentence(o: LocateOut) {
  return `${o.chosen.length} ${o.chosen.length === 1 ? "site" : "sites"} chosen: ${o.chosen.map((c) => c.id).join(", ")}. Demand travels a weighted mean distance of ${nf(o.meanDistance, 2)} and at most ${nf(o.maxDistance, 2)}. The greedy pass gave ${nf(o.steps.at(-1)!.meanDistance, 2)}${o.swaps ? ` and ${o.swaps} ${o.swaps === 1 ? "swap" : "swaps"} improved it` : " and no swap improved it"}.`;
}
export function FacilityMap({ o, demand, candidates, compact = false }: { o: LocateOut; demand: Site[]; candidates?: Site[]; compact?: boolean }) {
  const W = 480, H = compact ? 300 : 360;
  const f = frame([...demand, ...(candidates ?? []), ...o.chosen], W, H);
  const wmax = Math.max(...demand.map((d) => d.weight ?? 1));
  const unused = (candidates ?? []).filter((c) => !o.chosen.some((s) => s.x === c.x && s.y === c.y));
  return (
    <Fig kind="scatter" compact={compact} say={locateSentence(o)}>
      {compact ? null : <p className="mo-vs"><span><b>{nf(o.meanDistance, 2)}</b> weighted mean distance</span><span><b>{nf(o.maxDistance, 2)}</b> longest</span></p>}
      <svg className="ch-svg ch-plot" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Map of ${demand.length} demand points, each joined to the nearest of ${o.chosen.length} chosen sites`}>
        <rect width={W} height={H} rx="4" className="ch-plot-bg" />
        {demand.map((d, j) => { const s = o.chosen[o.assignment[j]]; return <line key={j} x1={f.x(d.x)} y1={f.y(d.y)} x2={f.x(s.x)} y2={f.y(s.y)} stroke={slot(o.assignment[j])} className="ch-link" />; })}
        {unused.map((c, i) => <rect key={i} x={f.x(c.x) - 4} y={f.y(c.y) - 4} width="8" height="8" className="ch-cand"><title>{`Candidate site ${c.id ?? ""} at x ${nf(c.x, 2)}, y ${nf(c.y, 2)}, not chosen`}</title></rect>)}
        {demand.map((d, j) => <circle key={j} cx={f.x(d.x)} cy={f.y(d.y)} r={3 + 5 * Math.sqrt((d.weight ?? 1) / wmax)} fill={slot(o.assignment[j])} className="ch-dot"><title>{`Demand ${d.id ?? j + 1}: weight ${nf(d.weight ?? 1, 2)}, served by ${o.chosen[o.assignment[j]].id}`}</title></circle>)}
        {o.chosen.map((s, i) => (
          <g key={i} transform={`translate(${f.x(s.x)} ${f.y(s.y)})`} className="ch-site">
            <rect x="-10" y="-10" width="20" height="20" rx="3" /><text y="4" textAnchor="middle">{i + 1}</text>
            <title>{`Site ${i + 1} (${s.id}): serves ${s.served} points, load ${nf(s.load, 1)}`}</title>
          </g>
        ))}
      </svg>
      <Key items={[
        ...o.chosen.slice(0, 8).map((s, i) => ({ label: `Site ${i + 1}: ${s.served} points, load ${nf(s.load, 0)}`, swatch: { background: slot(i), borderRadius: "50%" } })),
        { label: "Chosen site", swatch: { background: "#11243f", borderRadius: 2 } },
      ]} />
      {compact ? null : <p className="ch-params">Circle area follows demand weight. Mean distance as sites were added: {o.steps.map((s) => `${s.p}: ${nf(s.meanDistance, 2)}`).join(" · ")}.</p>}
    </Fig>
  );
}

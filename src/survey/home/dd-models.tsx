"use client";

/* ════════════════════════════════════════════════════════════════════
   Scientific models: choose a dataset, apply a model from the library,
   adjust its parameters and read the result. Every run is the registry's
   own code. The livestock forecast runs on FAOSTAT figures; the report
   clusters and the population estimate run on labelled samples.
   ════════════════════════════════════════════════════════════════════ */

import { useEffect, useMemo, useState } from "react";
import { getModel, runModel } from "@/lib/models/registry";
import type { ForecastOut } from "@/lib/models/forecasting";
import type { DbscanOut, KmeansOut, XY } from "@/lib/models/clustering";
import type { AbundanceOut } from "@/lib/models/estimation";
import { AbundanceLine, DbscanView, KmeansView } from "../models/charts";
import { SPECIES, fmt, fmtShort, type Livestock, type Species } from "./explorer-data";
import "../models/models.css";

type DsId = "livestock" | "reports" | "survey";
const DATASETS: { id: DsId; name: string; note: string; models: { id: string; name: string }[] }[] = [
  { id: "livestock", name: "Livestock head count by country", note: "FAOSTAT, FAO. Public, 2005 to 2024.", models: [{ id: "holt-winters", name: "Exponential smoothing forecast" }] },
  { id: "reports", name: "Disease reports, located", note: "Sample. Positions in kilometres on a survey grid.", models: [{ id: "dbscan", name: "Density-based clustering" }, { id: "kmeans-silhouette", name: "k-means clustering" }] },
  { id: "survey", name: "Mark and resight survey", note: "Sample. Two counts of one population.", models: [{ id: "abundance-capture-recapture", name: "Population estimate" }] },
];
const COUNTRIES: [string, string][] = [["356", "India"], ["076", "Brazil"], ["156", "China, mainland"], ["840", "United States"], ["231", "Ethiopia"], ["566", "Nigeria"], ["404", "Kenya"], ["524", "Nepal"], ["360", "Indonesia"], ["250", "France"]];

function Slider({ label, value, min, max, step = 1, show, onChange }: { label: string; value: number; min: number; max: number; step?: number; show?: string; onChange: (v: number) => void }) {
  return (
    <label className="dd-slider">
      <span>{label}<output>{show ?? value}</output></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

/* The forecast, drawn against years: history, the forecast and its interval. */
function YearForecast({ o, years, series, unit }: { o: ForecastOut; years: number[]; series: number[]; unit: string }) {
  const W = 640, H = 270, m = { l: 54, r: 16, t: 14, b: 30 };
  const all = [...series, ...o.forecast.flatMap((f) => [f.lower, f.upper])];
  const lo = Math.min(...all) * 0.96, hi = Math.max(...all) * 1.03;
  const n = series.length, total = n + o.forecast.length;
  const x = (i: number) => m.l + (i / (total - 1)) * (W - m.l - m.r);
  const y = (v: number) => H - m.b - ((v - lo) / (hi - lo || 1)) * (H - m.t - m.b);
  const ticks = Array.from({ length: 4 }, (_, i) => lo + ((hi - lo) * (i + 0.5)) / 4);
  const last = years.at(-1)!;
  const band = [...o.forecast.map((f, i) => `${x(n + i)},${y(f.upper)}`), ...[...o.forecast].reverse().map((f, i) => `${x(n + o.forecast.length - 1 - i)},${y(f.lower)}`)];
  return (
    <svg className="dd-fc" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${unit}: history from ${years[0]} to ${last}, and a forecast to ${last + o.forecast.length}.`}>
      {ticks.map((t) => <g key={t}><line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} className="dd-fc-grid" /><text x={m.l - 8} y={y(t) + 4} textAnchor="end">{fmtShort(t)}</text></g>)}
      {[0, Math.floor((n - 1) / 2), n - 1, total - 1].map((i) => <text key={i} x={x(i)} y={H - 8} textAnchor="middle">{years[0] + i}</text>)}
      <line x1={x(n - 1)} x2={x(n - 1)} y1={m.t} y2={H - m.b} className="dd-fc-now" />
      <polygon points={[`${x(n - 1)},${y(series[n - 1])}`, ...band].join(" ")} className="dd-fc-band" />
      <polyline points={series.map((v, i) => `${x(i)},${y(v)}`).join(" ")} className="dd-fc-hist" />
      <polyline points={[[n - 1, series[n - 1]], ...o.forecast.map((f, i) => [n + i, f.mean])].map(([i, v]) => `${x(i)},${y(v)}`).join(" ")} className="dd-fc-mean" />
      {series.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r={2.4} className="dd-fc-pt" />)}
    </svg>
  );
}

export function Models({ near }: { near: boolean }) {
  const [ds, setDs] = useState<DsId>("livestock");
  const [model, setModel] = useState("holt-winters");
  const [data, setData] = useState<Livestock | null>(null);
  const [country, setCountry] = useState("356");
  const [sp, setSp] = useState<Species>("cattle");
  const [horizon, setHorizon] = useState(6);
  const [level, setLevel] = useState(0.9);
  const [eps, setEps] = useState(0.9);
  const [minPts, setMinPts] = useState(4);
  const [k, setK] = useState(3);
  const [cap, setCap] = useState({ marked: 412, caught: 380, recaptured: 96 });

  useEffect(() => {
    if (!near || data) return;
    let gone = false;
    fetch("/data/one-health/livestock.json").then((r) => r.json()).then((d: Livestock) => { if (!gone) setData(d); }).catch(() => {});
    return () => { gone = true; };
  }, [near, data]);

  const pick = (id: DsId) => { setDs(id); setModel(DATASETS.find((d) => d.id === id)!.models[0].id); };
  const dset = DATASETS.find((d) => d.id === ds)!;
  const spec = getModel(model);
  const points = useMemo(() => ((getModel("dbscan")?.example as { points: XY[] } | null)?.points ?? []), []);

  const result = useMemo(() => {
    if (!spec) return null;
    if (ds === "livestock") {
      if (!data) return null;
      const s = data.c[country]?.[sp];
      if (!s) return { missing: true as const };
      // The longest run of years with a figure, ending at the last year: a forecast needs an unbroken series.
      let i0 = s[0].length - 1;
      while (i0 > 0 && s[0][i0 - 1] != null) i0--;
      const series = s[0].slice(i0) as number[];
      if (series.length < 6 || series.some((v) => v == null)) return { missing: true as const };
      const r = runModel(spec, { series, horizon, period: 0, level });
      return r.ok ? { kind: "fc" as const, o: r.output as ForecastOut, series, years: data.years.slice(i0), version: r.version } : null;
    }
    if (ds === "reports") {
      const r = model === "dbscan" ? runModel(spec, { points, eps, minPoints: minPts }) : runModel(spec, { points, k, seed: 7 });
      return r.ok ? { kind: (model === "dbscan" ? "dbscan" : "kmeans") as "dbscan" | "kmeans", o: r.output as DbscanOut & KmeansOut, version: r.version } : null;
    }
    const r = runModel(spec, { ...cap, recaptured: Math.min(cap.recaptured, cap.marked, cap.caught), level: 0.95 });
    return r.ok ? { kind: "abundance" as const, o: r.output as AbundanceOut, version: r.version } : null;
  }, [spec, ds, data, country, sp, horizon, level, model, points, eps, minPts, k, cap]);

  const spLabel = SPECIES.find((s) => s.id === sp)?.label ?? sp;
  const cName = COUNTRIES.find(([m]) => m === country)?.[1] ?? "";

  return (
    <div className="dd-mod">
      <ol className="dd-flow">
        <li>
          <span className="dd-flow-n">1</span>
          <label><span>Dataset</span>
            <select value={ds} onChange={(e) => pick(e.target.value as DsId)}>{DATASETS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
          </label>
          <em>{dset.note}</em>
        </li>
        <li>
          <span className="dd-flow-n">2</span>
          <label><span>Model</span>
            <select value={model} onChange={(e) => setModel(e.target.value)}>{dset.models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
          </label>
          <em>{spec?.method.name.split(";")[0]}</em>
        </li>
        <li className="dd-flow-p">
          <span className="dd-flow-n">3</span>
          <div className="dd-params">
            {ds === "livestock" ? (
              <>
                <div className="dd-two">
                  <label className="dd-sel"><span>Country</span><select value={country} onChange={(e) => setCountry(e.target.value)}>{COUNTRIES.map(([m, n]) => <option key={m} value={m}>{n}</option>)}</select></label>
                  <label className="dd-sel"><span>Species</span><select value={sp} onChange={(e) => setSp(e.target.value as Species)}>{SPECIES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
                </div>
                <div className="dd-two">
                  <Slider label="Years ahead" value={horizon} min={1} max={8} onChange={setHorizon} />
                  <Slider label="Interval" value={level} min={0.8} max={0.95} step={0.05} show={`${Math.round(level * 100)}%`} onChange={setLevel} />
                </div>
              </>
            ) : ds === "reports" ? (
              model === "dbscan" ? (
                <div className="dd-two">
                  <Slider label="Radius" value={eps} min={0.3} max={2} step={0.1} show={`${eps.toFixed(1)} km`} onChange={setEps} />
                  <Slider label="Minimum reports" value={minPts} min={2} max={10} onChange={setMinPts} />
                </div>
              ) : <Slider label="Clusters" value={k} min={2} max={6} onChange={setK} />
            ) : (
              <div className="dd-three">
                <Slider label="First count" value={cap.marked} min={100} max={800} step={4} onChange={(v) => setCap((c) => ({ ...c, marked: v }))} />
                <Slider label="Second count" value={cap.caught} min={100} max={800} step={4} onChange={(v) => setCap((c) => ({ ...c, caught: v }))} />
                <Slider label="Seen in both" value={cap.recaptured} min={10} max={300} onChange={(v) => setCap((c) => ({ ...c, recaptured: v }))} />
              </div>
            )}
          </div>
        </li>
      </ol>

      <div className="dd-out" aria-live="polite">
        {!result ? <p className="dd-wait">{ds === "livestock" ? "Loading FAOSTAT figures." : "This combination did not run."}</p>
          : "missing" in result ? <p className="dd-wait">FAOSTAT has no unbroken {spLabel.toLowerCase()} series for {cName}. Choose another species or country. A gap is not shown as zero.</p>
          : result.kind === "fc" ? (
            <>
              <p className="dd-out-h"><b>{spLabel}, {cName}</b> {fmt(Math.round(result.o.forecast.at(-1)!.mean))} head forecast for {result.years.at(-1)! + horizon}, {Math.round(level * 100)}% interval {fmt(Math.round(result.o.forecast.at(-1)!.lower))} to {fmt(Math.round(result.o.forecast.at(-1)!.upper))}.</p>
              <YearForecast o={result.o} years={result.years} series={result.series} unit={`${spLabel}, ${cName}`} />
              {result.o.backtest ? <p className="dd-out-f">On its own history, this method was off by {fmt(Math.round(result.o.backtest.mae))} head a year on average, against {fmt(Math.round(result.o.backtest.naiveMae))} for repeating the last figure.</p> : null}
            </>
          ) : result.kind === "dbscan" ? <DbscanView o={result.o} points={points} compact />
          : result.kind === "kmeans" ? <KmeansView o={result.o} points={points} compact />
          : result.kind === "abundance" ? <AbundanceLine o={result.o} /> : null}
        {spec ? <p className="dd-out-v">{spec.name}, version {spec.versions.at(-1)?.version ?? "1"}. {spec.method.name.split(";")[0]}.</p> : null}
      </div>
    </div>
  );
}

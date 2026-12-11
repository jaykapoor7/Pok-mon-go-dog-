"use client";

/* ════════════════════════════════════════════════════════════════════
   The end of the opening: a real map of the world and the public data
   that describes its animals. Map, chart and timeline share one state:
   choose a species, a region, a country or a year in any of them and the
   other two follow.

   The map is MapLibre over Natural Earth boundaries (India's official
   view), with no tiles requested. A country with no figure for the year
   is hatched; nothing missing is ever drawn as zero.

   The opening drives the map's camera while it is still part of the
   scroll (`flight`, from India out to the world). Once the explorer is
   live, the visitor drives it: drag to move, the buttons or Control and
   scroll to zoom, so the page keeps scrolling.
   ════════════════════════════════════════════════════════════════════ */

import { Pause, Play, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import type { Map as MLMap } from "maplibre-gl";
import {
  CHANGE_RAMP, FLAG_NAME, HEAD_RAMP, REGIONS, SPECIES, changeColour, fmt, fmtShort, headColour, logRange, pct, regionTotal, seriesOf,
  type Livestock, type Region, type Species, type WorldFC,
} from "./explorer-data";

type Metric = "head" | "change";
const INDIA = { center: [80, 22] as [number, number], zoom: 3.7 };
const PAPER = "#f4f1e8", SEA = "#dde7e4";

export function Explorer({ near, active, flight, onFocusIn }: {
  /** load the data and the map */
  near: boolean;
  /** the explorer is the visitor's: controls on, time plays once */
  active: boolean;
  /** set by the explorer: moves its camera from India (0) to the world (1) */
  flight: MutableRefObject<((t: number) => void) | null>;
  onFocusIn?: () => void;
}) {
  const [data, setData] = useState<{ d: Livestock; w: WorldFC } | null>(null);
  const [sp, setSp] = useState<Species>("cattle");
  const [metric, setMetric] = useState<Metric>("change");
  const [from, setFrom] = useState(2005);
  const [year, setYear] = useState(2024);
  const [region, setRegion] = useState<Region>("World");
  const [sel, setSel] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [tip, setTip] = useState<{ x: number; y: number; title: string; line: string; sub?: string } | null>(null);
  const played = useRef(false);
  const touched = useRef(false);
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const [ready, setReady] = useState(false);
  const worldZoom = useRef<{ center: [number, number]; zoom: number } | null>(null);

  /* data */
  useEffect(() => {
    if (!near || data) return;
    let gone = false;
    Promise.all([fetch("/data/one-health/livestock.json").then((r) => r.json()), fetch("/data/one-health/world.geojson").then((r) => r.json())])
      .then(([d, w]) => { if (!gone) setData({ d, w }); })
      .catch(() => undefined);
    return () => { gone = true; };
  }, [near, data]);

  /* the map, built once the data is here */
  useEffect(() => {
    if (!data || !el.current || mapRef.current) return;
    let gone = false;
    let map: MLMap | null = null;
    void import("maplibre-gl").then((ml) => {
      if (gone || !el.current) return;
      ml.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
      map = new ml.Map({
        container: el.current,
        style: { version: 8, sources: {}, layers: [{ id: "sea", type: "background", paint: { "background-color": SEA } }] },
        center: INDIA.center, zoom: INDIA.zoom, minZoom: 0.2, maxZoom: 7, renderWorldCopies: false,
        attributionControl: false, cooperativeGestures: true, dragRotate: false, pitchWithRotate: false, touchPitch: false,
      });
      mapRef.current = map;
      map.touchZoomRotate.disableRotation();
      map.addControl(new ml.NavigationControl({ showCompass: false }), "bottom-right");
      const m = map;
      m.on("load", () => {
        if (gone) return;
        const c = document.createElement("canvas"); c.width = 8; c.height = 8;
        const g = c.getContext("2d");
        if (g) { g.fillStyle = PAPER; g.fillRect(0, 0, 8, 8); g.strokeStyle = "rgba(17,36,63,0.38)"; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-2, 10); g.lineTo(10, -2); g.moveTo(-2, 2); g.lineTo(2, -2); g.moveTo(6, 10); g.lineTo(10, 6); g.stroke(); m.addImage("hatch", g.getImageData(0, 0, 8, 8), { pixelRatio: 1 }); }
        m.addSource("w", { type: "geojson", data: data.w as unknown as GeoJSON.FeatureCollection });
        m.addLayer({ id: "w-fill", type: "fill", source: "w", paint: { "fill-color": ["to-color", ["coalesce", ["feature-state", "c"], PAPER]] } });
        m.addLayer({ id: "w-none", type: "fill", source: "w", paint: { "fill-pattern": "hatch", "fill-opacity": ["case", ["boolean", ["feature-state", "nd"], true], 1, 0] } });
        m.addLayer({ id: "w-line", type: "line", source: "w", paint: { "line-color": "rgba(17,36,63,0.42)", "line-width": ["interpolate", ["linear"], ["zoom"], 1, 0.35, 5, 0.9] } });
        m.addLayer({ id: "w-sel", type: "line", source: "w", paint: { "line-color": "#11243f", "line-width": ["case", ["boolean", ["feature-state", "sel"], false], 2.2, 0] } });
        const cam = m.cameraForBounds(REGIONS[0].bounds, { padding: 12 });
        const wz = { center: (cam?.center ? [Number((cam.center as { lng: number }).lng), Number((cam.center as { lat: number }).lat)] : [10, 20]) as [number, number], zoom: cam?.zoom ?? 1 };
        worldZoom.current = wz;
        setReady(true);
      });
      const hover = (e: { point: { x: number; y: number } }) => {
        const f = m.queryRenderedFeatures([e.point.x, e.point.y], { layers: ["w-fill"] })[0];
        m.getCanvas().style.cursor = f ? "pointer" : "";
        if (!f) { setTip(null); return; }
        setTip({ x: e.point.x, y: e.point.y, ...live.current.describe(f.properties?.m as string | null, f.properties?.n as string) });
      };
      m.on("mousemove", hover);
      m.on("mouseout", () => setTip(null));
      m.on("dragstart", () => { touched.current = true; setTip(null); });
      m.on("click", (e) => {
        const f = m.queryRenderedFeatures([e.point.x, e.point.y], { layers: ["w-fill"] })[0];
        const code = (f?.properties?.m as string | undefined) ?? null;
        touched.current = true;
        live.current.pick(code && live.current.has(code) ? code : null);
      });
    });
    return () => { gone = true; mapRef.current = null; setReady(false); map?.remove(); };
  }, [data]);

  /* the scroll's camera, until the visitor takes over */
  useEffect(() => {
    flight.current = (t: number) => {
      const m = mapRef.current, wz = worldZoom.current;
      if (!m || !wz || touched.current) return;
      const e = t * t * (3 - 2 * t);
      m.jumpTo({ center: [INDIA.center[0] + (wz.center[0] - INDIA.center[0]) * e, INDIA.center[1] + (wz.center[1] - INDIA.center[1]) * e], zoom: INDIA.zoom + (wz.zoom - INDIA.zoom) * e });
    };
    return () => { flight.current = null; };
  }, [flight, ready]);

  /* derived: the colour range, the current figure per country, the chart line */
  const range = useMemo(() => (data ? logRange(data.d, sp) : { lo: 0, hi: 1 }), [data, sp]);
  const yi = data ? data.d.years.indexOf(year) : 0;
  const fi = data ? data.d.years.indexOf(from) : 0;
  const valueOf = (code: string | null | undefined) => {
    if (!data) return null;
    const s = seriesOf(data.d, code, sp);
    if (!s) return null;
    const v = s.v[yi], b = s.v[fi];
    if (v === null) return null;
    if (metric === "head") return { v, flag: s.f[yi] };
    if (b === null || b === 0 || year < from) return null;
    return { v, c: v / b - 1, flag: s.f[yi] };
  };

  /* paint the map */
  useEffect(() => {
    const m = mapRef.current;
    if (!m || !ready || !data) return;
    for (const f of data.w.features) {
      const x = valueOf(f.properties.m);
      const col = x ? (metric === "head" ? headColour(x.v, range.lo, range.hi) : changeColour(x.c ?? 0)) : PAPER;
      m.setFeatureState({ source: "w", id: f.id }, { c: col, nd: !x, sel: f.properties.m === sel && !!sel });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- valueOf reads the same state listed here
  }, [ready, data, sp, metric, year, from, sel, range]);

  /* regions move the camera */
  const goRegion = (r: Region) => {
    setRegion(r); setSel(null); touched.current = true;
    const b = REGIONS.find((x) => x.id === r)?.bounds;
    if (b) mapRef.current?.fitBounds(b, { padding: 24, duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900 });
  };

  /* time plays once when the explorer becomes the visitor's */
  useEffect(() => {
    if (!active || played.current || !ready) return;
    played.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setYear(2024); return; }
    setYear(from); setPlaying(true);
  }, [active, ready, from]);
  useEffect(() => {
    if (!playing || !data) return;
    const last = data.d.years[data.d.years.length - 1];
    const t = window.setInterval(() => setYear((y) => { if (y >= last) { setPlaying(false); return y; } return y + 1; }), 420);
    return () => window.clearInterval(t);
  }, [playing, data]);

  const name = (code: string | null) => (code && data ? data.d.c[code]?.n ?? "" : "");
  const label = SPECIES.find((s) => s.id === sp)?.one ?? sp;
  const describe = (code: string | null, fallback: string) => {
    const x = valueOf(code);
    const title = (code && data?.d.c[code]?.n) || fallback;
    if (!x) return { title, line: metric === "change" && year < from ? "Before the comparison year" : `No figure for ${year}` };
    return metric === "head"
      ? { title, line: `${fmt(x.v)} ${label}, ${year}`, sub: FLAG_NAME[x.flag] }
      : { title, line: `${pct(x.c ?? 0)} since ${from}`, sub: `${fmt(x.v)} ${label} in ${year}. ${FLAG_NAME[x.flag] ?? ""}` };
  };
  const live = useRef({ describe, pick: (c: string | null) => setSel(c), has: (c: string) => !!data?.d.c[c] });
  live.current = { describe, pick: (c: string | null) => setSel((s) => (s === c ? null : c)), has: (c: string) => !!data?.d.c[c] };

  /* the chart's line: the chosen country, or the region's comparable total */
  const chart = useMemo(() => {
    if (!data) return null;
    if (sel) {
      const s = seriesOf(data.d, sel, sp);
      return { title: name(sel), v: s?.v ?? data.d.years.map(() => null), f: s?.f ?? "", note: s ? "Each point is FAO's figure for that year. Hollow points are estimates or imputed." : `FAO reports no ${label} for this country.` };
    }
    const t = regionTotal(data.d, data.w, region, sp, from);
    return { title: region === "World" ? "All countries" : region, v: t.v, f: "", note: `Total of the ${t.kept} countries with a figure in every year since ${from}. ${t.left} with gaps are left out.` };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- name reads data
  }, [data, sel, sp, region, from]);

  return (
    <div className={`xp${active ? " is-live" : ""}${ready ? " is-ready" : ""}`} onFocusCapture={onFocusIn}>
      <div ref={el} className="xp-map" role="application" aria-label="World map of livestock by country. Drag to move, use the plus and minus buttons or hold Control and scroll to zoom. Select a country to chart it." />
      {tip ? <div className="xp-tip" style={{ left: tip.x, top: tip.y }} role="status"><b>{tip.title}</b><span>{tip.line}</span>{tip.sub ? <small>{tip.sub}</small> : null}</div> : null}

      <aside className="xp-panel" aria-label="Explore the data">
        <header className="xp-head">
          <h3>Livestock, by country</h3>
          <p>{metric === "head" ? `Head of ${label}, ${year}` : year < from ? `Change in ${label}` : `Change in ${label} since ${from}`}</p>
        </header>

        <div className="xp-row" role="group" aria-label="Species">
          {SPECIES.map((s) => <button key={s.id} type="button" className="xp-chip" aria-pressed={sp === s.id} onClick={() => { setSp(s.id); touched.current = true; }}>{s.label}</button>)}
        </div>
        <div className="xp-row is-split">
          <div className="xp-seg" role="group" aria-label="Measure">
            <button type="button" aria-pressed={metric === "change"} onClick={() => setMetric("change")}>Change</button>
            <button type="button" aria-pressed={metric === "head"} onClick={() => setMetric("head")}>Head</button>
          </div>
          <label className="xp-select"><span className="sy-vh">Region</span>
            <select value={region} onChange={(e) => goRegion(e.target.value as Region)}>{REGIONS.map((r) => <option key={r.id} value={r.id}>{r.id === "World" ? "World" : r.id}</option>)}</select>
          </label>
        </div>

        {chart ? <Chart title={chart.title} years={data?.d.years ?? []} v={chart.v} f={chart.f} year={year} from={from} onYear={(y) => { setYear(y); setPlaying(false); }} onClear={sel ? () => setSel(null) : undefined} /> : <div className="xp-chart is-wait" />}
        {chart ? <p className="xp-note">{chart.note}</p> : null}

        <div className="xp-legend" aria-hidden>
          <span className="xp-ramp" style={{ background: `linear-gradient(90deg, ${(metric === "head" ? HEAD_RAMP : CHANGE_RAMP).join(", ")})` }} />
          <span className="xp-ends">{metric === "head" ? <><i>Fewer</i><i>More</i></> : <><i>−60%</i><i>No change</i><i>+60%</i></>}</span>
          <span className="xp-none"><i />No figure reported</span>
        </div>
        <p className="xp-src">Source: FAOSTAT, FAO (CC BY 4.0). Boundaries: Natural Earth.</p>
      </aside>

      <div className="xp-time">
        <button type="button" className="xp-play" onClick={() => { if (!playing && data && year >= data.d.years[data.d.years.length - 1]) setYear(from); setPlaying((p) => !p); }} aria-label={playing ? "Pause" : "Play the years"}>
          {playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
        </button>
        <label className="xp-range">
          <span className="sy-vh">Year</span>
          <input type="range" min={2005} max={2024} step={1} value={year} onChange={(e) => { setYear(Number(e.target.value)); setPlaying(false); }} />
          <span className="xp-ticks" aria-hidden>{[2005, 2010, 2015, 2020, 2024].map((y) => <i key={y} style={{ left: `${((y - 2005) / 19) * 100}%` }}>{y}</i>)}</span>
        </label>
        <output className="xp-year">{year}</output>
        {metric === "change" ? (
          <label className="xp-select is-from"><span>Compared with</span>
            <select value={from} onChange={(e) => { const f = Number(e.target.value); setFrom(f); if (year < f) setYear(f); }}>{[2005, 2010, 2015, 2020].map((y) => <option key={y} value={y}>{y}</option>)}</select>
          </label>
        ) : null}
      </div>
    </div>
  );
}

/* the chart: one line, a gap wherever FAO has no figure, hollow points for estimates */
function Chart({ title, years, v, f, year, from, onYear, onClear }: { title: string; years: number[]; v: (number | null)[]; f: string; year: number; from: number; onYear: (y: number) => void; onClear?: () => void }) {
  const W = 320, H = 132, L = 40, R = 8, T = 10, B = 20;
  const vals = v.filter((x): x is number => x !== null);
  const max = vals.length ? Math.max(...vals) : 1, min = vals.length ? Math.min(...vals) : 0;
  const lo = Math.max(0, min - (max - min) * 0.25), hi = max + (max - min) * 0.1 || 1;
  const x = (i: number) => L + (i / Math.max(1, years.length - 1)) * (W - L - R);
  const y = (n: number) => T + (1 - (n - lo) / (hi - lo || 1)) * (H - T - B);
  let d = "";
  v.forEach((n, i) => { if (n === null) return; d += `${i && v[i - 1] !== null ? "L" : "M"}${x(i).toFixed(1)} ${y(n).toFixed(1)}`; });
  const yi = years.indexOf(year), ticks = [lo + (hi - lo) * 0.15, lo + (hi - lo) * 0.55, lo + (hi - lo) * 0.92];
  const cur = yi >= 0 ? v[yi] : null;
  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left) / r.width * W - L) / (W - L - R) * (years.length - 1));
    if (i >= 0 && i < years.length) onYear(years[i]);
  };
  const first = years.indexOf(from), base = first >= 0 ? v[first] : null;
  return (
    <figure className="xp-chart">
      <figcaption>
        <b>{title}</b>
        <span>{cur !== null && cur !== undefined ? `${fmt(cur)} in ${year}` : `No figure for ${year}`}{cur && base && year > from ? `, ${pct(cur / base - 1)} since ${from}` : ""}</span>
        {onClear ? <button type="button" onClick={onClear} aria-label="Back to the region"><X size={14} aria-hidden /></button> : null}
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}: ${vals.length ? `from ${fmt(vals[0])} to ${fmt(vals[vals.length - 1])}` : "no figures"}.`} onPointerDown={pick}>
        {ticks.map((t) => <g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} className="xp-grid" /><text x={L - 6} y={y(t) + 3.5} className="xp-ax is-y">{fmtShort(t)}</text></g>)}
        {[2005, 2010, 2015, 2020, 2024].map((yr) => { const i = years.indexOf(yr); return i < 0 ? null : <text key={yr} x={x(i)} y={H - 5} className="xp-ax">{yr}</text>; })}
        {yi >= 0 ? <line x1={x(yi)} x2={x(yi)} y1={T - 4} y2={H - B} className="xp-cursor" /> : null}
        <path d={d} className="xp-line" />
        {v.map((n, i) => (n === null ? null : <circle key={i} cx={x(i)} cy={y(n)} r={i === yi ? 4 : 2.4} className={`xp-pt${f && f[i] !== "A" ? " is-est" : ""}${i === yi ? " is-on" : ""}`} />))}
      </svg>
    </figure>
  );
}

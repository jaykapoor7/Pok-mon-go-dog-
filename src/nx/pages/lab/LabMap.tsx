"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { GeoJSONSource, Map as MLMap } from "maplibre-gl";
import { supportsWebGL2 } from "@/components/map/basemap";
import { applied, pct, type AreaRow } from "@/research/analysis";
import { toLngLat } from "@/research/simulate";
import { ATTRIBUTION, GLYPHS, GROUND } from "../../ground";
import type { Kind } from "@/research/kinds";
import type { Look } from "@/research/findings";
import { Choice, Tag } from "./ui";
import { RECORDS, nice, num, useLab, type RecordKind } from "./data";

/* The programme on the ground: areas shaded by one measure, hatched where that measure is not known or its survey is too small to use, and the records
   chosen in the filters on top. The mark that the data is simulated is part of the map, so a picture of it says so. */

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const DOT: Record<RecordKind, string> = { animals: "#0b1e3d", vaccinations: "#00918c", sterilisations: "#8a56c2", bites: "#f05b40", cases: "#d08a1d" };
const RAMP = ["#dbe5fa", "#b3c8f3", "#82a3e8", "#4f79db", "#2457ce"];

type Measure = "coverage" | "density" | "bites" | "registered";
type Scale = { label: string; kind: Kind; unit: string; of: (r: AreaRow) => number | null; steps: number[]; show: (v: number) => string; none: string };
const MEASURES: Record<Measure, Scale> = {
  coverage: { label: "Coverage", kind: "estimate", unit: "Share of dogs seen that were marked in Round 2", of: (r) => r.coverage?.share ?? null, steps: [.3, .4, .5, .6], show: (v) => pct(v), none: "no usable survey" },
  density: { label: "Dogs per km²", kind: "estimate", unit: "Estimated dogs per km²", of: (r) => r.density?.estimate ?? null, steps: [20, 30, 40, 50], show: num, none: "no usable survey" },
  bites: { label: "Bites", kind: "record", unit: "Bites recorded in the chosen dates; missing returns make these a minimum", of: (r) => (r.returnsIn ? r.bites : null), steps: [30, 50, 70, 90], show: num, none: "no returns" },
  registered: { label: "Register", kind: "record", unit: "Animals on the register", of: (r) => r.registered, steps: [40, 60, 80, 100], show: num, none: "" },
};
const bucket = (s: Scale, v: number) => s.steps.filter((q) => v >= q).length;

/** Diagonal lines on the ground colour, for areas where the measure is not known. */
function hatch() {
  const n = 16, c = document.createElement("canvas"); c.width = c.height = n;
  const g = c.getContext("2d")!; g.strokeStyle = "rgba(11,30,61,.45)"; g.lineWidth = 2;
  for (const o of [-n, 0, n]) { g.beginPath(); g.moveTo(o, n); g.lineTo(o + n, 0); g.stroke(); }
  return g.getImageData(0, 0, n, n);
}

const NONE: string[] = [];
/** `look` is the finding being shown: its areas stand out and the rest step back. `travel` lets the camera go to them. */
export function LabMap({ look, travel }: { look: Look | null; travel: boolean }) {
  const { d, all, filter, kinds, area, setArea, toggle } = useLab(), about = area || !look ? NONE : look.areas;
  const [measure, setMeasure] = useState<Measure>("coverage"), [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null), [state, setState] = useState<"loading" | "ready" | "none">("loading");
  const el = useRef<HTMLDivElement>(null), map = useRef<MLMap | null>(null), s = MEASURES[measure];

  useEffect(() => { if (look) setMeasure(look.measure); }, [look]);
  const areas = useMemo<GeoJSON.FeatureCollection>(() => ({ type: "FeatureCollection", features: d.areas.map((a) => {
    const r = all.find((q) => q.code === a.code)!, v = s.of(r), weak = s.kind === "estimate" && !!r.survey?.unstable; // too small to use: hatched, as the totals leave it out
    return { type: "Feature", geometry: a.geometry as GeoJSON.MultiPolygon, properties: { code: a.code, step: v === null || weak ? -1 : bucket(s, v), text: `${a.code}: ${v === null ? s.none : `${s.show(v)}${weak ? ", survey too small to use" : ""}`}` } };
  }) }), [d, all, s]);
  const labels = useMemo<GeoJSON.FeatureCollection>(() => ({ type: "FeatureCollection", features: d.areas.map((a) => ({ type: "Feature", geometry: { type: "Point", coordinates: [a.lng, a.lat] }, properties: { code: a.code } })) }), [d]);
  const points = useMemo<GeoJSON.FeatureCollection>(() => {
    const x = applied(d, filter), out: GeoJSON.Feature[] = [];
    const put = (kind: RecordKind, rows: { x: number; y: number; area: string }[], text: (i: number) => string) => { if (kinds.has(kind)) rows.forEach((r, i) => out.push({ type: "Feature", geometry: { type: "Point", coordinates: toLngLat(r.x, r.y, d.origin) }, properties: { kind, area: r.area, text: `${text(i)}, ${r.area}` } })); };
    put("animals", x.animals, (i) => `Animal ${x.animals[i].id}`);
    put("vaccinations", x.vaccinations, (i) => `Vaccination, ${nice(x.vaccinations[i].date)}`);
    put("sterilisations", x.sterilisations, (i) => `Sterilisation, ${nice(x.sterilisations[i].date)}`);
    put("bites", x.bites, (i) => `Bite, category ${x.bites[i].category}, ${nice(x.bites[i].date)}`);
    put("cases", x.cases, (i) => { const c = x.cases[i]; return `Suspect animal, ${c.status === "confirmed" ? "laboratory confirmed" : c.status === "negative" ? "tested negative" : "not tested"}, ${nice(c.date)}`; });
    return { type: "FeatureCollection", features: out };
  }, [d, filter, kinds]);

  const latest = useRef({ areas, labels, points, area, setArea }); latest.current = { areas, labels, points, area, setArea };
  useEffect(() => {
    if (!el.current) return;
    if (!supportsWebGL2()) { setState("none"); return; }
    let gone = false, made: MLMap | null = null;
    void Promise.all([import("maplibre-gl"), import("@/components/map/basemap")]).then(([ml, base]) => {
      if (gone || !el.current) return;
      ml.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
      const [w, so] = toLngLat(0, 0, d.origin), [e, n] = toLngLat(d.grid.cols * 1000, d.grid.rows * 1000, d.origin);
      const m = made = map.current = new ml.Map({ container: el.current, style: { version: 8, transition: { duration: calm() ? 0 : 260, delay: 0 }, glyphs: GLYPHS, sources: {}, layers: [{ id: "background", type: "background", paint: { "background-color": GROUND.bg } }] },
        bounds: [[w, so], [e, n]], fitBoundsOptions: { padding: 24 }, minZoom: 8, maxZoom: 17, dragRotate: false, pitchWithRotate: false, cooperativeGestures: window.matchMedia("(max-width: 640px)").matches, attributionControl: { compact: true, customAttribution: ATTRIBUTION } });
      m.touchZoomRotate.disableRotation(); m.keyboard.disableRotation();
      m.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
      const fold = () => m.getContainer().querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
      m.once("load", fold); m.once("idle", fold);
      const draw = () => {
        if (m.getSource("areas")) return;
        const now = latest.current;
        if (!m.hasImage("lb-hatch")) m.addImage("lb-hatch", hatch(), { pixelRatio: 2 });
        m.addSource("areas", { type: "geojson", data: now.areas }); m.addSource("labels", { type: "geojson", data: now.labels }); m.addSource("points", { type: "geojson", data: now.points });
        m.addLayer({ id: "lb-fill", type: "fill", source: "areas", filter: [">=", ["get", "step"], 0], paint: { "fill-color": ["match", ["get", "step"], 0, RAMP[0], 1, RAMP[1], 2, RAMP[2], 3, RAMP[3], RAMP[4]], "fill-opacity": .72 } });
        m.addLayer({ id: "lb-hatch", type: "fill", source: "areas", filter: ["<", ["get", "step"], 0], paint: { "fill-pattern": "lb-hatch" } });
        /* The whole area takes a click, hatched or not. */
        m.addLayer({ id: "lb-hit", type: "fill", source: "areas", paint: { "fill-opacity": 0 } });
        m.addLayer({ id: "lb-edge", type: "line", source: "areas", paint: { "line-color": "#ffffff", "line-width": 2 } });
        m.addLayer({ id: "lb-sel", type: "line", source: "areas", filter: ["==", ["get", "code"], now.area ?? ""], paint: { "line-color": "#0b1e3d", "line-width": 3 } });
        m.addLayer({ id: "lb-points", type: "circle", source: "points", paint: { "circle-color": ["match", ["get", "kind"], ...Object.entries(DOT).flat(), "#0b1e3d"] as never, "circle-radius": ["interpolate", ["linear"], ["zoom"], 10, 2.5, 14, 6], "circle-stroke-color": "#ffffff", "circle-stroke-width": 1 } });
        m.addLayer({ id: "lb-label", type: "symbol", source: "labels", layout: { "text-field": ["get", "code"], "text-font": ["Noto Sans Bold"], "text-size": 12 }, paint: { "text-color": "#0b1e3d", "text-halo-color": "#ffffff", "text-halo-width": 2 } });
        void base.underlay(m, GROUND).catch(() => false);
        setState("ready");
      };
      const tryDraw = () => { try { draw(); } catch { /* the style is not parsed yet: the next styledata tries again */ } };
      m.on("styledata", tryDraw); m.once("load", tryDraw); tryDraw();
      m.on("error", () => { /* a tile that fails leaves the ground plain; the areas stay */ });
      const at = (p: { x: number; y: number }) => {
        if (!m.getLayer("lb-points")) return null;
        const dot = m.queryRenderedFeatures([[p.x - 5, p.y - 5], [p.x + 5, p.y + 5]], { layers: ["lb-points"] })[0], a = m.queryRenderedFeatures([p.x, p.y], { layers: ["lb-hit"] })[0];
        return { dot, a };
      };
      m.on("mousemove", (ev) => { const h = at(ev.point), f = h?.dot ?? h?.a; m.getCanvas().style.cursor = h?.a ? "pointer" : ""; setTip(f ? { x: ev.point.x, y: ev.point.y, text: String(f.properties.text) } : null); });
      m.on("mouseout", () => setTip(null));
      m.on("click", (ev) => { const h = at(ev.point), code = h?.a ? String(h.a.properties.code) : null, l = latest.current; if (code) l.setArea(l.area === code ? null : code); const f = h?.dot ?? h?.a; setTip(f ? { x: ev.point.x, y: ev.point.y, text: String(f.properties.text) } : null); });
    }).catch(() => { if (!gone) setState("none"); });
    return () => { gone = true; made?.remove(); map.current = null; };
  }, [d]);

  useEffect(() => { (map.current?.getSource("areas") as GeoJSONSource | undefined)?.setData(areas); }, [areas, state]);
  useEffect(() => { (map.current?.getSource("points") as GeoJSONSource | undefined)?.setData(points); }, [points, state]);
  useEffect(() => {
    const m = map.current; if (!m?.getLayer("lb-sel")) return;
    const by = (key: string, on: number, off: number) => (about.length ? ["case", ["in", ["get", key], ["literal", about]], on, off] : on) as never;
    m.setPaintProperty("lb-fill", "fill-opacity", by("code", .76, .24)); m.setPaintProperty("lb-hatch", "fill-opacity", by("code", 1, .32)); m.setPaintProperty("lb-label", "text-opacity", by("code", 1, .6));
    m.setPaintProperty("lb-points", "circle-opacity", by("area", 1, .16)); m.setPaintProperty("lb-points", "circle-stroke-opacity", by("area", 1, .16));
    m.setFilter("lb-sel", ["in", ["get", "code"], ["literal", area ? [area] : about.length <= 4 ? about : NONE]]);
  }, [area, about, state]);
  useEffect(() => {
    const m = map.current, to = d.areas.filter((q) => (area ? q.code === area : travel && about.includes(q.code))); if (!m || state !== "ready") return;
    const whole = [toLngLat(0, 0, d.origin), toLngLat(d.grid.cols * 1000, d.grid.rows * 1000, d.origin)];
    const pts = to.length ? to.flatMap((a) => a.geometry.coordinates.flat(2)) : whole, xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    m.fitBounds([[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], { padding: to.length ? 64 : 24, maxZoom: area ? 14 : 12.4, duration: calm() ? 0 : 600 });
  }, [area, about, travel, d, state]);

  const legend = [...s.steps.map((v, i) => (i ? `${s.show(s.steps[i - 1])} to ${s.show(v)}` : `Under ${s.show(v)}`)), `${s.show(s.steps[3])} or more`];
  return (
    <div className="lb-map-w" id="map">
      <div className="lb-map-t"><Choice label="Shade areas by" value={measure} onChange={setMeasure} options={(Object.keys(MEASURES) as Measure[]).map((k) => [k, MEASURES[k].label] as const)} /></div>
      <div className="lb-map" data-state={state}>
        <div ref={el} className="lb-map-c" role="region" aria-label={`Map of the simulated areas shaded by ${s.label.toLowerCase()}. The area table below holds the same figures.`} />
        {state === "none" ? <p className="lb-map-no">This browser cannot draw the map. The area table below holds the same figures.</p> : null}
        <span className="lb-map-sim">Simulated data. Invented areas, not municipal wards.</span>
        {tip ? <span className="lb-tip" style={{ left: Math.min(tip.x + 12, (el.current?.clientWidth ?? 400) - 200), top: Math.max(8, tip.y - 32) }}>{tip.text}</span> : null}
      </div>
      <div className="lb-legend"><Tag kind={s.kind} /><span>{s.unit}</span><span className="lb-ramp">{legend.map((t, i) => <span key={t} className="lb-key"><i style={{ background: RAMP[i] }} aria-hidden />{t}</span>)}</span>{s.none ? <span className="lb-key"><i className="is-hatch" aria-hidden />Not known: {s.none}</span> : null}</div>
      <div className="lb-kinds" role="group" aria-label="Records on the map">{RECORDS.map((r) => <button key={r.id} type="button" aria-pressed={kinds.has(r.id)} onClick={() => toggle(r.id)}><i style={{ background: DOT[r.id] }} aria-hidden />{r.label}</button>)}</div>
    </div>
  );
}

"use client";

/* ════════════════════════════════════════════════════════════════════
   The map. MapLibre draws the built layers over a flat ground or over
   OpenStreetMap streets (OpenFreeMap tiles, the basemap the rest of the
   product uses). Without WebGL the same features are drawn as SVG.
   ════════════════════════════════════════════════════════════════════ */

import { useEffect, useMemo, useRef, useState } from "react";
import type { Map as MLMap, MapMouseEvent, GeoJSONSource } from "maplibre-gl";
import type { Palette } from "@/components/map/basemap";
import { boundsOf, ramp, type Built, type Feature } from "./layers";
import type { MapView as View } from "./model";

const GLYPHS = "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";
const BG = "#f1efe7";
const GROUND: Palette = {
  name: "paper", bg: BG, water: "#d5e0ea", land: BG, park: "#e6e9d8", building: "#e7e3d8",
  road: "#ffffff", roadMajor: "#ffffff", roadCasing: "#dcd8cc", rail: "rgba(17,36,63,0.10)", boundary: "rgba(17,36,63,0.18)",
  label: "#5a6577", labelHalo: "#fbfaf6", labelOpacity: 0.95, labels: true, showRoadNames: true, minorRoads: true, buildings: true,
  cellEdge: "#ffffff", ink: "#11243f", dim: "rgba(17,36,63,0.55)", seq: [], att: [], arv: "#0756d6", hatch: "rgba(17,36,63,0.3)", feed: "#0756d6",
};

type FC = { type: "FeatureCollection"; features: { type: "Feature"; properties: Record<string, string | number>; geometry: { type: "Point"; coordinates: [number, number] } | { type: "Polygon"; coordinates: [number, number][][] } }[] };
const toGeo = (fs: Feature[]): FC => ({
  type: "FeatureCollection",
  features: fs.map((f): FC["features"][number] => f.kind === "point"
    ? { type: "Feature", properties: { c: f.color, w: f.w, tip: f.tip }, geometry: { type: "Point", coordinates: f.at } }
    : { type: "Feature", properties: { c: f.color, tip: f.tip }, geometry: { type: "Polygon", coordinates: [[...f.ring, f.ring[0]]] } }),
});

const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function MapView({ built, basemap, view, onView, fit = 0, label, interactive = true, pad }: {
  built: Built[]; basemap: "plain" | "streets"; view: View | null; onView?: (v: View) => void;
  /** Change this number to fit the map to its data. */
  fit?: number; label: string; interactive?: boolean;
  /** Space kept clear of data when fitting, for panels that float over the map. */
  pad?: { top: number; right: number; bottom: number; left: number };
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<MLMap | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "nogl">("loading");
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);
  const [streets, setStreets] = useState<"idle" | "loading" | "on" | "failed">("idle");
  const cb = useRef(onView); cb.current = onView;
  const first = useRef({ view, pad });
  const shown = useRef<string[]>([]);
  const fitted = useRef(false);
  const visible = useMemo(() => built.filter((b) => b.layer.visible && b.features.length), [built]);

  useEffect(() => {
    if (!el.current) return;
    let gone = false;
    void import("@/components/map/basemap").then(async (base) => {
      if (gone || !el.current) return;
      if (!base.supportsWebGL2()) { setState("nogl"); return; }
      const ml = await import("maplibre-gl");
      if (gone || !el.current) return;
      ml.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
      const v = first.current.view;
      const m = new ml.Map({
        container: el.current, center: v?.center ?? [0, 20], zoom: v?.zoom ?? 1.2, maxZoom: 19, dragRotate: false, pitchWithRotate: false, interactive,
        style: { version: 8, glyphs: GLYPHS, sources: {}, layers: [{ id: "background", type: "background", paint: { "background-color": BG } }] },
        attributionControl: false,
      });
      map.current = m;
      m.touchZoomRotate.disableRotation(); m.keyboard.disableRotation();
      if (interactive) m.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
      m.addControl(new ml.ScaleControl({ maxWidth: 110 }), "bottom-right");
      m.once("load", () => { if (!gone) setState("ready"); });
      m.on("moveend", (e) => { if ((e as { originalEvent?: unknown }).originalEvent) { const c = m.getCenter(); cb.current?.({ center: [Math.round(c.lng * 1e5) / 1e5, Math.round(c.lat * 1e5) / 1e5], zoom: Math.round(m.getZoom() * 100) / 100 }); } });
      m.on("movestart", () => setTip(null));
      m.on("error", () => { /* a tile that fails leaves the ground plain */ });
      const pick = (e: MapMouseEvent) => {
        const ids = shown.current.filter((id) => m.getLayer(id));
        const f = ids.length ? m.queryRenderedFeatures([[e.point.x - 6, e.point.y - 6], [e.point.x + 6, e.point.y + 6]], { layers: ids })[0] : undefined;
        const text = f ? String(f.properties?.tip ?? "") : "";
        return text ? { x: e.point.x, y: e.point.y, text } : null;
      };
      if (interactive) {
        m.on("click", (e) => setTip(pick(e)));
        m.on("mousemove", (e) => { m.getCanvas().style.cursor = pick(e) ? "pointer" : ""; });
      }
    }).catch(() => { if (!gone) setState("nogl"); });
    return () => { gone = true; map.current?.remove(); map.current = null; };
  }, [interactive]);

  /* layers: cleared and laid again, bottom first, whenever what is drawn changes */
  useEffect(() => {
    const m = map.current;
    if (state !== "ready" || !m) return;
    for (const l of [...(m.getStyle().layers ?? [])]) if (l.id.startsWith("st-")) m.removeLayer(l.id);
    const keep = new Set(visible.map((b) => `st-${b.layer.id}`));
    for (const id of Object.keys(m.getStyle().sources ?? {})) if (id.startsWith("st-") && !keep.has(id)) m.removeSource(id);
    const hits: string[] = [];
    for (const b of [...visible].reverse()) {
      const id = `st-${b.layer.id}`, L = b.layer, data = toGeo(b.features);
      const src = m.getSource(id) as GeoJSONSource | undefined;
      if (src) src.setData(data as never); else m.addSource(id, { type: "geojson", data: data as never });
      if (L.kind === "points") {
        m.addLayer({ id, type: "circle", source: id, paint: { "circle-color": ["get", "c"], "circle-radius": L.size, "circle-opacity": L.opacity, "circle-stroke-color": "#ffffff", "circle-stroke-width": L.size >= 4 ? 1 : 0.5, "circle-stroke-opacity": L.opacity } });
        hits.push(id);
      } else if (L.kind === "heat") {
        const c = ramp(L.color);
        m.addLayer({ id, type: "heatmap", source: id, paint: { "heatmap-weight": ["get", "w"], "heatmap-radius": L.size, "heatmap-opacity": L.opacity, "heatmap-intensity": 0.9, "heatmap-color": ["interpolate", ["linear"], ["heatmap-density"], 0, "rgba(255,255,255,0)", 0.15, c[0], 0.4, c[1], 0.6, c[2], 0.8, c[3], 1, c[4]] } });
      } else {
        m.addLayer({ id, type: "fill", source: id, paint: { "fill-color": ["get", "c"], "fill-opacity": L.opacity } });
        m.addLayer({ id: `${id}-edge`, type: "line", source: id, paint: { "line-color": "#ffffff", "line-width": 1, "line-opacity": Math.min(1, L.opacity + 0.15) } });
        hits.push(id);
      }
    }
    shown.current = hits;
    setTip(null);
  }, [visible, state]);

  /* fit: once when a map opens without a saved view, and whenever asked */
  const bounds = useMemo(() => boundsOf(built), [built]);
  useEffect(() => {
    const m = map.current;
    if (state !== "ready" || !m || !bounds) return;
    if (fitted.current && fit === 0) return;
    if (!fitted.current && first.current.view && fit === 0) { fitted.current = true; return; }
    fitted.current = true;
    const p = first.current.pad ?? { top: 48, right: 48, bottom: 48, left: 48 };
    const box = el.current?.getBoundingClientRect();
    const fitsPad = box && box.width > p.left + p.right + 120 && box.height > p.top + p.bottom + 120;
    const span = Math.max(bounds[2] - bounds[0], bounds[3] - bounds[1]);
    const g = span < 1e-5 ? 0.01 : 0;
    m.fitBounds([[bounds[0] - g, bounds[1] - g], [bounds[2] + g, bounds[3] + g]], { padding: fitsPad ? p : 32, duration: fit === 0 || calm() ? 0 : 700, maxZoom: 16 });
    const c = m.getCenter();
    if (fit > 0) cb.current?.({ center: [c.lng, c.lat], zoom: m.getZoom() });
  }, [bounds, fit, state]);

  /* streets: fetched once when asked for, hidden again when switched off */
  useEffect(() => {
    const m = map.current;
    if (state !== "ready" || !m) return;
    const ours = (id: string) => id === "background" || id.startsWith("st-");
    const show = (on: boolean) => { for (const l of m.getStyle().layers ?? []) if (!ours(l.id)) { try { m.setLayoutProperty(l.id, "visibility", on && !(l.type === "line" && l.id.startsWith("boundary")) ? "visible" : "none"); } catch { /* absent */ } } };
    if (basemap === "plain") { show(false); return; }
    if (streets === "on") { show(true); return; }
    if (streets !== "idle") return;
    let gone = false;
    setStreets("loading");
    void import("@/components/map/basemap").then((base) => base.underlay(m, GROUND, m.getStyle().layers?.find((l) => l.id.startsWith("st-"))?.id)).then((ok) => {
      if (gone || !map.current) return;
      if (!ok) { setStreets("failed"); return; }
      /* The shared underlay masks everything outside India for the product's own maps. A general workspace maps data
         anywhere, so the mask is lifted here; national boundary lines stay hidden. */
      for (const id of ["india-mask", "india-edge"]) if (m.getLayer(id)) m.removeLayer(id);
      setStreets("on");
    }).catch(() => { if (!gone) setStreets("failed"); });
    return () => { gone = true; };
  }, [basemap, state, streets]);

  useEffect(() => { const m = map.current; if (!m || !el.current) return; const ro = new ResizeObserver(() => m.resize()); ro.observe(el.current); return () => ro.disconnect(); }, [state]);

  const said = `${label}. ${visible.length ? visible.map((b) => `${b.layer.name}: ${b.legend.title}, ${b.drawn.toLocaleString("en-GB")} rows`).join(". ") : "No layers are drawn"}.`;
  return (
    <div className="st-map" role="group" aria-label={said}>
      {state === "nogl" ? <SvgMap built={built} label={label} /> : <div ref={el} className="st-map-gl" />}
      {state === "loading" ? <p className="st-map-wait" role="status">Drawing the map</p> : null}
      {tip ? <p className="st-map-tip" style={{ left: tip.x, top: tip.y }} role="status">{tip.text}</p> : null}
      <p className="st-map-credit">
        {basemap === "streets" && streets === "failed" ? "Streets could not be loaded. The layers are drawn on a plain ground. " : null}
        {basemap === "streets" && streets === "on" ? "© OpenStreetMap contributors · OpenFreeMap" : null}
      </p>
    </div>
  );
}

/* ── the same features as SVG: no tiles, no WebGL, north at the top ───── */

export function SvgMap({ built, label, width = 800, height = 520, className = "" }: { built: Built[]; label: string; width?: number; height?: number; className?: string }) {
  const visible = built.filter((b) => b.layer.visible && b.features.length);
  const bounds = boundsOf(built);
  if (!bounds || !visible.length) return <div className={`st-svgmap is-empty ${className}`} role="img" aria-label={`${label}. No layers are drawn.`} />;
  const [w, s, e, n] = bounds;
  const k = Math.cos((((s + n) / 2) * Math.PI) / 180) || 1;
  const dx = Math.max((e - w) * k, 1e-6), dy = Math.max(n - s, 1e-6);
  const m = 36;
  const scale = Math.min((width - 2 * m) / dx, (height - 2 * m) / dy);
  const ox = (width - dx * scale) / 2, oy = (height - dy * scale) / 2;
  const P = ([x, y]: [number, number]): [number, number] => [Math.round((ox + (x - w) * k * scale) * 10) / 10, Math.round((oy + (n - y) * scale) * 10) / 10];
  return (
    <svg className={`st-svgmap ${className}`} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${label}. ${visible.map((b) => `${b.layer.name}: ${b.legend.title}`).join(". ")}.`} preserveAspectRatio="xMidYMid slice">
      <defs><filter id="st-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter></defs>
      <rect width={width} height={height} fill={BG} />
      {[...visible].reverse().map((b) => (
        <g key={b.layer.id} opacity={b.layer.opacity} filter={b.layer.kind === "heat" ? "url(#st-blur)" : undefined}>
          {b.features.map((f, i) => {
            if (f.kind === "cell") return <polygon key={i} points={f.ring.map((p) => P(p).join(",")).join(" ")} fill={f.color} stroke="#fff" strokeWidth={1} />;
            const [x, y] = P(f.at);
            return b.layer.kind === "heat"
              ? <circle key={i} cx={x} cy={y} r={Math.max(6, f.r * 0.7)} fill={f.color} opacity={0.08 + 0.2 * f.w} />
              : <circle key={i} cx={x} cy={y} r={Math.max(1.6, f.r * 0.8)} fill={f.color} stroke="#fff" strokeWidth={0.6} />;
          })}
        </g>
      ))}
    </svg>
  );
}

"use client";

/* A map piece. MapLibre draws the gallery's generated district from
   GeoJSON alone: no tiles and no third-party basemap are requested. The
   map exists only while the piece is on screen, so at most one or two
   WebGL contexts are alive however long the page is. Cooperative gestures
   keep the page scrolling: one finger scrolls, two fingers move the map. */

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Map as MLMap, MapGeoJSONFeature } from "maplibre-gl";
import { BOUNDS, RIVER, ROADS, type LngLat } from "./geo";
import { Tip, useInView, useSize, type TipState } from "./fig";

export type MapToggle = { id: string; label: string; on: boolean; layers: string[] };
export type MapLabel = { at: LngLat; text: string; tone?: "ink" | "quiet" };
export type FC = { type: "FeatureCollection"; features: { type: "Feature"; properties: Record<string, string | number>; geometry: { type: "Point"; coordinates: LngLat } | { type: "LineString"; coordinates: LngLat[] } | { type: "Polygon"; coordinates: LngLat[][] } }[] };
export const fc = (features: FC["features"]): FC => ({ type: "FeatureCollection", features });

const GROUND = { paper: "#f1ecdf", river: "#bcd3dc", riverEdge: "#a9c4cf", road: "#ffffff", roadEdge: "#d9d1bd", edge: "rgba(17,36,63,0.32)" };

export function MapFig({ label, bounds = BOUNDS, toggles, build, hover, tip, labels = [], cards, height, onToggle, maxZoom = 15 }: {
  label: string;
  bounds?: [LngLat, LngLat];
  toggles: MapToggle[];
  /** Adds the piece's sources and layers. Called once per map, after the ground is drawn. */
  build: (map: MLMap) => void;
  /** Layers whose features answer the pointer, topmost first. */
  hover: string[];
  tip: (f: MapGeoJSONFeature) => { title: string; lines: string[] };
  labels?: MapLabel[];
  /** Floating cards over the map: a legend, a readout. */
  cards?: ReactNode;
  height?: string;
  onToggle?: (on: Record<string, boolean>) => void;
  maxZoom?: number;
}) {
  const [viewRef, near] = useInView<HTMLDivElement>("250px", false);
  const [boxRef, size] = useSize<HTMLDivElement>(900, 520);
  const el = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MLMap | null>(null);
  const [ready, setReady] = useState(false);
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(toggles.map((t) => [t.id, t.on])));
  const [hint, setHint] = useState<TipState>(null);
  const live = useRef({ build, tip, hover, toggles, on, labels });
  live.current = { build, tip, hover, toggles, on, labels };

  useEffect(() => {
    if (!near || !el.current) return;
    let gone = false;
    let map: MLMap | null = null;
    void import("maplibre-gl").then((ml) => {
      if (gone || !el.current) return;
      ml.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
      map = new ml.Map({
        container: el.current,
        style: { version: 8, sources: {}, layers: [{ id: "ground", type: "background", paint: { "background-color": GROUND.paper } }] },
        bounds, fitBoundsOptions: { padding: 28 }, maxZoom, minZoom: 8.5,
        maxBounds: [[BOUNDS[0][0] - 0.25, BOUNDS[0][1] - 0.2], [BOUNDS[1][0] + 0.25, BOUNDS[1][1] + 0.2]],
        attributionControl: false, cooperativeGestures: true, dragRotate: false, pitchWithRotate: false, touchPitch: false,
      });
      mapRef.current = map;
      map.touchZoomRotate.disableRotation();
      map.addControl(new ml.NavigationControl({ showCompass: false }), "bottom-right");
      const m = map;
      m.on("load", () => {
        if (gone) return;
        m.addSource("gl-river", { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: RIVER } } });
        m.addSource("gl-roads", { type: "geojson", data: { type: "FeatureCollection", features: ROADS.map((r) => ({ type: "Feature" as const, properties: {}, geometry: { type: "LineString" as const, coordinates: r } })) } });
        m.addSource("gl-edge", { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [[BOUNDS[0][0], BOUNDS[0][1]], [BOUNDS[1][0], BOUNDS[0][1]], [BOUNDS[1][0], BOUNDS[1][1]], [BOUNDS[0][0], BOUNDS[1][1]], [BOUNDS[0][0], BOUNDS[0][1]]] } } });
        const round = { "line-cap": "round" as const, "line-join": "round" as const };
        m.addLayer({ id: "gl-river-edge", type: "line", source: "gl-river", layout: round, paint: { "line-color": GROUND.riverEdge, "line-width": ["interpolate", ["linear"], ["zoom"], 9, 7, 14, 40] } });
        m.addLayer({ id: "gl-river", type: "line", source: "gl-river", layout: round, paint: { "line-color": GROUND.river, "line-width": ["interpolate", ["linear"], ["zoom"], 9, 5, 14, 36] } });
        m.addLayer({ id: "gl-roads-edge", type: "line", source: "gl-roads", layout: round, paint: { "line-color": GROUND.roadEdge, "line-width": ["interpolate", ["linear"], ["zoom"], 9, 3.4, 14, 11] } });
        m.addLayer({ id: "gl-roads", type: "line", source: "gl-roads", layout: round, paint: { "line-color": GROUND.road, "line-width": ["interpolate", ["linear"], ["zoom"], 9, 1.8, 14, 8] } });
        m.addLayer({ id: "gl-edge", type: "line", source: "gl-edge", paint: { "line-color": GROUND.edge, "line-width": 1, "line-dasharray": [3, 3] } });
        live.current.build(m);
        for (const t of live.current.toggles) for (const id of t.layers) if (m.getLayer(id)) m.setLayoutProperty(id, "visibility", live.current.on[t.id] ? "visible" : "none");
        for (const l of live.current.labels) {
          const d = document.createElement("span");
          d.className = `gl-map-label${l.tone === "quiet" ? " is-quiet" : ""}`;
          d.textContent = l.text;
          d.setAttribute("aria-hidden", "true");
          new ml.Marker({ element: d, anchor: "bottom", offset: [0, -9] }).setLngLat(l.at).addTo(m);
        }
        setReady(true);
      });
      const point = (e: { point: { x: number; y: number } }) => {
        const layers = live.current.hover.filter((id) => m.getLayer(id) && m.getLayoutProperty(id, "visibility") !== "none");
        const f = layers.length ? m.queryRenderedFeatures([[e.point.x - 3, e.point.y - 3], [e.point.x + 3, e.point.y + 3]], { layers })[0] : undefined;
        m.getCanvas().style.cursor = f ? "pointer" : "";
        setHint(f ? { x: e.point.x, y: e.point.y, ...live.current.tip(f) } : null);
      };
      m.on("mousemove", point);
      m.on("click", point);
      m.on("mouseout", () => setHint(null));
      m.on("movestart", () => setHint(null));
    });
    return () => { gone = true; setReady(false); setHint(null); mapRef.current = null; map?.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the map is built once per time on screen; later changes go through `live`
  }, [near]);

  const flip = (id: string) => {
    const next = { ...on, [id]: !on[id] };
    setOn(next);
    onToggle?.(next);
    const m = mapRef.current;
    const t = toggles.find((x) => x.id === id);
    if (m && t) for (const lid of t.layers) if (m.getLayer(lid)) m.setLayoutProperty(lid, "visibility", next[id] ? "visible" : "none");
  };

  return (
    <div ref={viewRef} className="gl-map" style={height ? { height } : undefined}>
      <div ref={boxRef} className="gl-map-box">
        <div ref={el} className={`gl-map-canvas${ready ? " is-ready" : ""}`} role="application" aria-label={`${label}. Drag to move, use the plus and minus buttons or hold Control and scroll to zoom.`} />
        <Tip tip={hint} w={size.w} />
      </div>
      <div className="gl-layers" role="group" aria-label="Map layers">
        {toggles.map((t) => <button key={t.id} type="button" aria-pressed={on[t.id]} onClick={() => flip(t.id)}><i aria-hidden />{t.label}</button>)}
      </div>
      {cards}
    </div>
  );
}

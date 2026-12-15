// Vector overlays for one atlas region, from OpenStreetMap data served as
// OpenMapTiles-schema vector tiles by OpenFreeMap (fetched by fetch-osm.mjs into
// the cache). Coordinates are written as [u, v] in 0..1 across the region's bbox
// (u east, v south), rounded to 1e-4, after Douglas-Peucker simplification.
import fs from "node:fs";
const [region, cache] = process.argv.slice(2);
const R = JSON.parse(fs.readFileSync("scripts/atlas/regions.json", "utf8"))[region];
const osm = JSON.parse(fs.readFileSync(`${cache}/${region}-osm.json`, "utf8"));
const [a, b, c, d] = R.bbox;
const uv = ([lon, lat]) => [+((lon - a) / (c - a)).toFixed(4), +((d - lat) / (d - b)).toFixed(4)];
const inside = ([u, v]) => u >= -0.02 && u <= 1.02 && v >= -0.02 && v <= 1.02;
function dp(pts, eps) {
  if (pts.length < 3) return pts;
  let idx = 0, max = 0;
  const [x1, y1] = pts[0], [x2, y2] = pts[pts.length - 1];
  const L = Math.hypot(x2 - x1, y2 - y1) || 1e-9;
  for (let i = 1; i < pts.length - 1; i++) {
    const dd = Math.abs((y2 - y1) * pts[i][0] - (x2 - x1) * pts[i][1] + x2 * y1 - y2 * x1) / L;
    if (dd > max) { max = dd; idx = i; }
  }
  return max > eps ? [...dp(pts.slice(0, idx + 1), eps).slice(0, -1), ...dp(pts.slice(idx), eps)] : [pts[0], pts[pts.length - 1]];
}
const lines = (g) => g.type === "LineString" ? [g.coordinates] : g.type === "MultiLineString" ? g.coordinates : g.type === "Polygon" ? g.coordinates : g.type === "MultiPolygon" ? g.coordinates.flat() : [];
const prep = (coords, eps) => dp(coords.map(uv), eps).filter(inside);
// A closed ring has equal ends, which Douglas-Peucker cannot measure against: simplify its two halves.
const ring = (coords, eps) => { const p = coords.map(uv); const m = p.length >> 1; return [...dp(p.slice(0, m + 1), eps).slice(0, -1), ...dp(p.slice(m), eps)]; };
const out = { rivers: [], water: [], parks: [], towns: [], villages: [], peaks: [], roads: [] };
for (const f of osm.waterway ?? []) if (f.properties.class === "river") for (const l of lines(f.geometry)) { const p = prep(l, 0.0006); if (p.length > 1) out.rivers.push(p); }
for (const f of osm.water ?? []) for (const r of lines(f.geometry)) { const p = ring(r, 0.0005); if (p.length > 3 && p.some(inside)) out.water.push(p); }
for (const f of osm.park ?? []) for (const r of lines(f.geometry)) { const p = ring(r, 0.0012); if (p.length > 3 && p.some(inside)) out.parks.push({ name: f.properties.name ?? f.properties["name:en"] ?? null, cls: f.properties.class, ring: p }); }
for (const f of osm.transportation ?? []) if (["trunk", "primary", "motorway"].includes(f.properties.class)) for (const l of lines(f.geometry)) { const p = prep(l, 0.0008); if (p.length > 1) out.roads.push(p); }
const seen = new Set();
for (const f of osm.place ?? []) {
  const p = uv(f.geometry.coordinates); if (!inside(p) || p[0] < 0 || p[0] > 1 || p[1] < 0 || p[1] > 1) continue;
  const name = f.properties["name:en"] ?? f.properties.name_en ?? f.properties.name;
  const key = `${f.properties.class}:${name}:${p}`; if (seen.has(key)) continue; seen.add(key);
  if (f.properties.class === "town" || f.properties.class === "city") out.towns.push({ name, p, rank: f.properties.rank ?? null });
  else if (f.properties.class === "village" || f.properties.class === "hamlet") out.villages.push(p);
}
for (const f of osm.mountain_peak ?? []) { const p = uv(f.geometry.coordinates); if (p[0] >= 0 && p[0] <= 1 && p[1] >= 0 && p[1] <= 1) out.peaks.push({ name: f.properties["name:en"] ?? f.properties.name ?? null, ele: f.properties.ele ?? null, p }); }
// Merge duplicate town points that came from several tiles.
const towns = new Map(); for (const t of out.towns) if (!towns.has(t.name)) towns.set(t.name, t); out.towns = [...towns.values()];
const vs = new Set(); out.villages = out.villages.filter((p) => { const k = p.join(); if (vs.has(k)) return false; vs.add(k); return true; });
fs.writeFileSync(`public/atlas/${region}/vectors.json`, JSON.stringify({ source: "OpenStreetMap contributors (ODbL), via OpenFreeMap vector tiles", ...out }));
console.log(region, Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length])), (fs.statSync(`public/atlas/${region}/vectors.json`).size / 1024).toFixed(0) + "k");
console.log(out.towns.map((t) => t.name).join(", "));

/* ════════════════════════════════════════════════════════════════════
   Where the Model Library's sample areas sit on the painted city.

   The panorama is the ward and the streets around it, painted from the
   same model as every other painting (scripts/survey-art/paint.js), so a
   point on the ground in metres lands on the right painted pixel through
   the panorama's own projector. Each sample area is one city block,
   bounded by the painted streets, so a tinted ward follows the kerbs of
   the picture. The sample animals and sightings are pinned on dogs that
   are actually painted there.

   Nothing here is data: the areas, counts and records are the models'
   own sample inputs (src/lib/models), placed on an illustrative city.
   ════════════════════════════════════════════════════════════════════ */

import panoJson from "../art/panorama.json";
import wardJson from "../art/ward.json";
import { projector, type Man, type Pt } from "../geo";

type Place = { id: string; base: number[]; at: number[]; map: number[] };
type Animal = { id: string; kind?: string; tag?: string; map: number[] };

export const PANO = panoJson as unknown as Man & { places: Place[] };
const WARD = wardJson as unknown as Man & { animals: Animal[] };
export const PW = PANO.w, PH = PANO.h;
export const toPano = projector(PANO);

/* the painted streets, in metres, with their widths (paint.js: XS and YS). x runs east, y south. */
const STREET_X: Record<string, number> = { "-152": 7, "-80": 7, "0": 9, "86": 8, "164": 7 };
const STREET_Y: Record<string, number> = { "-128": 6, "-64": 8, "0": 14, "60": 7, "122": 6 };

/** A sample area: one block of the painted city, between four streets. */
export type AreaShape = { name: string; points: string; c: Pt; label: Pt; bbox: [number, number, number, number] };

/* The six sample areas the coverage and planning examples name, as a ring of blocks around the
   market crossroads. Ward 12 is the block with the vacant plot, as everywhere else on the site. */
const BLOCKS: Record<string, [number, number, number, number]> = {
  "Ward 12": [-80, 0, 0, 60],      // the vacant plot and the houses behind it
  "Ward 14": [-80, 0, -64, 0],     // the ward office, the bus stop and the banyan
  "Ward 18": [0, 86, -64, 0],      // the hospital
  "Ward 15": [0, 86, 0, 60],       // the birth control centre
  "Ward 21": [-80, 0, 60, 122],    // the houses south of the plot
  "Ward 22": [0, 86, -128, -64],   // the houses north of the hospital
};

const r1 = (n: number) => Math.round(n * 10) / 10;

function shape(name: string, [x0, x1, y0, y1]: [number, number, number, number]): AreaShape {
  /* the block stops at the kerb, so the streets between areas stay visible */
  const ix0 = x0 + (STREET_X[String(x0)] ?? 7) / 2 + 1, ix1 = x1 - (STREET_X[String(x1)] ?? 7) / 2 - 1;
  const iy0 = y0 + (STREET_Y[String(y0)] ?? 6) / 2 + 1, iy1 = y1 - (STREET_Y[String(y1)] ?? 6) / 2 - 1;
  const q = [toPano(ix0, iy0), toPano(ix1, iy0), toPano(ix1, iy1), toPano(ix0, iy1)];
  const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]);
  const c = toPano((ix0 + ix1) / 2, (iy0 + iy1) / 2);
  /* a label sits in the part of the block the painting shows */
  const label: Pt = [r1(Math.min(Math.max(c[0], 140), PW - 140)), r1(Math.min(Math.max(c[1], 120), PH - 90))];
  return { name, points: q.map((p) => `${p[0]},${p[1]}`).join(" "), c, label, bbox: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
}

export const AREAS: Record<string, AreaShape> = Object.fromEntries(Object.entries(BLOCKS).map(([n, b]) => [n, shape(n, b)]));
export const areaOf = (name: string): AreaShape | null => AREAS[name] ?? null;

/** A place on the panorama by id (office, banyan, market, hospital, abc, plot, bus, lab, van). */
export function placeOf(id: string): Place {
  const p = PANO.places.find((x) => x.id === id);
  if (!p) throw new Error(`The panorama holds no "${id}"`);
  return p;
}

/** The ward's painted dogs, on the panorama (the two paintings share one ground). */
export const DOGS = WARD.animals.filter((a) => a.kind === "dog").map((a) => ({ id: a.id, marked: a.tag === "notch", map: a.map as Pt, at: toPano(a.map[0], a.map[1]) }));
export const dog = (id: string) => DOGS.find((d) => d.id === id)!;

/** The dogs painted inside an area's block. */
export function dogsIn(name: string) {
  const b = BLOCKS[name];
  if (!b) return [];
  return DOGS.filter((d) => d.map[0] > b[0] && d.map[0] < b[1] && d.map[1] > b[2] && d.map[1] < b[3]);
}

/** The survey route around an area: its four streets, walked once, starting at the corner nearest the plot's bus stop. */
export function routeAround(name: string): string {
  const b = BLOCKS[name];
  if (!b) return "";
  const [x0, x1, y0, y1] = b;
  const q = [toPano(x0, y0), toPano(x1, y0), toPano(x1, y1), toPano(x0, y1), toPano(x0, y0)];
  return `M${q.map((p) => `${p[0]} ${p[1]}`).join(" L")}`;
}

/* The re-identification example places its records in metres around the sighting. On the painting
   the sighting is the notched dog by the banyan. Each record keeps its direction and its order of
   distance; distance is drawn on a square-root scale so the near and the far both fit the picture.
   The true distances travel with the result and are what the card shows. */
const SIGHTING_DOG = "d-banyan-3";
const K = 2.5;
export function reidPoints(sighting: { x: number; y: number }, records: { id: string; x: number; y: number }[]) {
  const home = dog(SIGHTING_DOG).map;
  const at = (x: number, y: number): Pt => {
    const dx = x - sighting.x, dy = y - sighting.y, d = Math.hypot(dx, dy);
    if (!d) return toPano(home[0], home[1]);
    const r = K * Math.sqrt(d);
    return toPano(home[0] + (dx / d) * r, home[1] + (dy / d) * r);
  };
  return { sighting: toPano(home[0], home[1]), records: Object.fromEntries(records.map((r) => [r.id, at(r.x, r.y)])) as Record<string, Pt> };
}

/** The smallest painting rectangle holding some points, with a margin. */
export function around(points: Pt[], pad = 120): [number, number, number, number] {
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
}

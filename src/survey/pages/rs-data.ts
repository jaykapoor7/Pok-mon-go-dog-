/* Research: one small demonstration dataset, counted from the painted tank.

   The areas are the product's round areas laid over the painting. Each
   surveyed area is given a count of records; the areas nobody walked are
   kept apart and carry no number. The hero, the chart and the notebook
   all read these same figures, so the page agrees with itself. */

import { lattice, type Area } from "../geo";
import { manifest } from "../fx/Scene";

export const TANK = manifest("tank");
const R = 9;
const G = lattice(TANK, [], R);
export const AREA_R = { rx: G.rx, ry: G.ry };

/* the water, as a tilted oval in the painting's own pixels */
const inLake = (x: number, y: number) => { const dx = x - 790, dy = y - 500, c = Math.cos(0.36), s = Math.sin(0.36); const a = dx * c + dy * s, b = -dx * s + dy * c; return (a / 560) ** 2 + (b / 215) ** 2 < 1; };
const onPaper = (a: Area) => { const u = a.c[0] / TANK.w, v = a.c[1] / TANK.h; return u > 0.07 && u < 0.95 && v > 0.1 && v < 0.9 && !inLake(a.c[0], a.c[1]); };

export type Cell = Area & { records: number; level: 0 | 1 | 2 | 3 };
export const CELLS: Cell[] = G.cover(onPaper).map((a) => {
  const u = a.c[0] / TANK.w, v = a.c[1] / TANK.h;
  const walked = !(u > 0.5 && v < 0.42) && !(u > 0.86);
  const records = walked ? 1 + (((a.i * 5 + a.j * 3) % 6) + 6) % 6 : 0;
  return { ...a, records, level: !walked ? 0 : records <= 2 ? 1 : records <= 4 ? 2 : 3 };
});
export const SURVEYED = CELLS.filter((c) => c.level > 0);
export const UNSURVEYED = CELLS.filter((c) => c.level === 0);
export const RECORDS = SURVEYED.reduce((n, c) => n + c.records, 0);
export const WITH_STERILISATION = SURVEYED.filter((c) => c.records > 1).length;

export const MONTHS = ["Apr", "May", "Jun", "Jul", "Aug", "Sep"];
export const MONTH_NAMES = ["April", "May", "June", "July", "August", "September"];
/** Records on file by the end of each month. The last month is the whole dataset. */
export const BY_MONTH = [0.26, 0.41, 0.58, 0.72, 0.88, 1].map((f) => Math.round(RECORDS * f));

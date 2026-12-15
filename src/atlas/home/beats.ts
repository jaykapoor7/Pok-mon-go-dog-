/* The homepage story as a timeline in scroll units (one unit is most of a
   screen). Each beat names a camera pose on the hero specimen and the state
   of the surface; everything between beats is interpolated, so the
   landscape never cuts. Poses are in kilometres and degrees. */

import type { Pose } from "../engine/stage";

const deg = (d: number) => (d * Math.PI) / 180;
const P = (tx: number, ty: number, tz: number, dist: number, az: number, el: number, fov = 30): Pose => ({ target: [tx, ty, tz], dist, az: deg(az), el: deg(el), fov });

export type Beat = { u: number; pose: Pose; phone?: Pose };

/** Chapter positions, in scroll units. */
export const U = {
  open: 0,
  specimen: 1,
  water: 2,
  habitat: 2.75,
  climate: 3.55,
  people: 4.35,
  meet: 5.15,
  records: 6.05,
  integrate: 6.8,
  relate: 7.5,
  history: 8.2,
  loop: 9.1,
  see: 10.2,
  act: 11.35,
  ask: 12.5,
  end: 13.7,
} as const;

export const BEATS: Beat[] = [
  { u: U.open, pose: P(-6, 0.4, 0.5, 66, 72, 13, 36), phone: P(-3, 0.4, 2, 96, 66, 22, 40) },
  { u: U.specimen, pose: P(2, -0.6, 0, 128, 38, 31), phone: P(0, -0.6, 0, 210, 30, 36, 36) },
  { u: U.water, pose: P(9, 0, -3, 96, 18, 40), phone: P(8, 0, -3, 150, 18, 44, 36) },
  { u: U.habitat, pose: P(0, 0, -6, 104, -8, 46), phone: P(0, 0, -6, 170, -8, 50, 36) },
  { u: U.climate, pose: P(-4, 0, -1, 112, -28, 40), phone: P(-4, 0, -1, 180, -28, 46, 36) },
  { u: U.people, pose: P(6, 0, 8, 74, 24, 47), phone: P(6, 0, 8, 120, 24, 52, 36) },
  { u: U.meet, pose: P(4, 0, 6, 92, 8, 58), phone: P(4, 0, 6, 150, 8, 62, 36) },
  { u: U.records, pose: P(0, 0, 2, 108, 14, 52), phone: P(0, 0, 2, 175, 14, 58, 36) },
  { u: U.integrate, pose: P(0, 0, 2, 108, 14, 52), phone: P(0, 0, 2, 175, 14, 58, 36) },
  { u: U.relate, pose: P(2, 0, 4, 98, 30, 46), phone: P(2, 0, 4, 160, 30, 52, 36) },
  { u: U.history, pose: P(6, 0, 8, 84, 36, 42), phone: P(6, 0, 8, 140, 36, 48, 36) },
  { u: U.loop, pose: P(0, -1, 0, 150, 30, 34), phone: P(0, -1, 0, 230, 30, 40, 36) },
  { u: U.see, pose: P(4, 0, 5, 86, 10, 62), phone: P(4, 0, 6, 135, 10, 66, 36) },
  { u: U.act, pose: P(6, 0, 7, 76, 2, 66), phone: P(6, 0, 7, 125, 2, 68, 36) },
  { u: U.ask, pose: P(5, 0, 6, 82, -6, 60), phone: P(5, 0, 6, 130, -6, 64, 36) },
  { u: U.end, pose: P(5, 0, 6, 82, -6, 60), phone: P(5, 0, 6, 130, -6, 64, 36) },
];

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ramp = (u: number, a: number, b: number) => clamp((u - a) / (b - a));
/** 0 before a, rising to 1 by b, holding, falling back to 0 between c and d. */
export const band = (u: number, a: number, b: number, c: number, d: number) => Math.min(ramp(u, a, b), 1 - ramp(u, c, d));
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

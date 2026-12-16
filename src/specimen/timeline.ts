/* The homepage world as a timeline in scroll units (one unit is most of a
   screen). Chapters 01 to 03 share one stage; everything between the
   positions below is interpolated, so the camera never cuts. */

export const T = {
  hero: 0,
  observe: 1.15,
  structure: 2.2,
  connect: 3.3,
  analyse: 4.4,
  act: 5.5,
  apps: 6.9,
  /** One unit per application after `apps`. */
  appStep: 1,
  end: 13.2,
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ramp = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** 0 outside [a, d], 1 inside [b, c], eased ramps between. */
export const band = (v: number, a: number, b: number, c: number, d: number) => ease(ramp(v, a, b)) * (1 - ease(ramp(v, c, d)));

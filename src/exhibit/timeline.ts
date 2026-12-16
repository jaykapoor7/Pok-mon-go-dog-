/* The homepage stage as a timeline in scroll units (one unit is most of a
   screen). The stage carries chapters 01 to 06; every value between these
   positions is interpolated, so the camera never cuts. */

export const T = {
  hero: 0,
  apart: 1.15,
  register: 2.3,
  history: 3.45,
  pattern: 4.6,
  plan: 5.75,
  end: 7.0,
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ramp = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** 0 outside [a, d], 1 inside [b, c], eased ramps between. */
export const band = (v: number, a: number, b: number, c: number, d: number) => ease(ramp(v, a, b)) * (1 - ease(ramp(v, c, d)));

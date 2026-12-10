/* The application pages' camera, shared by the server-drawn opening and
   the four-platform scene that moves in the browser.

   A frame of a given aspect ratio looks at a painting. `Cam` is where it
   looks (a painted point, in the painting's own pixels) and how close it
   stands. The painting is moved and scaled so that point sits at the
   centre of the frame, never so far that paper shows past its edge. A
   painted point can then be found inside the frame, so an HTML label
   follows the thing it names as the camera moves. */

export type Cam = [number, number, number];
export type Size = { w: number; h: number };
export type Shot = { tx: number; ty: number; z: number; tall: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const r3 = (n: number) => Math.round(n * 1000) / 1000;

/** Where the painting stands inside a frame of `ratio` (width over height) for camera `c`. */
export function shot(m: Size, c: Cam, ratio: number): Shot {
  const tall = m.w / m.h / ratio; // the frame's height, in heights of the painting at zoom 1
  const z = Math.max(c[2], tall, 1);
  return { z, tall, tx: r3(clamp(0.5 - (c[0] / m.w) * z, 1 - z, 0)), ty: r3(clamp(0.5 * tall - (c[1] / m.h) * z, tall - z, 0)) };
}

/** The CSS transform that puts the painting where `s` says (transform-origin 0 0). */
export const camera = (s: Shot) => `translate(${r3(s.tx * 100)}%, ${r3(s.ty * 100)}%) scale(${s.z})`;

/** A painted point as a position inside the frame, in percent. */
export function spot(m: Size, s: Shot, p: number[]) {
  return { x: r3(((p[0] / m.w) * s.z + s.tx) * 100), y: r3((((p[1] / m.h) * s.z + s.ty) / s.tall) * 100) };
}

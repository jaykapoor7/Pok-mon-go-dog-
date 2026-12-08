/* The paintings' own geometry, so that anything drawn over a painting sits
   exactly on the painted thing. A painting is an axonometric view of the
   ward: a ground point (x east, y south, in metres) lands at

     X = ox + s (x cos θ − y sin θ)
     Y = oy + s k (x sin θ + y cos θ) − s hz z

   with every number in the painting's manifest (src/survey/art/*.json).
   Height is a pure shift up the screen, which is why the stack's layers
   can lift straight off the ground and still be true to the picture. */

export type Man = { w: number; h: number; s: number; k: number; hz: number; theta: number; ox: number; oy: number };
export type Pt = [number, number];

const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;

export function projector(m: Man) {
  const c = Math.cos(m.theta), s = Math.sin(m.theta);
  return (x: number, y: number, z = 0): Pt => [r1(m.ox + m.s * (x * c - y * s)), r1(m.oy + m.s * m.k * (x * s + y * c) - m.s * m.hz * z)];
}

/** A painted point as a position inside the painting's box. */
export const at = (m: Man, p: number[]) => ({ left: `${r2((p[0] / m.w) * 100)}%`, top: `${r2((p[1] / m.h) * 100)}%` });

/** A ground circle of r metres is an upright ellipse on the painting. */
export const ring = (m: Man, r: number) => ({ rx: r1(m.s * r), ry: r1(m.s * m.k * r) });

export type Area = { key: string; i: number; j: number; map: Pt; c: Pt; n: number; marked: number };

/* Round areas, packed as the product packs them (it draws its H3 cells
   round, never as hexagons). Every animal belongs to its nearest centre.
   The counts are counted from the painting itself: nothing is typed in. */
export function lattice(m: Man, pts: { map: number[]; tag?: string }[], r: number, origin: Pt = [0, 0]) {
  const P = projector(m);
  const dx = 2 * r, dy = r * Math.sqrt(3);
  const centre = (i: number, j: number): Pt => [origin[0] + i * dx + (j & 1 ? r : 0), origin[1] + j * dy];
  const nearest = (x: number, y: number): [number, number] => {
    const j0 = Math.round((y - origin[1]) / dy);
    let best: [number, number] = [0, 0], d = Infinity;
    for (let j = j0 - 1; j <= j0 + 1; j++) {
      const i0 = Math.round((x - origin[0] - (j & 1 ? r : 0)) / dx);
      for (let i = i0 - 1; i <= i0 + 1; i++) { const c = centre(i, j), e = Math.hypot(c[0] - x, c[1] - y); if (e < d) { d = e; best = [i, j]; } }
    }
    return best;
  };
  const cells = new Map<string, Area>();
  const cell = (i: number, j: number) => {
    const key = `${i},${j}`;
    let a = cells.get(key);
    if (!a) { const mp = centre(i, j); a = { key, i, j, map: mp, c: P(mp[0], mp[1]), n: 0, marked: 0 }; cells.set(key, a); }
    return a;
  };
  for (const p of pts) { const [i, j] = nearest(p.map[0], p.map[1]); const a = cell(i, j); a.n++; if (p.tag) a.marked++; }
  /** Every area whose centre passes `keep`, counted or not, within a generous range of the origin. */
  const cover = (keep: (a: Area) => boolean, span = 16) => {
    const out: Area[] = [];
    for (let j = -span; j <= span; j++) for (let i = -span; i <= span; i++) { const key = `${i},${j}`; const had = cells.has(key); const a = cell(i, j); if (keep(a)) out.push(a); else if (!had) cells.delete(key); }
    return out;
  };
  return { cells, cover, ...ring(m, r * 0.94) };
}

/** A gentle arc between two painted points, bowed upward as a thrown line would be. */
export function arc(a: number[], b: number[], bow = 0.18): string {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return `M${r1(a[0])} ${r1(a[1])} Q${r1(mx)} ${r1(my - d * bow)} ${r1(b[0])} ${r1(b[1])}`;
}

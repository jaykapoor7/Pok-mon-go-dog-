/* The illustrative surveillance scenario (scripts/atlas/scenario.mjs), and
   its drawing onto the specimen: H3 cells filled by the share of simulated
   runs in which the cell is infected by a given day, hatched where the runs
   disagree, outlined where a plan sends a team. */

import { roundRing } from "@/lib/spatial/round";

export type Strategy = "none" | "ring" | "guided";
export type Scenario = {
  label: string; days: number; runs: number; res: number; assumptions: string[];
  cells: { id: string; c: [number, number]; ring: [number, number][]; cattle: number; suit: number; t: number; near?: string }[];
  herds: { p: [number, number]; head: number }[];
  markets: { name: string; p: [number, number] }[];
  strategies: Record<Strategy, { totals: [number, number, number][]; weeks: number[][]; reports: [number, number][]; vaccinated: number }>;
};

export const STRATEGY_NAMES: Record<Strategy, string> = { none: "No intervention", ring: "Ring vaccination, 5 km", guided: "Model-guided vaccination" };

/* Areas are drawn round, as everywhere in Junewell: an analysis cell, not a boundary. */
export async function loadScenario(): Promise<Scenario> {
  const s: Scenario = await fetch("/atlas/hero/scenario.json").then((r) => r.json());
  for (const c of s.cells) c.ring = roundRing(c.ring, 0.94);
  return s;
}

/** Share of runs (0..1) in which cell i is infected by `day`, interpolated between weekly steps. */
export function riskAt(s: Scenario, strat: Strategy, i: number, day: number): number {
  const w = s.strategies[strat].weeks;
  const k = Math.min(w.length - 1, Math.max(0, day / 7));
  const a = Math.floor(k), b = Math.min(w.length - 1, a + 1), f = k - a;
  return (w[a][i] * (1 - f) + w[b][i] * f) / 100;
}

// Sequential ramp for probability: pale sand to cinnabar. Uncertainty is hatched.
const STOPS: [number, [number, number, number]][] = [[0, [241, 226, 176]], [0.35, [233, 170, 74]], [0.7, [209, 104, 48]], [1, [160, 48, 34]]];
export function rampColor(t: number): [number, number, number] {
  for (let i = 1; i < STOPS.length; i++) if (t <= STOPS[i][0]) {
    const [a, ca] = STOPS[i - 1], [b, cb] = STOPS[i], f = (t - a) / (b - a);
    return [0, 1, 2].map((k) => Math.round(ca[k] + (cb[k] - ca[k]) * f)) as [number, number, number];
  }
  return STOPS[STOPS.length - 1][1];
}

export type RiskLayer = { mode: "risk" | "suit" | "plan"; day: number; strat: Strategy; plan?: Set<number>; selected?: number | null };

/** Draw the cells for one state into a canvas in the region's [u, v] space. */
export function drawRisk(canvas: HTMLCanvasElement, s: Scenario, L: RiskLayer, aspect: number) {
  const w = canvas.width, h = Math.round(w * aspect);
  if (canvas.height !== h) canvas.height = h;
  const g = canvas.getContext("2d")!;
  g.clearRect(0, 0, w, h);
  const maxSuit = Math.max(...s.cells.map((c) => c.suit * Math.sqrt(c.cattle)));
  const path = (ring: [number, number][]) => { g.beginPath(); ring.forEach(([u, v], k) => (k ? g.lineTo(u * w, v * h) : g.moveTo(u * w, v * h))); g.closePath(); };
  s.cells.forEach((c, i) => {
    let p: number;
    if (L.mode === "suit") p = c.cattle ? (c.suit * Math.sqrt(c.cattle)) / maxSuit : 0;
    else p = riskAt(s, L.strat, i, L.day);
    if (p < 0.02 && !(L.plan?.has(i)) && L.selected !== i) return;
    path(c.ring);
    if (p >= 0.02) {
      const [r, gg, b] = rampColor(Math.min(1, p));
      g.fillStyle = `rgba(${r},${gg},${b},${(0.35 + 0.6 * Math.min(1, p * 1.4)).toFixed(3)})`;
      g.fill();
      // Hatch where the runs disagree most (between a fifth and four fifths of runs).
      if (L.mode === "risk" && p > 0.2 && p < 0.8) {
        g.save(); g.clip();
        g.strokeStyle = "rgba(255,250,240,0.55)"; g.lineWidth = Math.max(1, w / 1400);
        const step = w / 260;
        for (let x = -h; x < w; x += step) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); }
        g.restore();
      }
    }
    g.lineWidth = Math.max(1, w / 1600);
    g.strokeStyle = "rgba(30,30,28,0.18)";
    path(c.ring); g.stroke();
    if (L.plan?.has(i)) { g.lineWidth = w / 520; g.strokeStyle = "rgba(47,107,255,0.95)"; path(c.ring); g.stroke(); }
    if (L.selected === i) { g.lineWidth = w / 380; g.strokeStyle = "rgba(255,255,255,0.98)"; path(c.ring); g.stroke(); }
  });
}

/** The model-guided plan at a given day: cells ranked by expected new infections. */
export function guidedPlan(s: Scenario, day: number, n: number, km: [number, number]): number[] {
  const known = new Set(s.strategies.none.reports.filter(([, d]) => d <= day).map(([c]) => c));
  const [kmX, kmY] = km;
  const score = s.cells.map((c, i) => {
    let f = 0;
    for (const k of known) { const o = s.cells[k]; const d = Math.hypot((c.c[0] - o.c[0]) * kmX, (c.c[1] - o.c[1]) * kmY); if (d <= 12) f += Math.exp(-d / 3); }
    return [i, f * c.suit * Math.sqrt(c.cattle)] as [number, number];
  });
  return score.filter((x) => x[1] > 0 && !known.has(x[0])).sort((a, b) => b[1] - a[1]).slice(0, n).map(([i]) => i);
}

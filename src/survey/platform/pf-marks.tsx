/* What the platform pages draw on a painting, in the painting's own
   pixels: rings under things, outlined buildings, routes and links,
   round areas, numbered stops. Every mark animates from one switch: the
   layer it belongs to is on (pf-scene.tsx), and the scene has come into
   view. The manifests say where each painted thing stands, so a mark
   sits exactly on the building, person or animal it is about. */

import type { CSSProperties, ReactNode } from "react";
import banyan from "../art/banyan.json";
import centre from "../art/centre.json";
import farm from "../art/farm.json";
import hospital from "../art/hospital.json";
import lab from "../art/lab.json";
import office from "../art/office.json";
import plot from "../art/plot.json";
import ward from "../art/ward.json";
import world from "../art/world.json";
import type { ArtName } from "../art";
import { arc, projector, ring as groundRing } from "../geo";
import type { Manifest, Thing } from "../fx/Scene";

const ALL = { banyan, centre, farm, hospital, lab, office, plot, ward, world } as unknown as Record<string, Manifest>;
export type Painted = "banyan" | "centre" | "farm" | "hospital" | "lab" | "office" | "plot" | "ward" | "world";
export const man = (name: Painted): Manifest => { const m = ALL[name]; return { ...m, places: m.places ?? [], animals: m.animals ?? [], people: m.people ?? [] }; };
/** A painted thing by id. Throws at build time if the painting does not hold it. */
export function at(m: Manifest, id: string): Thing {
  const t = [...m.places, ...m.people, ...m.animals].find((x) => x.id === id);
  if (!t) throw new Error(`The painting holds no "${id}"`);
  return t;
}
export const base = (m: Manifest, id: string) => at(m, id).base as [number, number];
export const top = (m: Manifest, id: string, dy = 0) => { const t = at(m, id).at; return [t[0], t[1] - dy] as [number, number]; };
export const polyOf = (m: Manifest, id: string) => (at(m, id).poly ?? []) as number[][];
export { arc, projector, groundRing };
export type { ArtName };

export type Tone = "pf" | "ink" | "flame" | "ok" | "mute";
const v = (i?: number): CSSProperties | undefined => (i === undefined ? undefined : ({ ["--i" as string]: i }) as CSSProperties);
const cls = (k: string, tone: Tone = "pf", extra = "") => `pf-m pf-m-${k} is-${tone}${extra ? ` ${extra}` : ""}`;

/** A ring on the ground under a painted thing. `r` is the horizontal radius in painting pixels. */
export function Ring({ c, r = 22, tone, i, fill = false, k = 0.62 }: { c: number[]; r?: number; tone?: Tone; i?: number; fill?: boolean; k?: number }) {
  return <ellipse className={cls("ring", tone, fill ? "is-fill" : "")} style={v(i)} cx={c[0]} cy={c[1]} rx={r} ry={Math.round(r * k * 10) / 10} />;
}
/** A building or a piece of ground, outlined. */
export function Poly({ pts, tone, i, dash = true, soft = true }: { pts: number[][]; tone?: Tone; i?: number; dash?: boolean; soft?: boolean }) {
  return <polygon className={cls("poly", tone, `${dash ? "is-dash" : ""}${soft ? " is-soft" : ""}`)} style={v(i)} points={pts.map((p) => p.join(",")).join(" ")} />;
}
/** A line that draws itself: a route along streets, or a link thrown between two places. */
export function Line({ d, tone, i, dash = false, w }: { d: string; tone?: Tone; i?: number; dash?: boolean; w?: "thin" | "bold" }) {
  return <path className={cls("line", tone, `${dash ? "is-dash" : ""}${w ? ` is-${w}` : ""}`)} style={v(i)} d={d} pathLength={dash ? undefined : 1} />;
}
/** Something travelling along a line, round and round. Only where motion is welcome. */
export function Flow({ d, i, tone }: { d: string; i?: number; tone?: Tone }) {
  return <path className={cls("flow", tone)} style={v(i)} d={d} pathLength={1} />;
}
/** A round area, shaded by level (1 to 3), or hatched where nothing is known. */
export function Cell({ c, rx, ry, level, i, hatch }: { c: number[]; rx: number; ry: number; level?: 0 | 1 | 2 | 3; i?: number; hatch?: string }) {
  return <ellipse className={`pf-m pf-m-cell is-${level ?? 0}${hatch ? " is-hatch" : ""}`} style={{ ...v(i), ...(hatch ? { fill: `url(#${hatch})` } : null) }} cx={c[0]} cy={c[1]} rx={rx} ry={ry} />;
}
/** A point: a stop, a source, a node of a graph. */
export function Dot({ c, r = 9, tone, i, n }: { c: number[]; r?: number; tone?: Tone; i?: number; n?: ReactNode }) {
  return (
    <g className={cls("dot", tone)} style={v(i)}>
      <circle cx={c[0]} cy={c[1]} r={r} />
      {n !== undefined ? <text x={c[0]} y={c[1] + r * 0.38}>{n}</text> : null}
    </g>
  );
}

/** A path through painted points, as straight legs. */
export const through = (pts: number[][]) => pts.map((p, k) => `${k ? "L" : "M"}${Math.round(p[0])} ${Math.round(p[1])}`).join(" ");
/** A ground polygon (metres on the painting's own ground) projected onto the painting. */
export const ground = (m: Manifest, pts: [number, number][]) => { const P = projector(m); return pts.map(([x, y]) => P(x, y)); };

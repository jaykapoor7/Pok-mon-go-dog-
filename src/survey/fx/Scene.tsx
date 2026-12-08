/* A painting with information drawn on it.

   Every painting has a manifest (src/survey/art/*.json) that says where
   each painted thing stands, so anything drawn here sits exactly on the
   building, person or animal it is about. `children` is given the
   manifest and draws SVG in the painting's own pixels; `pins` are HTML
   labels placed at painted points. The scene adds `is-in` to itself when
   it scrolls into view, which is what overlays animate from. It can be
   used from a server page or from inside a client component. */

import type { CSSProperties, ReactNode } from "react";
import banyan from "../art/banyan.json";
import centre from "../art/centre.json";
import hospital from "../art/hospital.json";
import office from "../art/office.json";
import plate from "../art/plate.json";
import plot from "../art/plot.json";
import tank from "../art/tank.json";
import ward from "../art/ward.json";
import type { ArtName } from "../art";
import { at, type Man } from "../geo";
import { Painting } from "../Painting";
import { Reveal } from "./Reveal";

export type Thing = { id: string; at: number[]; base: number[]; map: number[]; kind?: string; tag?: string; poly?: number[][] };
export type Manifest = Man & { places: Thing[]; animals: Thing[]; people: Thing[] };
const MAN = { ward, plate, banyan, centre, hospital, office, plot, tank } as unknown as Record<Exclude<ArtName, "panorama">, Manifest>;

export const manifest = (name: Exclude<ArtName, "panorama">): Manifest => { const m = MAN[name] as Man & Partial<Manifest>; return { ...m, people: m.people ?? [], animals: m.animals ?? [], places: m.places ?? [] }; };
/** A painted thing by id, from any of its lists. Throws at build time if the painting does not hold it. */
export function thing(m: Manifest, id: string): Thing {
  const t = [...m.places, ...m.people, ...m.animals].find((x) => x.id === id);
  if (!t) throw new Error(`The painting holds no "${id}"`);
  return t;
}
export const dogs = (m: Manifest) => m.animals.filter((a) => a.kind === "dog");

export type Pin = { at: number[]; text: ReactNode; tone?: "id" | "flame" | "kaju" | "name"; i?: number; show?: boolean };

export function Scene({ art, sizes = "(max-width: 960px) 100vw, 60vw", eager = false, className = "", state, children, pins, card, style }: {
  art: Exclude<ArtName, "panorama">; sizes?: string; eager?: boolean; className?: string; state?: string | number;
  children?: (m: Manifest) => ReactNode; pins?: (m: Manifest) => Pin[]; card?: ReactNode; style?: CSSProperties;
}) {
  const m = manifest(art);
  return (
    <Reveal className={`fx-scene ${className}`} state={state} style={style}>
      <div className="fx-scene-box" style={{ aspectRatio: `${m.w} / ${m.h}` }}>
        <Painting name={art} sizes={sizes} eager={eager} />
        {children ? <svg viewBox={`0 0 ${m.w} ${m.h}`} aria-hidden focusable="false">{children(m)}</svg> : null}
        {pins ? <div className="fx-pins" aria-hidden>{pins(m).map((p, i) => (
          <span key={i} className={`${p.tone === "name" ? "sy-name" : "sy-tag"}${p.tone === "id" ? " is-id" : p.tone === "flame" ? " is-flame" : p.tone === "kaju" ? " is-kaju" : ""}${p.show === false ? " is-off" : ""}`} style={{ ...at(m, p.at), "--i": p.i ?? i } as CSSProperties}>{p.text}</span>
        ))}</div> : null}
      </div>
      {card ? <div className="fx-scene-card">{card}</div> : null}
    </Reveal>
  );
}

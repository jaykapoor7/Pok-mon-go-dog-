/* A close view of a painting: the frame is any shape, the painting is
   moved and scaled so one painted point sits at the centre, and whatever
   is drawn over it is drawn in the painting's own pixels, so a ring or a
   line stays on the thing it is about at any zoom. */

import type { CSSProperties, ReactNode } from "react";
import type { ArtName } from "../art";
import { Painting } from "../Painting";
import { manifest, type Manifest } from "../fx/Scene";

const r2 = (n: number) => Math.round(n * 100) / 100;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export type ShotPin = { at: number[]; text: ReactNode; tone?: "id" | "flame" | "name" | "neem"; i?: number };

export function AhShot({ art, focus, zoom = 2, ratio = 1.4, sizes = "(max-width: 960px) 200vw, 1700px", className = "", children, pins }: {
  art: Exclude<ArtName, "panorama">; focus: (m: Manifest) => number[]; zoom?: number; ratio?: number; sizes?: string; className?: string;
  children?: (m: Manifest) => ReactNode; pins?: (m: Manifest) => ShotPin[];
}) {
  const m = manifest(art), f = focus(m);
  const tall = m.w / m.h / ratio; // the frame's height, in heights of the painting at zoom 1
  const tx = clamp(0.5 - (f[0] / m.w) * zoom, 1 - zoom, 0), ty = clamp(0.5 * tall - (f[1] / m.h) * zoom, tall - zoom, 0);
  const place = (p: number[]): CSSProperties => ({ ["--x" as string]: `${r2(((p[0] / m.w) * zoom + tx) * 100)}%`, top: `${r2((((p[1] / m.h) * zoom + ty) / tall) * 100)}%` });
  return (
    <div className={`ah-shot ${className}`} style={{ aspectRatio: String(ratio) }}>
      <div className="ah-shot-cam" style={{ aspectRatio: `${m.w} / ${m.h}`, transform: `translate(${r2(tx * 100)}%, ${r2(ty * 100)}%) scale(${zoom})` }}>
        <Painting name={art} sizes={sizes} scale={false} />
        {children ? <svg viewBox={`0 0 ${m.w} ${m.h}`} aria-hidden focusable="false">{children(m)}</svg> : null}
      </div>
      {pins ? <div className="ah-shot-pins" aria-hidden>{pins(m).map((p, i) => (
        <span key={i} className={`${p.tone === "name" ? "sy-name" : "sy-tag"}${p.tone === "id" ? " is-id" : p.tone === "flame" ? " is-flame" : p.tone === "neem" ? " ah-tag-neem" : ""}`} style={{ ...place(p.at), ["--i" as string]: p.i ?? i }}>{p.text}</span>
      ))}</div> : null}
    </div>
  );
}

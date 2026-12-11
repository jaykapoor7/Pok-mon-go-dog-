"use client";

/* The painted city with a camera. One panorama, one camera: a state names
   the part of the painting it must hold (a rectangle in the painting's
   own pixels) and the camera moves there in 0.9s, scaling and
   translating the same image. Overlays are SVG in the painting's pixels,
   pins are HTML placed by `Pin` (pages/cw.tsx), and both ride with the
   camera. Cards sit above, unmasked.

   The camera fits the rectangle inside whatever box the layout gives it,
   so the same state reads on a wide desktop column and on a phone. With
   reduced motion the camera does not travel: each state is set at once. */

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Reveal } from "../fx/Reveal";
import { Painting } from "../Painting";
import { PH, PW } from "./pano";
import "./models.css";

export type Rect = [number, number, number, number];
type Cam = { b: number; z: number; tx: number; ty: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

type Box = [number, number, number, number];

/** Where the camera stands to hold `rect` in a box of `bw` × `bh`. A card laid over the box
    (`card`, in the box's own pixels) is kept clear: the rectangle goes left of it, right of it,
    above or below it, whichever lets the camera come closest. `b` fits the painting's height
    to the box, `z` is the zoom from there. */
function camera([x0, y0, x1, y1]: Rect, bw: number, bh: number, card: Box | null, zmin: number, zmax: number): Cam {
  const b = bh / PH, rw = (x1 - x0) * b, rh = (y1 - y0) * b;
  /* the painting dries out at its edges, so what must be read stays a little inside them */
  const e = Math.round(Math.min(bw, bh) * 0.05);
  const free: Box[] = (card
    ? [[0, 0, card[0], bh], [card[2], 0, bw, bh], [0, 0, bw, card[1]], [0, card[3], bw, bh]] as Box[]
    : [[0, 0, bw, bh] as Box]).map(([a, b0, c, d]) => [Math.max(a, e), Math.max(b0, e), Math.min(c, bw - e), Math.min(d, bh - e)]);
  let best: Box = [0, 0, bw, bh], fit = -1;
  for (const f of free) {
    const w = f[2] - f[0], h = f[3] - f[1];
    if (w < 40 || h < 40) continue;
    const z = Math.min(w / rw, h / rh);
    if (z > fit) { fit = z; best = f; }
  }
  if (fit < 0) fit = Math.min(bw / rw, bh / rh);
  const z = clamp(fit, zmin, zmax);
  const s = b * z, pw = PW * s, ph = PH * s;
  let tx = (best[0] + best[2]) / 2 - ((x0 + x1) / 2) * s, ty = (best[1] + best[3]) / 2 - ((y0 + y1) / 2) * s;
  if (pw >= bw) tx = clamp(tx, bw - pw, 0);
  if (ph >= bh) ty = clamp(ty, bh - ph, 0);
  return { b, z, tx: Math.round(tx * 10) / 10, ty: Math.round(ty * 10) / 10 };
}

/** True on a screen wide enough for cards to sit on the painting (the layouts put them underneath below 961px). */
function useWide() {
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 961px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

export function PanoCam({ rect, svg, pins, children, state, className = "", sizes = "(max-width: 700px) 1000px, 1800px", label, avoid }: {
  rect: Rect; svg?: ReactNode; pins?: ReactNode; children?: ReactNode; state?: string | number; className?: string; sizes?: string; label?: string;
  /** A card laid over the painting on a wide screen; the camera keeps the rectangle clear of it. */
  avoid?: RefObject<HTMLElement | null>;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<[number, number] | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize([e.contentRect.width, e.contentRect.height]));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  /* the first placement is not animated; every move after it is */
  useEffect(() => {
    if (!size || ready) return;
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, [size, ready]);

  /* where the card sits over the box, measured each time the state (and so the card) changes */
  const wide = useWide();
  const [card, setCard] = useState<Box | null>(null);
  useEffect(() => {
    /* a passive effect: by now the card's ref points at the card on screen */
    const el = avoid?.current, bx = box.current;
    if (!el || !bx || !wide) { setCard(null); return; }
    const measure = () => {
      if (!el.isConnected) return;
      const a = el.getBoundingClientRect(), b = bx.getBoundingClientRect(), pad = 14;
      const next: Box = [a.left - b.left - pad, a.top - b.top - pad, a.right - b.left + pad, a.bottom - b.top + pad].map(Math.round) as Box;
      setCard((c) => (c && c.every((v, i) => v === next[i]) ? c : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(bx);
    return () => ro.disconnect();
  }, [avoid, state, wide]);

  /* a narrow box crops the sides rather than shrinking the city to a strip */
  const narrow = size ? size[0] / size[1] < 1.45 : false;
  const cam = size ? camera(rect, size[0], size[1], card, narrow && !card ? 0.66 : 0.4, 2.6) : null;
  const move: CSSProperties | undefined = cam
    ? { width: `${Math.round(PW * cam.b)}px`, height: `${Math.round(PH * cam.b)}px`, transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.z})`, "--cw-z": cam.z } as CSSProperties
    : undefined;

  const moveClass = `mcam-move${cam ? " is-set" : ""}${ready ? " is-ready" : ""}`;

  return (
    <Reveal className={`mcam cw-cam fx-scene ${className}`} state={state}>
      <div ref={box} className="mcam-box" role={label ? "img" : undefined} aria-label={label}>
        <div className="mcam-ink fx-wash is-wide">
          <div className={moveClass} style={move}>
            <Painting name="panorama" sizes={sizes} scale={false} />
            {svg ? <svg viewBox={`0 0 ${PW} ${PH}`} aria-hidden focusable="false">{svg}</svg> : null}
          </div>
        </div>
        {/* labels ride with the camera but outside the wash, so one near the painting's edge stays crisp */}
        {pins ? (
          <div className="mcam-over" aria-hidden>
            <div className={moveClass} style={move}><div className="cw-pins">{pins}</div></div>
          </div>
        ) : null}
      </div>
      {children}
    </Reveal>
  );
}

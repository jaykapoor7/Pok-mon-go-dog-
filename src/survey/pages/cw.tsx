"use client";

/* The furniture the four company pages share (/platform, /our-work,
   /vision and /our-story), built to the Felt standard: a painting with
   no box that dries out into the paper, data drawn on it in the
   painting's own pixels, at most two small white cards, and a camera
   that pushes in and pulls back between states. The words sit beside
   it, left, in a column of their own.

   Cam        a painting with a camera, overlays, pins and cards
   AutoTabs   tabs that play by themselves, with a thin progress bar
              under each and a pause button; a swipe row on a phone
   Hero, Sec  the two layouts: words left, painting right (painting
              first on a phone)

   With reduced motion nothing plays by itself, the camera does not
   travel (a state is swapped in place) and every state is readable. */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { Pause, Play } from "lucide-react";
import type { ArtName } from "../art";
import { Reveal } from "../fx/Reveal";
import { useMotion } from "../fx/useInView";
import { Painting } from "../Painting";
import type { PlatformId } from "../platforms";
import "./cw.css";

export const pct = (n: number, of: number) => `${Math.round((n / of) * 10000) / 100}%`;
export const V = (i: number) => ({ "--i": i }) as CSSProperties;

/** Where the camera stands: the point of the painting it looks at (as fractions) and how close it is. */
export type View = [number, number, number];
function camStyle([x, y, z]: View): CSSProperties {
  const c = (v: number) => Math.round(Math.min(0, Math.max(1 - z, 0.5 - v * z)) * 10000) / 10000;
  return { "--cw-z": z, "--cw-x": c(x), "--cw-y": c(y) } as CSSProperties;
}

/** A painting with a camera. `svg` draws in the painting's own pixels; `pins` are HTML placed with `Pin`; `cards` float above, unmasked. */
export function Cam({ art, w, h, view = [0.5, 0.5, 1], sizes, eager = false, alt = "", shape = "wide", className = "", svg, pins, cards, state, below }: {
  art: ArtName; w: number; h: number; view?: View; sizes: string; eager?: boolean; alt?: string; shape?: "wide" | "square" | "tall";
  className?: string; svg?: ReactNode; pins?: ReactNode; cards?: ReactNode; state?: string | number; below?: ReactNode;
}) {
  return (
    <Reveal className={`cw-cam ${className}`} state={state}>
      <div className="cw-cam-box" style={{ aspectRatio: `${w} / ${h}` }}>
        <div className={`cw-cam-ink fx-wash is-${shape}`}>
          <div className="cw-cam-move" style={camStyle(view)}>
            <Painting name={art} sizes={sizes} eager={eager} alt={alt} scale={false} />
            {svg ? <svg viewBox={`0 0 ${w} ${h}`} aria-hidden focusable="false">{svg}</svg> : null}
            {pins ? <div className="cw-pins" aria-hidden>{pins}</div> : null}
          </div>
        </div>
      </div>
      {cards}
      {below}
    </Reveal>
  );
}

/** A label pinned to a painted point. `name` is the hand-lettered place name; otherwise a small mono tag. */
export function Pin({ at, w, h, children, tone, i = 0, on = true, name = false, className = "" }: {
  at: number[]; w: number; h: number; children: ReactNode; tone?: "id" | "flame" | "kaju" | "neem"; i?: number; on?: boolean; name?: boolean; className?: string;
}) {
  return <span className={`cw-pin ${name ? "sy-name" : "sy-tag"}${tone ? ` is-${tone}` : ""}${on ? "" : " is-off"} ${className}`} style={{ left: pct(at[0], w), top: pct(at[1], h), "--i": i } as CSSProperties}>{children}</span>;
}

/** True while the element is on screen. */
function useVisible(ref: RefObject<HTMLElement | null>) {
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVis(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return vis;
}

export type Tab = { key: string; name: ReactNode; sub?: ReactNode; pf?: PlatformId };

/** Tabs that play by themselves, one after another, while they are on screen. Choosing one stops them; the button starts them again. */
export function AutoTabs({ id, label, tabs, on, set, dur = 7000, className = "" }: {
  id: string; label: string; tabs: Tab[]; on: number; set: (i: number) => void; dur?: number; className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const motion = useMotion();
  const vis = useVisible(root);
  const [mode, setMode] = useState<"auto" | "held" | "manual">("auto");
  const run = motion && mode !== "manual";
  const held = mode === "held" || !vis;

  /* in a swipe row, keep the open tab in view without moving the page */
  useEffect(() => {
    const l = list.current, b = l?.children[on] as HTMLElement | undefined;
    if (!l || !b || l.scrollWidth <= l.clientWidth + 2) return;
    l.scrollTo({ left: Math.max(0, b.offsetLeft - l.offsetLeft - 4), behavior: motion ? "smooth" : "auto" });
  }, [on, motion]);

  const pick = (i: number) => { setMode("manual"); set(i); };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = tabs.length, k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    const to = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : k ? (on + k + n) % n : -1;
    if (to < 0) return;
    e.preventDefault();
    pick(to);
    (list.current?.children[to] as HTMLElement | undefined)?.focus();
  };

  return (
    <div ref={root} className={`cw-tabs ${className}`} style={{ "--dur": `${dur}ms` } as CSSProperties}>
      <div ref={list} role="tablist" aria-label={label} className="cw-tablist" onKeyDown={key}>
        {tabs.map((t, i) => (
          <button key={t.key} id={`${id}-t${i}`} type="button" role="tab" aria-selected={i === on} aria-controls={`${id}-panel`} tabIndex={i === on ? 0 : -1}
            className={`cw-tab${i === on ? " is-on" : ""}`} data-pf={t.pf} onClick={() => pick(i)}>
            <b>{t.name}</b>{t.sub ? <small>{t.sub}</small> : null}
            <i className="cw-tab-bar" aria-hidden>
              <i className={run && i === on ? `is-run${held ? " is-held" : ""}` : undefined} onAnimationEnd={run && i === on ? () => set((on + 1) % tabs.length) : undefined} />
            </i>
          </button>
        ))}
      </div>
      {motion ? (
        <button type="button" className="cw-pause" onClick={() => setMode(mode === "auto" ? "held" : "auto")} aria-label={mode === "auto" ? "Pause the tour" : "Play the tour"}>
          {mode === "auto" ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}
        </button>
      ) : null}
    </div>
  );
}

/** A page's opening: the words left, the painting right and large. Optional `tabs` sit under the words; on a phone the painting comes first, then the tabs, then the words. */
export function Hero({ name, eyebrow, title, lede, actions, art, tabs, className = "" }: {
  name: string; eyebrow: ReactNode; title: ReactNode; lede: ReactNode; actions?: ReactNode; art: ReactNode; tabs?: ReactNode; className?: string;
}) {
  return (
    <section className={`cw-hero ${className}`} data-sy-sheet="1" data-sy-name={name} aria-labelledby="fx-h">
      <div className={`sy-wrap cw-hero-in${tabs ? " has-tabs" : ""}`}>
        <div className="cw-hero-copy">
          <p className="fx-eyebrow">{eyebrow}</p>
          <h1 id="fx-h" className="fx-h1">{title}</h1>
          <p className="fx-lede">{lede}</p>
          {actions ? <div className="sy-acts">{actions}</div> : null}
        </div>
        {tabs ? <div className="cw-hero-tabs">{tabs}</div> : null}
        <div className="cw-hero-art">{art}</div>
      </div>
    </section>
  );
}

/** A section: the words left (about five columns), the painting right (about seven), bleeding toward the edge. `flip` turns it about. */
export function Sec({ name, id, eyebrow, title, lede, children, art, more, flip = false, tone, wide = false }: {
  name: string; id?: string; eyebrow?: ReactNode; title: ReactNode; lede?: ReactNode; children?: ReactNode; art?: ReactNode; more?: ReactNode; flip?: boolean; tone?: "tint"; wide?: boolean;
}) {
  const hid = `cw-${(id ?? name).toLowerCase().replace(/[^a-z0-9]+/g, "-")}-h`;
  const copy = (
    <div className="cw-copy">
      {eyebrow ? <p className="fx-eyebrow">{eyebrow}</p> : null}
      <h2 id={hid} className="fx-h2">{title}</h2>
      {lede ? <p className="fx-p">{lede}</p> : null}
      {art ? children : null}
      {more ? <div className="fx-more">{more}</div> : null}
    </div>
  );
  return (
    <section className={`cw-sec${tone === "tint" ? " is-tint" : ""}`} id={id} data-sy-sheet="" data-sy-name={name} aria-labelledby={hid}>
      {art ? (
        <div className={`sy-wrap cw-split${flip ? " is-flip" : ""}`}>{copy}<div className="cw-art">{art}</div></div>
      ) : (
        <div className={`sy-wrap cw-plain${wide ? " is-wide" : ""}`}>{copy}{children}</div>
      )}
    </section>
  );
}

/** Hairline rows: a bold name, one plain line, and optionally a stage. */
export function Rows({ items, cols = 1, className = "" }: { items: { name: ReactNode; line: ReactNode; tag?: ReactNode; key?: string }[]; cols?: 1 | 2 | 3 | 4; className?: string }) {
  return (
    <ul className={`cw-rows is-${cols} ${className}`}>
      {items.map((r, i) => <li key={r.key ?? i}><b>{r.name}</b><span>{r.line}</span>{r.tag ? <em>{r.tag}</em> : null}</li>)}
    </ul>
  );
}

/** The small white tag that every figure on a painting carries. */
export const Demo = () => <span className="sy-st is-demo cw-demo">Sample data</span>;

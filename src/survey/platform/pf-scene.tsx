"use client";

/* The platform pages' one kind of picture: a painting with no box, the
   platform's data drawn on it, and at most one floating card.

   PfScene: the painting sits in a frame whose edges dry out into the
   paper (.fx-wash). Its camera is a rectangle of the painting (centre
   and width, in the painting's pixels); moving between states moves the
   camera, so a push or a pull is the same image, scaled and slid.
   Overlay layers add up: a layer is drawn when its state is reached,
   and earlier layers stay, quieter. Pins counter-scale, so a label
   stays the same size whatever the camera does.

   PfStory: Felt's autoplaying tabs. Each capability is a tab with one
   line and a thin progress bar; the scene beside it holds the same
   painted place while each tab adds its layer and its card. It plays
   only while on screen, can be paused, and never plays with reduced
   motion (a tab then simply swaps the state).

   PfNext: painted vignettes, each one crop, one overlay, one line and a
   stage tag. On a phone they are a row you swipe. */

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Pause, Play } from "lucide-react";
import { ART, type ArtName } from "../art";
import { Painting } from "../Painting";

export type Cam = [cx: number, cy: number, w: number];
/** A label on the painting. `l`: the only state it shows in (always, if left out). */
export type ScenePin = { at: number[]; text: ReactNode; tone?: "pf" | "ink" | "flame" | "ok" | "name" | "num"; l?: number; i?: number; below?: boolean };

/** Which watercolour shore suits a frame: wide, square or tall (the masks in public/survey). */
const shore = (r: number) => (r > 1.2 ? "wide" : r < 0.85 ? "tall" : "square");
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** True while the element is on screen (`once`: from the first time it is seen). */
function useOnScreen(ref: RefObject<HTMLElement | null>, once: boolean, margin = "0px 0px -15% 0px") {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!once) setOn(e.isIntersecting);
      else if (e.isIntersecting) { setOn(true); io.disconnect(); }
    }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, once, margin]);
  return on;
}

export function PfScene({ art, cams, camsPhone, step = 0, layers, pins = [], card, cardAt = "br", over, ratio = [1.3, 1.05], zoomPhone = 1, sizes = "(max-width: 960px) 180vw, 1400px", eager = false, label, className = "", hatchId }: {
  art: ArtName; cams: Cam[]; camsPhone?: Cam[]; step?: number; layers: ReactNode[]; pins?: ScenePin[]; card?: ReactNode; cardAt?: "br" | "bl" | "tr" | "tl" | "side";
  over?: ReactNode; ratio?: [number, number]; zoomPhone?: number; sizes?: string; eager?: boolean; label: string; className?: string; hatchId?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useOnScreen(ref, true);
  const [still, setStill] = useState(false);
  useEffect(() => { setStill(reduced()); }, []);
  const a = ART[art];
  const cam = cams[Math.min(step, cams.length - 1)];
  const camm = camsPhone ? camsPhone[Math.min(step, camsPhone.length - 1)] : cam;
  const vars = { "--mw": a.w, "--mh": a.h, "--ar-d": ratio[0], "--ar-m": ratio[1], "--zm-m": zoomPhone } as CSSProperties;
  const camv = { "--cxd": cam[0], "--cyd": cam[1], "--cwd": cam[2], "--cxm": camm[0], "--cym": camm[1], "--cwm": camm[2] } as CSSProperties;
  return (
    <div ref={ref} className={`pf-sc is-card-${cardAt}${seen || still ? " is-in" : ""} ${className}`} style={vars} data-step={step}>
      <p className="sy-vh">{label}</p>
      <div className={`pf-sc-frame fx-wash is-${shore(ratio[0])}`} aria-hidden>
        <div className="pf-sc-stage" style={camv}>
          <Painting name={art} sizes={sizes} eager={eager} scale={false} />
          <svg viewBox={`0 0 ${a.w} ${a.h}`} focusable="false">
            {hatchId ? <defs><pattern id={hatchId} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="10" stroke="#11243f" strokeWidth="2.6" opacity="0.42" /></pattern></defs> : null}
            {layers.map((l, k) => <g key={k} className={`pf-l${k <= step ? " is-on" : ""}${k < step ? " is-past" : ""}`}>{l}</g>)}
          </svg>
          <div className="pf-sc-pins">
            {pins.map((p, k) => (
              <span key={k} className={`${p.tone === "name" ? "sy-name" : "sy-tag"} pf-pin is-${p.tone ?? "ink"}${p.l === undefined || p.l === step ? " is-on" : ""}${p.below ? " is-below" : ""}`}
                style={{ left: `${(p.at[0] / a.w) * 100}%`, top: `${(p.at[1] / a.h) * 100}%`, ["--i" as string]: p.i ?? k } as CSSProperties}>{p.text}</span>
            ))}
          </div>
        </div>
      </div>
      {over}
      {card ? <div className="pf-sc-card">{card}</div> : null}
    </div>
  );
}

/* ── The tabs ─────────────────────────────────────────────────────────── */
export type StoryStep = { name: string; line: string; card: ReactNode };
export function PfStory({ id, eyebrow, title, lede, steps, scene, note, ms = 6000 }: {
  id: string; eyebrow: ReactNode; title: ReactNode; lede: ReactNode; steps: StoryStep[]; note?: ReactNode; ms?: number;
  scene: Omit<Parameters<typeof PfScene>[0], "step" | "card">;
}) {
  const root = useRef<HTMLElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const visible = useOnScreen(root, false, "0px 0px -20% 0px");
  const [on, setOn] = useState(0);
  const [run, setRun] = useState(false);
  const [lap, setLap] = useState(0);
  const [still, setStill] = useState(true);
  useEffect(() => { const s = reduced(); setStill(s); setRun(!s); }, []);
  const playing = run && visible && !still;
  const n = steps.length;
  const go = useCallback((k: number) => { setOn(k); setLap((x) => x + 1); }, []);

  /* keep the open tab in view in the phone's swipe row, without moving the page */
  useEffect(() => {
    const r = row.current, b = r?.querySelectorAll<HTMLElement>("button.pf-tab")[on];
    if (!r || !b || r.scrollWidth <= r.clientWidth + 2) return;
    r.scrollTo({ left: Math.max(0, b.offsetLeft - 20), behavior: still ? "auto" : "smooth" });
  }, [on, still]);

  const hid = `${id}-h`;
  return (
    <section ref={root} className="pf-sec pf-story" id={id} aria-labelledby={hid} data-sy-sheet="" data-sy-name="What it does">
      <div className="sy-wrap pf-split">
        <div className="pf-copy">
          <p className="fx-eyebrow">{eyebrow}</p>
          <h2 id={hid} className="pf-h2">{title}</h2>
          <p className="pf-lede">{lede}</p>
        </div>
        <div className="pf-tabs">
          <div className="pf-tab-cap" aria-hidden>{steps.map((s, k) => <p key={s.name} className={on === k ? "is-on" : undefined}>{s.line}</p>)}</div>
          <div className="pf-tabs-bar">
            <div className="pf-tabs-row" ref={row} role="group" aria-label="Capabilities. Choose one to see it on the painting.">
              {steps.map((s, k) => (
                <button key={s.name} type="button" className={`pf-tab${on === k ? " is-on" : ""}`} aria-pressed={on === k} onClick={() => go(k)}>
                  <b>{s.name}</b><span className="sy-vh">. {s.line}</span>
                  <i className="pf-tab-bar" aria-hidden>{on === k ? <u key={lap} className={playing ? "is-run" : still ? "is-full" : "is-hold"} style={{ animationDuration: `${ms}ms` }} onAnimationEnd={() => go((on + 1) % n)} /> : null}</i>
                </button>
              ))}
            </div>
            {still ? null : <button type="button" className="pf-pause" onClick={() => setRun(!run)} aria-label={run ? "Pause the tour of capabilities" : "Play the tour of capabilities"}>{run ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}</button>}
          </div>
        </div>
        {note ? <div className="pf-story-note">{note}</div> : null}
        <div className="pf-art">
          <PfScene {...scene} step={on} card={
            <div className="pf-cards">{steps.map((s, k) => <div key={s.name} className={`pf-cards-i${on === k ? " is-on" : ""}`} inert={on !== k}>{s.card}</div>)}</div>
          } />
        </div>
      </div>
    </section>
  );
}

/* ── Where it goes next ───────────────────────────────────────────────── */
export type NextTag = "Emerging" | "Research opportunity" | "In development" | "In staging";
const TAG: Record<NextTag, string> = { Emerging: "is-ahead", "Research opportunity": "is-research", "In development": "is-ahead", "In staging": "is-demo" };
export type NextItem = { field: string; tag: NextTag; line: string; art: ArtName; cam: Cam; layer: ReactNode; pin?: ScenePin; label: string };
export function PfNext({ items }: { items: NextItem[] }) {
  const hatch = useId().replace(/:/g, "");
  return (
    <ul className="pf-next" aria-label="Where it could go next" tabIndex={0}>
      {items.map((x, k) => (
        <li key={x.field}>
          <PfScene art={x.art} cams={[x.cam]} layers={[x.layer]} pins={x.pin ? [x.pin] : []} ratio={[1.22, 1.22]} sizes="(max-width: 700px) 150vw, 760px" label={x.label} className="is-vignette" hatchId={`${hatch}-${k}`} />
          <div className="pf-next-t">
            <p className="pf-next-k"><b>{x.field}</b><span className={`sy-st ${TAG[x.tag]}`}>{x.tag}</span></p>
            <p className="pf-next-l">{x.line}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Text that types itself out once, when `on` first turns true. Whole from the start with reduced motion. */
export function useTyped(text: string, on: boolean, ms = 30) {
  const [n, setN] = useState(text.length);
  const done = useRef(false);
  useEffect(() => {
    if (!on || done.current || reduced()) return;
    done.current = true;
    setN(0);
    let i = 0;
    const t = window.setInterval(() => { i += 1; setN(i); if (i >= text.length) window.clearInterval(t); }, ms);
    return () => window.clearInterval(t);
  }, [text, on, ms]);
  return { typed: text.slice(0, n), done: n >= text.length };
}
export { useOnScreen };

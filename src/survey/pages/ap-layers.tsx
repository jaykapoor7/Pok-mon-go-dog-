"use client";

/* The four platforms on one painted place.

   Felt's AI section, for an application of Junewell: the words on the
   left, one painting on the right, and four tabs. Each tab is a platform
   and adds its own layer to the same place: Sangam connects the sources,
   Drishti reads them by area, Chakra runs and checks the work, and Kaju
   answers across all of it. Moving between tabs moves the camera over
   the painting; the new layer draws in, the earlier ones stay, quieter.
   The tabs turn by themselves while the section is in view, with a thin
   bar under the open one and a pause button. With reduced motion nothing
   turns or travels: a chosen tab simply shows its state. On a phone the
   painting comes first and the tabs become a row that swipes. */

import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";
import type { ArtName } from "../art";
import { Painting } from "../Painting";
import { platform, type PlatformId } from "../platforms";
import { camera, shot, spot, type Cam, type Size } from "./ap-cam";

export type ApPin = { at: number[]; text: string; tone?: "id" | "flame" | "kaju" | "name" };
export type ApStep = { pf: PlatformId; line: string; cam: Cam; layer: ReactNode; pins?: ApPin[]; card: ReactNode; corner?: "top" | "left" };

const TURN = 7000; // ms each platform stays open while the tabs turn by themselves
const DOES: Record<PlatformId, string> = { sangam: "Connect", drishti: "Discover", chakra: "Operationalise", kaju: "Intelligence" };

export function ApLayers({ eyebrow, title, art, size, steps, ratio = 4 / 3, name = "Four platforms" }: {
  eyebrow: string; title: string; art: ArtName; size: Size; steps: ApStep[]; ratio?: number; name?: string;
}) {
  const uid = useId();
  const root = useRef<HTMLElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [k, setK] = useState(0);
  const [run, setRun] = useState(true); // the visitor's choice: let the tabs turn
  const [seen, setSeen] = useState(false); // the section is on screen
  const [motion, setMotion] = useState(false); // motion is welcome (false until the browser says so)

  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setMotion(!q.matches);
    read();
    q.addEventListener("change", read);
    return () => q.removeEventListener("change", read);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: "-20% 0px -20% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // keep the open tab in view in the phone's swipe row, without moving the page
  useEffect(() => {
    const r = row.current, t = tabs.current[k];
    if (!r || !t || r.scrollWidth <= r.clientWidth + 1) return;
    r.scrollTo({ left: Math.max(0, t.offsetLeft - r.offsetLeft - 16), behavior: motion ? "smooth" : "auto" });
  }, [k, motion]);

  const turning = motion && run;
  const playing = turning && seen;
  const s = shot(size, steps[k].cam, ratio);
  const go = (i: number) => setK((i + steps.length) % steps.length);
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const to = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? steps.length - 1 : null;
    if (to === null) return;
    e.preventDefault();
    const n = (to + steps.length) % steps.length;
    setRun(false); // a visitor reading with the keyboard keeps the tab they chose
    go(n);
    tabs.current[n]?.focus();
  };

  return (
    <section ref={root} className={`ap-lay${motion ? " is-motion" : ""}`} data-sy-sheet="" data-sy-name={name} aria-labelledby={`${uid}-h`} data-pf={steps[k].pf}>
      <div className="sy-wrap ap-lay-in">
        <div className="ap-lay-head">
          <p className="fx-eyebrow">{eyebrow}</p>
          <h2 id={`${uid}-h`} className="fx-h2">{title}</h2>
        </div>

        <div className="ap-lay-tabs">
          <div className="ap-tabs" ref={row} role="tablist" aria-label="The four platforms">
            {steps.map((st, i) => { const p = platform(st.pf); return (
              <button key={st.pf} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`${uid}-t${i}`} aria-controls={`${uid}-p${i}`}
                aria-selected={i === k} tabIndex={i === k ? 0 : -1} data-pf={st.pf} className="ap-tab"
                onClick={() => go(i)} onKeyDown={(e) => onKey(e, i)}>
                <b>{p.name}</b><span>{DOES[st.pf]}</span>
                <i className="ap-tab-bar" aria-hidden>
                  {i === k && motion ? <i key={k}className="ap-tab-fill" style={{ animationDuration: `${TURN}ms`, animationPlayState: playing ? "running" : "paused" }} onAnimationEnd={() => go(k + 1)} /> : null}
                </i>
              </button>
            ); })}
          </div>
          {motion ? (
            <button type="button" className="ap-play" onClick={() => setRun(!run)} aria-label={run ? "Pause the platforms" : "Play the platforms"}>
              {run ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}
            </button>
          ) : null}
        </div>

        <div className="ap-lay-text" aria-live={turning ? "off" : "polite"}>
          {steps.map((st, i) => { const p = platform(st.pf); return (
            <div key={st.pf} role="tabpanel" id={`${uid}-p${i}`} aria-labelledby={`${uid}-t${i}`} className={`ap-panel${i === k ? " is-on" : ""}`} inert={i !== k} data-pf={st.pf}>
              <p className="fx-p">{st.line}</p>
              <Link className="sy-link" href={p.href}>Explore {p.name}<ArrowRight size={15} aria-hidden /></Link>
            </div>
          ); })}
        </div>

        <div className="ap-lay-stage">
          <div className="ap-frame" style={{ aspectRatio: String(ratio) }}>
            <div className="ap-ink fx-wash is-wide">
              <div className="ap-cam" style={{ aspectRatio: `${size.w} / ${size.h}`, transform: camera(s) }}>
                <Painting name={art} sizes="(max-width: 960px) 220vw, 1800px" scale={false} />
                <svg viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden focusable="false">
                  {steps.map((st, i) => <g key={st.pf} className="ap-layer" data-pf={st.pf} data-state={i < k ? "past" : i === k ? "on" : "off"}>{st.layer}</g>)}
                </svg>
              </div>
            </div>
            <div className="ap-pins" aria-hidden>
              {steps.flatMap((st, i) => (st.pins ?? []).map((p, j) => { const o = spot(size, s, p.at); return (
                <span key={`${i}-${j}`} className={`${p.tone === "name" ? "sy-name" : "sy-tag"}${p.tone && p.tone !== "name" ? ` is-${p.tone}` : ""}${i === k ? " is-on" : ""}`}
                  style={{ left: `${o.x}%`, top: `${o.y}%`, "--i": j } as CSSProperties}>{p.text}</span>
              ); }))}
            </div>
          </div>
          <div className="ap-lay-cards">
            {steps.map((st, i) => <div key={st.pf} className={`ap-lay-card${st.corner ? ` is-${st.corner}` : ""}${i === k ? " is-on" : ""}`} inert={i !== k} aria-hidden={i !== k || undefined} data-pf={st.pf}>{st.card}</div>)}
          </div>
        </div>
      </div>
    </section>
  );
}

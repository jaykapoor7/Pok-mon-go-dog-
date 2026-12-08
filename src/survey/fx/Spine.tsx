"use client";

/* A story told down the page, one picture at a time.

   The steps sit in a rail that stays in view; the picture beside it is
   the step the page has reached. Each step brings its own picture (a
   scene, a panel, a chart), stacked in one place and cross-faded, so the
   visitor watches one thing change rather than scrolling past four. The
   rail's names are buttons. On a phone, and with reduced motion, the
   steps are simply set one after another, each with its picture. */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useProgress } from "../useProgress";

export type SpineStep = { name: string; title: ReactNode; body: ReactNode; visual: ReactNode; more?: ReactNode };

export function Spine({ steps, label, tone }: { steps: SpineStep[]; label: string; tone?: "night" }) {
  const root = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 961px) and (prefers-reduced-motion: no-preference)");
    const on = () => setLive(mq.matches);
    on(); mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useProgress(root, { steps: steps.length, onStep: setStep });
  const go = (i: number) => {
    const el = root.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY, span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + span * ((i + 0.5) / steps.length), behavior: "smooth" });
  };
  return (
    <div ref={root} className={`fx-spine${live ? " is-live" : ""}${tone ? ` is-${tone}` : ""}`} style={live ? { height: `${steps.length * 78 + 40}vh` } : undefined} data-step={step}>
      <div className="fx-spine-pin">
        <div className="sy-wrap fx-spine-grid">
          <ol className="fx-spine-rail" aria-label={label}>
            {steps.map((s, i) => (
              <li key={s.name} className={live && step === i ? "is-on" : undefined}>
                {live ? <button type="button" onClick={() => go(i)} aria-current={step === i ? "step" : undefined}><b>{String(i + 1).padStart(2, "0")}</b>{s.name}</button> : <p className="fx-spine-n"><b>{String(i + 1).padStart(2, "0")}</b>{s.name}</p>}
                <div className="fx-spine-text"><div>
                  <h3 className="sy-h3">{s.title}</h3>
                  <p className="sy-p">{s.body}</p>
                  {s.more}
                </div></div>
                {live ? null : <div className="fx-spine-fig">{s.visual}</div>}
              </li>
            ))}
          </ol>
          {live ? <div className="fx-spine-stage">{steps.map((s, i) => <div key={s.name} className={`fx-spine-fig${step === i ? " is-on" : step > i ? " is-past" : ""}`} inert={step !== i}>{s.visual}</div>)}</div> : null}
        </div>
      </div>
    </div>
  );
}

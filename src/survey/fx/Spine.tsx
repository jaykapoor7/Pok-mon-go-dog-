"use client";

/* A story told in one place, one picture at a time.

   The steps are buttons in a rail; the picture beside it is the step
   that is open. Each step brings its own picture, stacked in one place
   and cross-faded, so the story takes one screen, not five. On a phone
   the rail sits above the picture. */

import { useState, type ReactNode } from "react";

export type SpineStep = { name: string; title: ReactNode; body: ReactNode; visual: ReactNode; more?: ReactNode };

export function Spine({ steps, label, tone }: { steps: SpineStep[]; label: string; tone?: "night" }) {
  const [step, setStep] = useState(0);
  return (
    <div className={`fx-spine is-live${tone ? ` is-${tone}` : ""}`} data-step={step}>
      <div className="sy-wrap fx-spine-grid">
        <ol className="fx-spine-rail" aria-label={label}>
          {steps.map((s, i) => (
            <li key={s.name} className={step === i ? "is-on" : undefined}>
              <button type="button" onClick={() => setStep(i)} aria-expanded={step === i} aria-current={step === i ? "step" : undefined}><b>{String(i + 1).padStart(2, "0")}</b>{s.name}</button>
              <div className="fx-spine-text" inert={step !== i}><div>
                <p className="sy-p">{s.body}</p>
                {s.more}
              </div></div>
            </li>
          ))}
        </ol>
        <div className="fx-spine-stage">{steps.map((s, i) => <div key={s.name} className={`fx-spine-fig${step === i ? " is-on" : step > i ? " is-past" : ""}`} inert={step !== i}>{s.visual}</div>)}</div>
      </div>
    </div>
  );
}

"use client";

/* ════════════════════════════════════════════════════════════════════
   Section 04, From data to discovery. What institutions and research
   partners can obtain from Junewell: real-world data, scientific models
   and institutional software. On a wide screen the three offerings
   scroll past one stage that holds still and changes with them; on a
   phone each offering is a tab over the same stage. The demonstrations
   mount when the section comes near.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Records } from "./dd-records";
import { Models } from "./dd-models";
import { Workspace } from "./dd-workspace";
import "./discovery.css";

const OFFERS = [
  { id: "data", title: "Real-world data", line: "Longitudinal records connecting populations, health, interventions and environments.", cta: "Explore data", href: "/gallery" },
  { id: "models", title: "Scientific models", line: "Computational intelligence for understanding populations, disease and health outcomes.", cta: "Explore models", href: "/capabilities/applied-models" },
  { id: "software", title: "Institutional software", line: "Tools for research, public health and real-world operations.", cta: "Explore the platform", href: "/studio" },
] as const;

export function Discovery() {
  const root = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) setNear(true); }, { rootMargin: "800px 0px" });
    io.observe(el);
    const steps = Array.from(el.querySelectorAll<HTMLElement>("[data-dd]"));
    const io2 = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) setOn(Number((e.target as HTMLElement).dataset.dd)); }, { rootMargin: "-48% 0px -48% 0px" });
    steps.forEach((s) => io2.observe(s));
    return () => { io.disconnect(); io2.disconnect(); };
  }, []);

  const go = (i: number) => {
    setOn(i);
    const step = root.current?.querySelector<HTMLElement>(`[data-dd="${i}"]`);
    if (step && getComputedStyle(step).display !== "none" && window.matchMedia("(min-width: 1000px)").matches) {
      step.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  };

  return (
    <section ref={root} id="discovery" className="dd" data-on={on} aria-labelledby="dd-h">
      <div className="sy-wrap">
        <h2 id="dd-h" className="dd-h">From data to discovery.</h2>

        <div className="dd-tabs" role="tablist" aria-label="Offerings">
          {OFFERS.map((o, i) => <button key={o.id} type="button" role="tab" aria-selected={on === i} aria-controls={`dd-p-${o.id}`} onClick={() => go(i)}>{o.title}</button>)}
        </div>

        <div className="dd-grid">
          <ol className="dd-copy">
            {OFFERS.map((o, i) => (
              <li key={o.id} data-dd={i} className={on === i ? "is-on" : undefined}>
                <h3><button type="button" onClick={() => go(i)} aria-pressed={on === i}>{o.title}</button></h3>
                <p>{o.line}</p>
                <Link href={o.href} className="sy-link">{o.cta}<ArrowRight size={15} aria-hidden /></Link>
              </li>
            ))}
          </ol>

          <div className="dd-stage">
            <div className="dd-mcopy" aria-live="polite">
              <p>{OFFERS[on].line}</p>
              <Link href={OFFERS[on].href} className="sy-link">{OFFERS[on].cta}<ArrowRight size={15} aria-hidden /></Link>
            </div>
            <div className="dd-frame">
              {OFFERS.map((o, i) => (
                <div key={o.id} id={`dd-p-${o.id}`} role="tabpanel" aria-label={o.title} className={`dd-pane${on === i ? " is-on" : ""}`} inert={on !== i ? true : undefined}>
                  {near ? (i === 0 ? <Records /> : i === 1 ? <Models near={near} /> : <Workspace near={near} />) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

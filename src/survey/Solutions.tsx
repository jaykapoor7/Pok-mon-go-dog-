"use client";

/* ════════════════════════════════════════════════════════════════════
   Sheet 08: solutions. Platforms are what Junewell builds; a solution is
   an institution's problem, solved with several of them at once. Five
   lines, each a place in the ward: pointing at a line shows that place.
   Every line is a link. On a phone each line carries its own picture.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Painting } from "./Painting";
import { SOLUTIONS, platform } from "./platforms";

export function Solutions() {
  const [sel, setSel] = useState(0);
  const [seen, setSeen] = useState<number[]>([0]);
  const show = (i: number) => { setSel(i); setSeen((s) => (s.includes(i) ? s : [...s, i])); };

  return (
    <section className="sy-sec sy-apps" id="solutions" data-sy-sheet="8" data-sy-name="Solutions" aria-labelledby="sy-apps-h">
      <div className="sy-wrap">
        <div className="sy-sh"><span className="sy-m"><b>08</b> Solutions</span><span className="sy-m">One record, many institutions</span></div>
        <div className="sy-apps-grid">
          <div>
            <h2 id="sy-apps-h" className="sy-h2">Built for the institutions that answer for a city.</h2>
            <p className="sy-p sy-apps-lead">Animal birth control, rabies prevention and municipal operations are where Junewell starts. The record underneath is general, so each new programme begins with what the last one recorded.</p>
            <ul className="sy-apps-list">
              {SOLUTIONS.map((a, i) => (
                <li key={a.key} className={sel === i ? "is-on" : undefined}>
                  <Link href={a.href} onPointerEnter={(e) => { if (e.pointerType === "mouse") show(i); }} onFocus={() => show(i)}>
                    <span className="sy-apps-thumb" aria-hidden><Painting name={a.art} sizes="96px" scale={false} /></span>
                    <span className="sy-apps-t">
                      <b>{a.name}</b>
                      <span>{a.line}</span>
                      <em className="sy-apps-uses">{a.uses.map((u) => platform(u).name).join(", ")}</em>
                    </span>
                    <ArrowRight size={18} aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
            <p className="sy-s sy-apps-next">Environmental health and the rest of One Health come later, on the same foundation.</p>
          </div>
          <figure className="sy-apps-art" aria-hidden>
            <div className="sy-apps-stack">
              {SOLUTIONS.map((a, i) => (seen.includes(i) ? <Painting key={a.key} name={a.art} sizes="(max-width: 960px) 1px, 720px" className={sel === i ? "is-on" : undefined} /> : null))}
            </div>
            <figcaption><i>{SOLUTIONS[sel].place}</i><span className="sy-m">Illustrative ward</span></figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

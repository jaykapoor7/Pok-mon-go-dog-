"use client";

/* ════════════════════════════════════════════════════════════════════
   Sheet 02: one record.

   The same dog, written down in five places: a resident's message, a
   surgery register, a vaccination card, a hospital's bite register and a
   claim sheet. As the page moves, each is read into its line of one
   record, which starts hatched ("not recorded") and fills. One line has
   no source, and stays hatched: the record does not pretend.

   The page's scroll is the only clock (useProgress). Each paper's flight
   is measured once from where it lies to the line it belongs on. With
   reduced motion, and on a phone, nothing flies: the papers lie beside
   the finished record.
   ════════════════════════════════════════════════════════════════════ */

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { DOG, RATE, rupees } from "./story";
import { useProgress } from "./useProgress";

type Row = { key: string; label: string; value: ReactNode; from: string; mark?: ReactNode };

const ROWS: Row[] = [
  { key: "who", label: "Animal", value: <>{DOG.what}<small>{DOG.coat}</small></>, from: "Field visit, after a resident's message" },
  { key: "ster", label: "Sterilised", value: <>{DOG.sterilised}<small>Ear notched, right</small></>, from: "Surgery register", mark: <em className="sy-v is-ok">Vet sign-off</em> },
  { key: "vacc", label: "Rabies vaccine", value: <>{DOG.vaccinated}<small>Next due {DOG.due}</small></>, from: "Vaccination card" },
  { key: "bite", label: "Linked report", value: <>Bite report, 28 Aug<small>Same street. A coordinator confirms the link.</small></>, from: "Hospital bite register", mark: <em className="sy-v is-warn">To confirm</em> },
  { key: "claim", label: "Claim", value: <>ABC-0924<small>1 × {rupees(RATE)}</small></>, from: "Claim sheet" },
];

export function Fragments() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  useProgress(root);

  /* measure each paper's flight to its line, in the stage's own pixels */
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const wide = window.matchMedia("(min-width: 961px)"), still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const off = (n: HTMLElement) => { let x = 0, y = 0, e: HTMLElement | null = n; while (e && e !== el) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent as HTMLElement | null; } return [x + n.offsetWidth / 2, y + n.offsetHeight / 2]; };
    const measure = () => {
      const on = wide.matches && !still.matches;
      setLive(on);
      if (!on) return;
      el.querySelectorAll<HTMLElement>("[data-frag]").forEach((f) => {
        const row = el.querySelector<HTMLElement>(`[data-row="${f.dataset.frag}"] .sy-rec-v`);
        if (!row) return;
        const a = off(f), b = off(row);
        f.style.setProperty("--dx", `${Math.round(b[0] - a[0])}px`);
        f.style.setProperty("--dy", `${Math.round(b[1] - a[1])}px`);
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    wide.addEventListener("change", measure);
    return () => { ro.disconnect(); wide.removeEventListener("change", measure); };
  }, []);

  const a = (i: number) => ({ "--a": (0.1 + i * 0.15).toFixed(2) }) as CSSProperties;

  return (
    <section ref={root} className={`sy-frag${live ? " is-live" : ""}`} data-sy-sheet="2" data-sy-name="The gap" aria-labelledby="sy-frag-h">
      <div className="sy-frag-pin">
        <div className="sy-wrap">
          <div className="sy-sh"><span className="sy-m"><b>02</b> The gap</span><span className="sy-m">Illustrative records</span></div>
          <div className="sy-frag-head">
            <h2 id="sy-frag-h" className="sy-h2">One animal, on five registers that never meet.</h2>
            <p className="sy-p is-lg">A resident&apos;s message. An operator&apos;s surgery register. A veterinarian&apos;s vaccination card. A hospital&apos;s bite register. A municipal claim sheet. Each institution keeps its own, and none can see the others. Sangam reads them into one record and keeps the source of every line.</p>
          </div>

          <div ref={stage} className="sy-frag-stage">
            <div className="sy-frag-cloud" aria-hidden>
              <p className="sy-frag-after">Five sources, one record.<br />One line still open, and shown that way.</p>
              <div className="sy-paper is-msg" data-frag="who" style={a(0)}>
                <p>Brown female by the banyan, limping since morning. Can someone come?</p>
                <small>Forwarded message, 28 Aug, 7:42 am</small>
              </div>
              <div className="sy-paper is-reg" data-frag="ster" style={a(1)}>
                <small>Surgery register, page 31</small>
                <table><tbody>
                  <tr><th>Sl</th><th>Date</th><th>Sex</th><th>Colour</th><th>Op</th><th>Mark</th></tr>
                  <tr><td>13</td><td>02/09</td><td>M</td><td>blk</td><td>C</td><td>notch R</td></tr>
                  <tr className="is-it"><td>14</td><td>02/09</td><td>F</td><td>brn</td><td>OH</td><td>notch R</td></tr>
                  <tr><td>15</td><td>02/09</td><td>F</td><td>wht</td><td>OH</td><td>notch R</td></tr>
                </tbody></table>
              </div>
              <div className="sy-paper is-vac" data-frag="vacc" style={a(2)}>
                <b>Anti-rabies vaccination</b>
                <p><span>Given</span>2 Sep 2026</p>
                <p><span>Next due</span>Sep 2027</p>
                <i aria-hidden />
              </div>
              <div className="sy-paper is-bite" data-frag="bite" style={a(3)}>
                <small>Hospital bite register</small>
                <p>28/08 &nbsp; Cat. II &nbsp; market street &nbsp; dog not traced</p>
              </div>
              <div className="sy-paper is-sheet" data-frag="claim" style={a(4)}>
                <small>Claim sheet, September</small>
                <table><tbody>
                  <tr><td>ABC-0923</td><td>Sterilisation</td><td>1</td><td>{rupees(RATE)}</td></tr>
                  <tr className="is-it"><td>ABC-0924</td><td>Sterilisation</td><td>1</td><td>{rupees(RATE)}</td></tr>
                  <tr><td>ABC-0925</td><td>Sterilisation</td><td>1</td><td>{rupees(RATE)}</td></tr>
                </tbody></table>
              </div>
            </div>

            <article className="sy-rec" aria-label={`The record for ${DOG.id}, an illustrative record`}>
              <header>
                <span><b className="sy-code">{DOG.id}</b><small>{DOG.place}</small></span>
                <span className="sy-st is-demo">Illustrative</span>
              </header>
              <dl>
                {ROWS.map((r, i) => (
                  <div key={r.key} className="sy-rec-row" data-row={r.key} style={a(i)}>
                    <dt>{r.label}</dt>
                    <dd>
                      <span className="sy-rec-none" aria-hidden>Not recorded</span>
                      <span className="sy-rec-v">{r.value}</span>
                      <span className="sy-rec-src">{r.mark}<span>From: {r.from}</span></span>
                    </dd>
                  </div>
                ))}
                <div className="sy-rec-row is-never">
                  <dt>Release photo</dt>
                  <dd><span className="sy-rec-none is-kept">Not recorded</span><span className="sy-rec-src"><span>No source holds one. The line stays open.</span></span></dd>
                </div>
              </dl>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}

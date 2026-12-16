"use client";

/* The product. Real screens from Junewell's demonstration site (an invented
   city programme; every record is illustrative), in one window. Scrolling
   moves through four capabilities and, within each, closes in on the part of
   the screen that does the work. Choosing a capability scrolls to it. */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { clamp, ease, ramp } from "./timeline";

type Rect = [number, number, number, number];
type Shot = { key: string; title: string; text: string; focus: Rect[]; pan: [number, number][]; alt: string };

/** Focus rectangles (wide screens) and pan points (phones) are in the
    screenshot's own 1440 by 900 coordinates. */
const SHOTS: Shot[] = [
  { key: "network", title: "Map the work", text: "Clinics and laboratories on the map, what each can provide today, and where each refers what it lacks.", focus: [[300, 160, 1390, 740], [300, 250, 940, 740]], pan: [[560, 330], [1170, 420]], alt: "Care network: a map of health centres and a laboratory, coloured by vaccine availability, beside a list of each centre's services." },
  { key: "coverage", title: "Measure what was done", text: "Coverage area by area, against population estimates that carry their method and date. Areas without an estimate say so.", focus: [[300, 170, 1400, 600], [300, 400, 1400, 880]], pan: [[555, 300], [760, 640]], alt: "Vaccination coverage: a target of 70%, and a table of areas with dogs on registers, dogs vaccinated and population estimates with their method." },
  { key: "work", title: "Coordinate partners", text: "Requests between laboratory, hospital, field team and municipality, each with an owner, a due date and a status.", focus: [[300, 280, 1400, 890]], pan: [[565, 520], [1120, 600]], alt: "Work between partners: a table of requests from the reference laboratory and teaching hospital to the animal care trust and the municipal division." },
  { key: "kaju", title: "Ask the assistant", text: "The assistant reads only what a person may see, notices what has gone quiet and prepares the next step for a person to approve.", focus: [[300, 90, 1400, 560], [900, 680, 1400, 880]], pan: [[600, 220], [1100, 760]], alt: "A team's Today screen: a box to ask the assistant, requests from partners, the day's queue, and a note from the assistant that no critical case has gone silent." },
];

const STEP = 0.75; // screens of scroll per capability
const NARROW = "(max-width: 759px), (orientation: portrait) and (max-width: 1099px)";
const PHONE_SCALE = 2.9; // on a phone the screen is shown this many window-widths wide, and panned

/** Scale and offset (in px of a ww by wh window) that put rect r in the middle. */
function frameOn(r: Rect, max: number, ww: number, wh: number) {
  const fw = (r[2] - r[0]) / 1440, fh = (r[3] - r[1]) / 900;
  const s = Math.min(max, 1 / Math.max(fw, fh));
  const cx = (r[0] + r[2]) / 2 / 1440, cy = (r[1] + r[3]) / 2 / 900;
  return { s, x: clamp((0.5 - cx * s) * ww, (1 - s) * ww, 0), y: clamp((0.5 - cy * s) * wh, (1 - s) * wh, 0) };
}

export function Product() {
  const root = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);

  useEffect(() => {
    const el = root.current!;
    const win = el.querySelector<HTMLElement>(".ex-pd-win")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = window.matchMedia(NARROW);
    let raf = 0;
    const frame = () => {
      raf = 0;
      const p = clamp(-el.getBoundingClientRect().top / (window.innerHeight * STEP), 0, SHOTS.length - 0.001);
      const k = Math.floor(p), t = p - k;
      const sh = SHOTS[k], ww = win.clientWidth, wh = win.clientHeight;
      let iw = ww, ih = wh, s = 1, x = 0, y = 0;
      if (narrow.matches) {
        // A phone shows part of the screen at a readable size and pans from one part to the next.
        iw = ww * PHONE_SCALE; ih = iw * 0.625;
        const m = reduce.matches ? 0 : ease(ramp(t, 0.4, 0.8));
        const cx = sh.pan[0][0] + ((sh.pan[1] ?? sh.pan[0])[0] - sh.pan[0][0]) * m;
        const cy = sh.pan[0][1] + ((sh.pan[1] ?? sh.pan[0])[1] - sh.pan[0][1]) * m;
        x = clamp(ww / 2 - (cx / 1440) * iw, ww - iw, 0);
        y = clamp(wh / 2 - (cy / 900) * ih, wh - ih, 0);
      } else if (!reduce.matches) {
        const a = frameOn(sh.focus[0], 1.7, ww, wh);
        const z1 = ease(ramp(t, 0.12, 0.42));
        s = 1 + (a.s - 1) * z1; x = a.x * z1; y = a.y * z1;
        if (sh.focus[1]) {
          const b = frameOn(sh.focus[1], 1.7, ww, wh), z2 = ease(ramp(t, 0.55, 0.85));
          s += (b.s - a.s) * z2; x += (b.x - a.x) * z2; y += (b.y - a.y) * z2;
        }
      }
      el.style.setProperty("--iw", `${iw.toFixed(1)}px`);
      el.style.setProperty("--ih", `${ih.toFixed(1)}px`);
      el.style.setProperty("--ps", s.toFixed(4));
      el.style.setProperty("--px", `${x.toFixed(1)}px`);
      el.style.setProperty("--py", `${y.toFixed(1)}px`);
      setI((v) => (v === k ? v : k));
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    kick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", kick); window.removeEventListener("resize", kick); };
  }, []);

  const go = (k: number) => {
    const el = root.current!;
    const y = el.getBoundingClientRect().top + window.scrollY + (k + 0.05) * window.innerHeight * STEP;
    window.scrollTo({ top: y, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };

  return (
    <section className="ex-pd" style={{ ["--n" as string]: SHOTS.length, ["--step" as string]: STEP } as CSSProperties} aria-labelledby="ex-pd-h">
      <div className="ex-pd-head">
        <h2 id="ex-pd-h">The same work, in the product.</h2>
        <p>Junewell as it runs today for canine health and rabies prevention.</p>
      </div>
      <div ref={root} className="ex-pd-track">
      <div className="ex-pd-pin">
        <figure className="ex-pd-frame">
          <div className="ex-pd-win">
            {SHOTS.map((s, k) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={s.key} className={k === i ? "is-on" : undefined} src={`/specimen/product/${s.key}-1440.webp`} srcSet={`/specimen/product/${s.key}-1440.webp 1440w, /specimen/product/${s.key}.webp 2880w`} sizes="(max-width: 759px) 290vw, 70vw" alt={s.alt} aria-hidden={k !== i} loading="lazy" decoding="async" width={1440} height={900} />
            ))}
          </div>
        </figure>
        <ol className="ex-pd-steps">
          {SHOTS.map((s, k) => (
            <li key={s.key} className={k === i ? "is-on" : undefined}>
              <button type="button" aria-current={k === i ? "step" : undefined} onClick={() => go(k)}>{s.title}</button>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="ex-pd-now" aria-hidden="true">{SHOTS[i].text}</p>
        <p className="ex-pd-cap">Screens from the demonstration site. The programme and its records are invented.</p>
      </div>
      </div>
    </section>
  );
}

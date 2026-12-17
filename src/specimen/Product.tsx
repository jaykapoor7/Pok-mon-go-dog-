"use client";

/* Chapter 04: the product at work. Real screens from Junewell's demonstration
   site (an invented city programme; every record is illustrative), shown in
   one window. Scrolling moves through five capabilities; within each, the
   view closes in on the part of the screen that does the work. Choosing a
   step scrolls to it. */

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { clamp, ease, ramp } from "./timeline";
import { Rise } from "./Rise";

type Rect = [number, number, number, number];
type Shot = { key: string; title: string; text: string; focus: Rect[]; alt: string };

/** Focus rectangles are in the screenshot's own 1440 by 900 coordinates. */
const SHOTS: Shot[] = [
  { key: "overview", title: "See the whole programme", text: "Decisions waiting, cases by week and laboratory results for a city programme, read from every partner's records.", focus: [[300, 120, 1400, 880], [900, 430, 1400, 880]], alt: "Programme overview: bite exposures, courses completed, laboratory-confirmed cases, a list of decisions waiting and a chart of bites by week." },
  { key: "network", title: "Know where care is", text: "Clinics and laboratories on the map, what each can provide today, and where each sends people for what it lacks.", focus: [[300, 160, 1390, 740], [300, 250, 940, 740]], alt: "Care network: a map of health centres and a laboratory, coloured by vaccine availability, beside a list of each centre's services." },
  { key: "coverage", title: "Measure what was done", text: "Coverage area by area, against population estimates that carry their survey method and date. Areas without an estimate say so.", focus: [[300, 170, 1400, 600], [300, 400, 1400, 880]], alt: "Vaccination coverage: a target of 70%, and a table of areas with dogs on registers, dogs vaccinated and population estimates with their method." },
  { key: "work", title: "Coordinate the response", text: "Requests between laboratory, hospital, animal team and municipality, each with an owner, a due date and a status.", focus: [[300, 280, 1400, 890]], alt: "Work between partners: a table of requests from the reference laboratory and teaching hospital to the animal care trust and the municipal division." },
  { key: "kaju", title: "Ask the assistant", text: "The assistant reads only what a person may see, notices what has gone quiet and prepares the next step for a person to approve.", focus: [[300, 90, 1400, 560], [900, 680, 1400, 880]], alt: "An NGO team's Today screen: a box to ask the assistant, requests from programme partners, the day's queue, and a note from the assistant that no critical case has gone silent." },
];

const STEP = 0.9; // screens of scroll per capability

/** Scale and offset (in % of the frame) that put rect r in the middle. */
function frameOn(r: Rect, max: number) {
  const fw = (r[2] - r[0]) / 1440, fh = (r[3] - r[1]) / 900;
  const s = Math.min(max, 1 / Math.max(fw, fh));
  const cx = (r[0] + r[2]) / 2 / 1440, cy = (r[1] + r[3]) / 2 / 900;
  return { s, x: clamp((0.5 - cx * s) * 100, (1 - s) * 100, 0), y: clamp((0.5 - cy * s) * 100, (1 - s) * 100, 0) };
}

export function Product() {
  const root = useRef<HTMLElement>(null);
  const [i, setI] = useState(0);
  const lens = useRef<HTMLDivElement>(null);

  /* A lens follows the pointer over the screen and shows it closer, so the
     small print of the product can be read. Mouse only. */
  const look = (e: PointerEvent<HTMLDivElement>) => {
    const L = lens.current;
    if (!L || e.pointerType !== "mouse") return;
    const img = e.currentTarget.querySelector<HTMLImageElement>("img.is-on");
    if (!img) return;
    const win = e.currentTarget.getBoundingClientRect(), r = img.getBoundingClientRect();
    const Z = 2.2, size = L.offsetWidth;
    const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    L.style.setProperty("--lx", `${e.clientX - win.left}px`);
    L.style.setProperty("--ly", `${e.clientY - win.top}px`);
    L.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
    L.style.backgroundSize = `${r.width * Z}px ${r.height * Z}px`;
    L.style.backgroundPosition = `${size / 2 - fx * r.width * Z}px ${size / 2 - fy * r.height * Z}px`;
    L.classList.add("is-on");
  };

  useEffect(() => {
    const el = root.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    const frame = () => {
      raf = 0;
      const unit = window.innerHeight * STEP;
      const p = clamp(-el.getBoundingClientRect().top / unit, 0, SHOTS.length - 0.001);
      const k = Math.floor(p), t = p - k;
      const narrow = window.innerWidth < 760;
      const sh = SHOTS[k], max = narrow ? 2.8 : 2.1;
      // Whole screen, then the first area, then the second if there is one.
      let s = 1, x = 0, y = 0;
      if (!reduce.matches) {
        const a = frameOn(sh.focus[0], max);
        const z1 = ease(ramp(t, 0.12, 0.42));
        s = 1 + (a.s - 1) * z1; x = a.x * z1; y = a.y * z1;
        if (sh.focus[1]) {
          const b = frameOn(sh.focus[1], max), z2 = ease(ramp(t, 0.55, 0.85));
          s += (b.s - a.s) * z2; x += (b.x - a.x) * z2; y += (b.y - a.y) * z2;
        }
      }
      el.style.setProperty("--ps", s.toFixed(4));
      el.style.setProperty("--px", `${x.toFixed(3)}%`);
      el.style.setProperty("--py", `${y.toFixed(3)}%`);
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
    <section ref={root} id="product" className="sx-pd" style={{ ["--n" as string]: SHOTS.length, ["--step" as string]: STEP } as CSSProperties} aria-labelledby="sx-pd-h">
      <div className="sx-pd-pin">
        <div className="sx-pd-l">
          <Rise id="sx-pd-h" text="The product at work." after="One city programme, end to end." />
          <p className="sx-pd-lede">Junewell as it runs today for canine health and rabies prevention, from the clinic to the laboratory to the street.</p>
          <ul className="sx-pd-steps">
            {SHOTS.map((s, k) => (
              <li key={s.key} className={k === i ? "is-on" : undefined}>
                <button type="button" aria-current={k === i ? "step" : undefined} onClick={() => go(k)}>
                  <b>{s.title}</b>
                </button>
                <p>{s.text}</p>
              </li>
            ))}
          </ul>
        </div>
        <figure className="sx-pd-frame">
          <div className="sx-pd-win" onPointerMove={look} onPointerLeave={() => lens.current?.classList.remove("is-on")}>
            {SHOTS.map((s, k) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={s.key} className={k === i ? "is-on" : undefined} src={`/specimen/product/${s.key}-1440.webp`} srcSet={`/specimen/product/${s.key}-1440.webp 1440w, /specimen/product/${s.key}.webp 2880w`} sizes="(max-width: 759px) 200vw, 66vw" alt={s.alt} aria-hidden={k !== i} loading="lazy" decoding="async" width={1440} height={900} />
            ))}
            <div className="sx-lens" ref={lens} aria-hidden="true" />
          </div>
          <figcaption>Screens from the demonstration site. The programme and every record shown are invented.</figcaption>
        </figure>
        <p className="sx-pd-now" aria-live="polite"><b>{SHOTS[i].title}</b><span>{SHOTS[i].text}</span></p>
      </div>
    </section>
  );
}

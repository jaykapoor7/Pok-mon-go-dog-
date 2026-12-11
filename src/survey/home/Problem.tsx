"use client";

/* ════════════════════════════════════════════════════════════════════
   Section 02, the problem. Built on the blueprint of BlueDot's second
   homepage section: one short film that plays when it comes into view
   and loops.

     1. The headline is written word by word, its subject in colour.
     2. It steps back, a statistic appears, and a rule draws under it.
     3. The rule becomes a time axis and the years are typed beneath it.
     4. The headline leaves, a playhead rises and sweeps the years. Each
        outbreak surfaces as the playhead passes it, and the title above
        names the outbreaks of the current chapter.
     5. Our addition: the last beat lights the whole axis for rabies,
        which never left.

   After the film, four forces cycle over a painting, as BlueDot's four
   themes do over their photograph.

   Everything is drawn here, from public record: where each outbreak was
   first recognised and the animal it came from. Dark circles were
   declared WHO public health emergencies; the haze marks pandemics. It
   pauses out of view, has a pause control, and with reduced motion it
   shows its final frame.
   ════════════════════════════════════════════════════════════════════ */

import { Pause, Play, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Painting } from "../Painting";
import type { ArtName } from "../art";
import "./problem.css";

/* ── the record ─────────────────────────────────────────────────────── */

type Kind = "outbreak" | "emergency";
type Outbreak = {
  name: string; year: number; where: string; host?: string;
  kind: Kind; haze?: number; v: number; chapter: number;
};

/* v places the circle vertically inside the plot (0 top, 1 bottom). */
const EVENTS: Outbreak[] = [
  { name: "Nipah", year: 1999, where: "Malaysia", host: "pigs", kind: "outbreak", v: 0.7, chapter: 0 },
  { name: "West Nile", year: 1999, where: "New York", host: "birds", kind: "outbreak", v: 0.12, chapter: 0 },
  { name: "SARS", year: 2003, where: "China", host: "civets", kind: "outbreak", v: 0.36, chapter: 0 },
  { name: "H5N1", year: 2004, where: "Asia", host: "poultry", kind: "outbreak", v: 0.86, chapter: 0 },
  { name: "H1N1", year: 2009, where: "Pandemic", host: "pigs", kind: "emergency", haze: 1, v: 0.52, chapter: 1 },
  { name: "MERS", year: 2012, where: "Middle East", host: "camels", kind: "outbreak", v: 0.16, chapter: 2 },
  { name: "Ebola", year: 2014, where: "West Africa", kind: "emergency", v: 0.78, chapter: 2 },
  { name: "Nipah", year: 2018, where: "Kerala", host: "bats", kind: "outbreak", v: 0.3, chapter: 2 },
  { name: "COVID-19", year: 2020, where: "Pandemic", kind: "emergency", haze: 1.3, v: 0.56, chapter: 3 },
  { name: "Lumpy skin", year: 2022, where: "India", host: "cattle", kind: "outbreak", v: 0.9, chapter: 4 },
  { name: "Mpox", year: 2022, where: "Global", kind: "emergency", v: 0.08, chapter: 4 },
  { name: "H5N1", year: 2024, where: "USA", host: "cattle", kind: "outbreak", v: 0.34, chapter: 4 },
];

const Y0 = 1998;
const Y1 = 2025;

/* ── the score, in seconds ──────────────────────────────────────────── */

const WORDS = ["The", "living", "world", "is", "connected.", "Its", "data", "isn’t."];
const KEY = 3; /* the first three words are the subject */
const T = {
  word0: 0.2, wordGap: 0.22, settle: 2.7, sub: 3.3,
  rule0: 0.6, ruleA: 2.6, rule1: 5.4,
  years0: 5.4, years1: 7.2,
  out: 7.6, top0: 7.8, top1: 8.4,
  play0: 8.4, play1: 19.8,
  rab0: 20.1, rab1: 21.3,
  still: 22, end: 26,
};

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const outCubic = (x: number) => 1 - (1 - x) ** 3;
const outBack = (x: number) => { const c = 1.6; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };

/* ── geometry: a wide frame and a phone frame ───────────────────────── */

type Frame = {
  W: number; H: number; x0: number; x1: number; top: number; bot: number;
  r: number; fName: number; fSub: number; fYear: number; fTitle: number;
  every: number; haze: number; band: number;
};
const WIDE: Frame = { W: 1920, H: 1080, x0: 230, x1: 1730, top: 132, bot: 900, r: 64, fName: 20, fSub: 16, fYear: 19, fTitle: 46, every: 1, haze: 300, band: 40 };
const TALL: Frame = { W: 900, H: 1320, x0: 96, x1: 820, top: 150, bot: 1150, r: 84, fName: 27, fSub: 22, fYear: 23, fTitle: 44, every: 2, haze: 250, band: 46 };

const xOf = (f: Frame, y: number) => f.x0 + ((y - Y0) / (Y1 - Y0)) * (f.x1 - f.x0);
const yOf = (f: Frame, v: number) => f.top + f.r + 24 + v * (f.bot - f.top - 2 * f.r - 24 - f.band - 40);

export function Problem() {
  const root = useRef<HTMLElement>(null);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [seen, setSeen] = useState(false);
  const [still, setStill] = useState(false);
  const [tall, setTall] = useState(false);

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nm = window.matchMedia("(max-width: 760px)");
    const sync = () => { setStill(rm.matches); setTall(nm.matches); };
    sync();
    rm.addEventListener("change", sync); nm.addEventListener("change", sync);
    return () => { rm.removeEventListener("change", sync); nm.removeEventListener("change", sync); };
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting && e.intersectionRatio > 0.3), { threshold: [0, 0.3, 0.6] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (still || !playing || !seen) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      setT((v) => (v + dt >= T.end ? 0 : v + dt));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [still, playing, seen]);

  const now = still ? T.still : t;
  const f = tall ? TALL : WIDE;
  const fade = 1 - span(now, T.end - 0.7, T.end);

  /* playhead */
  const yearNow = Y0 + span(now, T.play0, T.play1) * (Y1 - Y0);
  const headX = xOf(f, yearNow);
  const headUp = outCubic(span(now, T.top0, T.top1));

  /* axes */
  const ruleW = now < T.ruleA
    ? outCubic(span(now, T.rule0, T.ruleA)) * 0.14
    : 0.14 + outCubic(span(now, T.settle + 0.3, T.rule1)) * 0.86;
  const topW = outCubic(span(now, T.top0, T.top1));

  /* which events are up, and the chapter the title names */
  const up = EVENTS.map((e) => {
    const at = T.play0 + ((e.year - Y0) / (Y1 - Y0)) * (T.play1 - T.play0);
    return { e, at, k: span(now, at, at + 0.55) };
  });
  const lastUp = [...up].reverse().find((u) => u.k > 0);
  const rab = span(now, T.rab0, T.rab1);
  const chapter = rab > 0 ? -1 : lastUp?.e.chapter ?? null;
  const titleItems = chapter === -1
    ? [{ key: "rab", name: "Rabies, every year", o: clamp(rab * 2) }]
    : chapter === null ? [] : up.filter((u) => u.e.chapter === chapter && u.k > 0).map((u, i) => ({ key: `${u.e.name}-${u.e.year}-${i}`, name: u.e.name, o: clamp(u.k * 1.6) }));

  const phase = now < T.settle ? "a" : now < T.out ? "b" : "c";

  return (
    <section ref={root} className={`od${still ? " is-still" : ""}`} data-sy-sheet="" data-sy-name="The problem" aria-labelledby="od-h" id="problem">
      <div className="od-film" style={{ "--od-fade": fade } as CSSProperties}>
        <div className="od-copy" data-ph={still ? "s" : phase}>
          <h2 id="od-h" className="od-h">
            {WORDS.map((w, i) => (
              <span key={i} className={`od-w${i < KEY ? " is-key" : ""}`} data-on={still || now > T.word0 + i * T.wordGap ? "" : undefined}>
                {w}{i < WORDS.length - 1 ? " " : ""}
              </span>
            ))}
          </h2>
          <p className="od-sub" data-on={still || now > T.sub ? "" : undefined}>
            About 60% of infectious diseases in people come from animals, and about 75% of the new ones.
          </p>
        </div>

        <svg className="od-svg" viewBox={`0 0 ${f.W} ${f.H}`} role="img" aria-labelledby="od-svg-t od-svg-d" preserveAspectRatio="xMidYMid meet">
          <title id="od-svg-t">Outbreaks that began in animals, 1998 to 2025</title>
          <desc id="od-svg-d">
            {EVENTS.map((e) => `${e.name}, ${e.where}, ${e.year}${e.host ? `, from ${e.host}` : ""}${e.kind === "emergency" ? ", declared a WHO emergency" : ""}.`).join(" ")}
            {" "}Rabies runs under all of them: about 59,000 deaths every year, mostly after dog bites.
          </desc>
          <defs>
            <radialGradient id="od-haze">
              <stop offset="0" stopColor="#2f9bff" stopOpacity="0.9" />
              <stop offset="0.55" stopColor="#3aa8ff" stopOpacity="0.62" />
              <stop offset="1" stopColor="#4cb4ff" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="od-glow">
              <stop offset="0.5" stopColor="#45dcbc" stopOpacity="0.55" />
              <stop offset="1" stopColor="#45dcbc" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="od-dark-glow">
              <stop offset="0.5" stopColor="#11243f" stopOpacity="0.2" />
              <stop offset="1" stopColor="#11243f" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="od-band" x1="0" x2="1">
              <stop offset="0" stopColor="#b42318" />
              <stop offset="1" stopColor="#c8401f" />
            </linearGradient>
          </defs>

          {/* title: the outbreaks of this chapter */}
          <text className="od-title" x={f.W / 2} y={f.top - (tall ? 52 : 46)} fontSize={f.fTitle} textAnchor="middle">
            {titleItems.map((it, i) => (
              <tspan key={it.key} opacity={it.o}>
                {i > 0 ? <tspan className="od-slash"> / </tspan> : null}
                {it.name.toUpperCase()}
              </tspan>
            ))}
          </text>

          {/* top rule */}
          <line className="od-rule" x1={f.x0 - 60} x2={f.x0 - 60 + (f.x1 - f.x0 + 120) * topW} y1={f.top} y2={f.top} opacity={topW > 0 ? 1 : 0} />

          {/* haze first, so every circle sits above it */}
          {up.filter((u) => u.e.haze && u.k > 0).map((u) => {
            const g = outCubic(span(now, u.at, u.at + 1.6));
            return <circle key={`h${u.e.year}`} cx={xOf(f, u.e.year)} cy={yOf(f, u.e.v)} r={f.haze * (u.e.haze ?? 1) * g} fill="url(#od-haze)" opacity={0.9} />;
          })}

          {up.filter((u) => u.k > 0).map((u, i) => {
            const e = u.e;
            const s = outBack(u.k);
            const cx = xOf(f, e.year);
            const cy = yOf(f, e.v);
            const dark = e.kind === "emergency";
            const lines = [e.name.toUpperCase(), e.where.toUpperCase(), e.host ? `FROM ${e.host.toUpperCase()}` : undefined].filter(Boolean) as string[];
            /* every line fits the circle: shrink a long one rather than let it spill */
            const fit = (l: string, base: number, w: number) => Math.min(base, (2 * f.r * 0.86) / (l.length * w));
            const lh = f.fSub * 1.12;
            const y0 = cy - ((lines.length - 1) * lh) / 2 + f.fSub * 0.36;
            return (
              <g key={`${e.name}${e.year}${i}`} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`} opacity={clamp(u.k * 2)}>
                <circle cx={cx} cy={cy} r={f.r * 1.75} fill={dark ? "url(#od-dark-glow)" : "url(#od-glow)"} />
                <circle cx={cx} cy={cy} r={f.r} className={dark ? "od-dot is-dark" : "od-dot"} />
                <text textAnchor="middle" className={dark ? "od-lab is-dark" : "od-lab"}>
                  {lines.map((l, j) => (
                    <tspan key={j} x={cx} y={y0 + j * lh} fontSize={j === 0 ? fit(l, f.fName, 0.64) : fit(l, f.fSub, 0.6)} className={j === 0 ? "od-name" : j === 2 ? "od-host" : "od-where"}>{l}</tspan>
                  ))}
                </text>
              </g>
            );
          })}

          {/* rabies: under everything, every year */}
          {rab > 0 && (
            <g className="od-rab">
              <rect x={f.x0 - 30} y={f.bot - f.band - 14} height={f.band} width={(f.x1 - f.x0 + 60) * outCubic(rab)} rx={f.band / 2} fill="url(#od-band)" />
              <text x={f.x0 - 30 + f.band * 0.6} y={f.bot - 14 - f.band / 2 + 7} fontSize={tall ? 19 : 20} opacity={span(now, T.rab0 + 0.5, T.rab1)}>
                {tall ? "RABIES  ABOUT 59,000 DEATHS A YEAR" : "RABIES  ABOUT 59,000 DEATHS EVERY YEAR, MOSTLY AFTER DOG BITES"}
              </text>
            </g>
          )}

          {/* playhead */}
          {headUp > 0 && (
            <g className="od-head" opacity={1 - rab}>
              <line x1={headX} x2={headX} y1={f.top} y2={f.bot} strokeWidth={1.5} opacity={headUp} />
              <path d={`M ${headX - 17} ${f.bot} L ${headX} ${f.bot - 105 * headUp} L ${headX + 17} ${f.bot} Z`} />
            </g>
          )}

          {/* the rule that becomes the time axis */}
          <line className="od-rule" x1={f.x0 - 60} x2={f.x0 - 60 + (f.x1 - f.x0 + 120) * ruleW} y1={f.bot} y2={f.bot} />

          {/* years, typed in */}
          {Array.from({ length: Y1 - Y0 + 1 }, (_, i) => Y0 + i).filter((y) => (y - Y0) % f.every === 0).map((y, i, all) => {
            const at = T.years0 + (i / all.length) * (T.years1 - T.years0);
            const o = span(now, at, at + 0.25);
            const x = xOf(f, y);
            return (
              <text key={y} className="od-year" x={x} y={f.bot + 30} fontSize={f.fYear} opacity={o} transform={`rotate(-58 ${x} ${f.bot + 30})`} textAnchor="end">
                {y}
              </text>
            );
          })}
        </svg>

        {!still && (
          <div className="od-ctl">
            <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause the outbreak timeline" : "Play the outbreak timeline"}>
              {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            </button>
            <button type="button" onClick={() => { setT(0); setPlaying(true); }} aria-label="Replay the outbreak timeline">
              <RotateCcw size={16} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <div className="od-key">
        <p>
          <span className="od-sw" aria-hidden="true" /> An outbreak, where it was first recognised and the animal it came from.{" "}
          <span className="od-sw is-dark" aria-hidden="true" /> Declared a WHO emergency.{" "}
          <span className="od-sw is-haze" aria-hidden="true" /> Pandemic.
        </p>
        <p className="od-src">
          Sources: <a href="https://www.unep.org/resources/frontiers-2016-emerging-issues-environmental-concern">UNEP Frontiers 2016</a>,{" "}
          <a href="https://www.who.int/news-room/fact-sheets/detail/rabies">WHO rabies fact sheet</a>,{" "}
          <a href="https://www.who.int/emergencies/disease-outbreak-news">WHO Disease Outbreak News</a>.
        </p>
      </div>

      <Forces />
    </section>
  );
}

/* ── four forces, cycling over a painting ───────────────────────────── */

const FORCES: { h: string; p: string; art: ArtName }[] = [
  { h: "Spillover", p: "Most new infections in people begin in animals. Livestock, wildlife and street dogs share our streets, farms and markets.", art: "farm" },
  { h: "Persistence", p: "Old diseases stay. Rabies is preventable, and still kills about 59,000 people a year, almost all after a dog bite.", art: "ward" },
  { h: "Amplification", p: "Crowded cities, moving herds and trade carry infection further and faster than any one programme can follow.", art: "panorama" },
  { h: "Fragmentation", p: "The evidence sits in hospital registers, field spreadsheets, laboratory files and livestock censuses that never meet.", art: "hospital" },
];

function Forces() {
  const box = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [seen, setSeen] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(rm.matches);
    sync();
    rm.addEventListener("change", sync);
    return () => rm.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (still || !playing || !seen) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % FORCES.length), 5200);
    return () => window.clearInterval(id);
  }, [still, playing, seen, i]);

  return (
    <div className="od-forces" ref={box}>
      <div className="od-plate">
        {FORCES.map((f, k) => (
          <div key={f.h} className="od-face" data-on={k === i ? "" : undefined} aria-hidden={k !== i}>
            <Painting name={f.art} sizes="(max-width: 760px) 100vw, 1200px" scale={false} className="od-pic" />
            <div className="od-say">
              <h3>{f.h}</h3>
              <p>{f.p}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="od-tabs" role="group" aria-label="Forces">
        {FORCES.map((f, k) => (
          <button key={f.h} type="button" aria-pressed={k === i} onClick={() => { setI(k); setPlaying(false); }}>
            {f.h}
          </button>
        ))}
        {!still && (
          <button type="button" className="od-tabs-ctl" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause the forces" : "Play the forces"}>
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          </button>
        )}
      </div>
      <p className="od-turn">
        No institution sees the whole picture. <Link href="#city">See how Junewell connects it</Link>
      </p>
    </div>
  );
}

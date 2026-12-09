"use client";

/* ════════════════════════════════════════════════════════════════════
   Sheet 01: the ward.

   One painting of an illustrative ward, read four ways: the world, then
   what Sangam, Drishti and Chakra each make of it. The world is
   the painting alone. The record puts a ring under every dog the
   painting holds and opens one of them. The picture counts those dogs by
   round area, hatching what nobody has surveyed. The decision draws what
   an office does with it. Each overlay is placed from the painting's own
   manifest, so a ring sits under the dog it belongs to at any size.

   The page's one arrival: the ward appears as a pencil drawing and the
   colour runs into it. After that the four readings turn on their own,
   slowly, until someone chooses one; there is a pause button, and with
   reduced motion nothing turns by itself.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, ArrowUp, ArrowUpRight, Pause, Play, Sparkle } from "lucide-react";
import { LIVE_DEMO_PUBLIC, LIVE_DEMO_URL } from "@/lib/demo-site";
import wardJson from "./art/ward.json";
import { arc, at, lattice, ring, type Area, type Man } from "./geo";
import { Painting } from "./Painting";
import { CLAIMS, DOG, FLAGGED, PACKAGE, PASSING } from "./story";

type Thing = { id: string; at: number[]; base: number[]; map: number[]; kind?: string; tag?: string; label?: string; role?: string };
const W = wardJson as unknown as Man & { places: Thing[]; animals: Thing[]; people: Thing[] };
const by = (list: Thing[], id: string) => list.find((x) => x.id === id) as Thing;
const DOGS = W.animals.filter((a) => a.kind === "dog");
const NOTCHED = DOGS.filter((d) => d.tag === "notch").length;
const DOT = ring(W, 1.55);

/* the picture: round areas 24 m across, counted from the dogs in the painting */
const GRID = lattice(W, DOGS, 12, [-9, -15]);
/* the housing block at the top of the sheet: in view at every width, and no team has been there */
const unsurveyed = (a: Area) => a.map[0] > -12 && a.map[0] < 30 && a.map[1] < -66 && a.map[1] > -110;
const painted = (a: Area) => {
  const u = a.c[0] / W.w, v = a.c[1] / W.h;
  const l = Math.max(0, 1 - u / 0.3), t = Math.max(0, 1 - v / 0.14), b = Math.max(0, 1 - (1 - v) / 0.12);
  return u < 0.99 && 1 - Math.hypot(l, Math.max(t, b)) > 0.8;
};
const AREAS = GRID.cover(painted).sort((p, q) => Math.hypot(p.map[0] + 9, p.map[1] + 15) - Math.hypot(q.map[0] + 9, q.map[1] + 15));
const HATCHED = AREAS.filter((a) => unsurveyed(a) && !a.n).length;

/* the map's lettering */
const NAMES: { id: string; text: string; dx?: number; dy?: number; wide?: boolean }[] = [
  { id: "office", text: "Ward office", dy: -10 },
  { id: "banyan", text: "The banyan", dy: -8 },
  { id: "hospital", text: "Government hospital", dy: -12, dx: 30 },
  { id: "abc", text: "Animal birth control centre", dy: -6, dx: 40, wide: true },
  { id: "plot", text: "Vacant plot", dy: -34, dx: -10 },
];

/* the record: four things that happened, each a record of its own */
const EVENTS: { who: string; text: string; wide?: boolean }[] = [
  { who: "team-1", text: "Field visit" },
  { who: "vet", text: "Surgery" },
  { who: "patient", text: "Bite report", wide: true },
  { who: "clerk", text: "Claim review" },
];

const LENSES = [
  { title: "The world", by: "", line: "One ward, as it is. Every institution in it keeps its own records." },
  { title: "Sangam", by: "Data", line: "Every animal, place and event, connected into one governed record." },
  { title: "Drishti", by: "Geospatial", line: "The record on the map. See coverage, change and the gaps." },
  { title: "Chakra", by: "Operations", line: "Teams sent, work verified, claims decided on evidence." },
  { title: "Kaju", by: "AI", line: "Ask a question. Kaju reads the records and drafts the next step." },
];

/* what someone asks, and the platform that answers: the hero's one line of dialogue per reading */
const ASKS = [
  "What do we know about this ward today?",
  "Show me everything on record for the dog at the banyan.",
  "Where are the animals on record, and where has nobody looked?",
  "Which September claims can the ward office accept?",
  "Which September claims are missing evidence?",
];

const subject = by(W.animals, "d-banyan-3");
const office = by(W.people, "clerk"), centre = by(W.places, "abc"), patient = by(W.people, "patient"), van = by(W.places, "van"), plot = by(W.places, "plot");
const PLOT_RING = ring(W, 15);
/* claims go to the office; the hospital asks for the dog to be found; the van is sent where a round is due */
const FLOWS: { key: string; from: number[]; to: number[]; bow: number; flame?: boolean }[] = [
  { key: "claims", from: [centre.at[0] + 60, centre.at[1] + 40], to: office.base, bow: 0.2 },
  { key: "follow", from: patient.base, to: [subject.base[0] + 22, subject.base[1]], bow: 0.3 },
  { key: "round", from: van.base, to: [plot.base[0] + 40, plot.base[1] + 40], bow: 0.22, flame: true },
];
/* Kaju: what it read to answer one question, in the order it read it, ending at the person who decides */
const READS: { key: string; p: number[]; text: string; wide?: boolean }[] = [
  { key: "claim", p: [centre.at[0] + 60, centre.at[1] + 40], text: "Read: claim and surgery record", wide: true },
  { key: "animal", p: [subject.base[0], subject.base[1]], text: "Read: release photo, not on record", wide: true },
  { key: "person", p: office.base, text: "Drafted a note. Waiting for a person." },
];
const FLAG_CLAIMS = CLAIMS.filter((c) => c.issue);
const SHORT: Record<number, string> = { 0: "Release photo missing", 5: "Amount is not 1 × rate", 7: "Claimed twice" };

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const [lens, setLens] = useState(0);
  const [auto, setAuto] = useState(false);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(true);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const img = el.querySelector<HTMLImageElement>("img[data-sy-hero]");
    let t = 0;
    let t2 = 0;
    const go = () => { el.classList.add("is-in"); t2 = window.setTimeout(() => el.classList.add("is-painted"), still ? 0 : 3300); if (!still) t = window.setTimeout(() => setAuto(true), 3600); };
    if (!img || (img.complete && img.naturalWidth > 0)) go();
    else { img.addEventListener("load", go, { once: true }); img.addEventListener("error", go, { once: true }); }
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => { window.clearTimeout(t); window.clearTimeout(t2); io.disconnect(); img?.removeEventListener("load", go); img?.removeEventListener("error", go); };
  }, []);

  const choose = (i: number) => { setAuto(false); setLens(i); };
  const next = () => setLens((l) => (l + 1) % LENSES.length);

  return (
    <section ref={root} className="sy-hero" data-lens={lens} data-auto={auto ? 1 : 0} data-held={held || !seen ? 1 : 0} data-sy-sheet="1" data-sy-name="Junewell" aria-labelledby="sy-hero-h">
      <div className="sy-hero-art">
        <div className="sy-hero-window">
        <div className="sy-hero-canvas">
          <Painting name="ward" sizes="(max-width: 1020px) 230vw, 76vw" eager scale={false} className="sy-hero-sketch" />
          <Painting name="ward" sizes="(max-width: 1020px) 230vw, 76vw" eager hero className="sy-hero-colour" />
          {/* (the first is the same file as a pencil drawing; the browser fetches it once) */}

          <svg className="sy-hero-geo" viewBox={`0 0 ${W.w} ${W.h}`} aria-hidden focusable="false">
            <defs>
              <pattern id="sy-hatch-a" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="9" stroke="#141a35" strokeWidth="2.4" opacity="0.5" /></pattern>
            </defs>

            {/* 2 · the record: a ring under every dog in the painting; a filled centre where the ear is notched */}
            <g className="sy-l sy-l1">
              {DOGS.map((d, i) => (
                <g key={d.id} className="sy-ring" style={{ "--i": i } as CSSProperties}>
                  <ellipse cx={d.base[0]} cy={d.base[1]} rx={DOT.rx} ry={DOT.ry} />
                  {d.tag === "notch" ? <ellipse className="is-fill" cx={d.base[0]} cy={d.base[1]} rx={DOT.rx * 0.42} ry={DOT.ry * 0.42} /> : null}
                </g>
              ))}
              <path className="sy-lead" d={`M${subject.base[0]} ${subject.base[1] + 14} L${subject.base[0]} ${W.h * 0.665} L${W.w * 0.2} ${W.h * 0.665}`} />
            </g>

            {/* 3 · the picture: the same dogs, counted by round area */}
            <g className="sy-l sy-l2">
              {AREAS.map((a, i) => (
                <ellipse key={a.key} className={`sy-area is-n${Math.min(a.n, 3)}${!a.n && unsurveyed(a) ? " is-hatch" : ""}`} cx={a.c[0]} cy={a.c[1]} rx={GRID.rx} ry={GRID.ry} style={{ "--i": Math.min(i, 40), ...(!a.n && unsurveyed(a) ? { fill: "url(#sy-hatch-a)" } : null) } as CSSProperties} />
              ))}
            </g>

            {/* 4 · the decision: what moves between places because of the record */}
            <g className="sy-l sy-l3">
              <ellipse className="sy-due" cx={plot.base[0]} cy={plot.base[1] + 26} rx={PLOT_RING.rx} ry={PLOT_RING.ry} />
              {FLOWS.map((f, i) => (
                <g key={f.key} style={{ "--i": i } as CSSProperties}>
                  <path className={`sy-flow${f.flame ? " is-flame" : ""}`} pathLength={1} d={arc(f.from, f.to, f.bow)} />
                  <ellipse className={`sy-flow-end${f.flame ? " is-flame" : ""}`} cx={f.to[0]} cy={f.to[1]} rx={9} ry={5.6} />
                </g>
              ))}
            </g>

            {/* 5 · Kaju: the records it read for one answer, and where the answer waits */}
            <g className="sy-l sy-l4">
              <ellipse className="sy-ring-k" cx={subject.base[0]} cy={subject.base[1]} rx={DOT.rx * 1.5} ry={DOT.ry * 1.5} />
              {READS.slice(1).map((r, i) => <path key={r.key} className="sy-read" pathLength={1} style={{ "--i": i } as CSSProperties} d={arc(READS[i].p, r.p, i ? -0.24 : 0.26)} />)}
              {READS.map((r, i) => <path key={r.key} className="sy-spark" style={{ "--i": i } as CSSProperties} transform={`translate(${r.p[0]} ${r.p[1] - 4})`} d="M0 -17 L3.6 -3.6 L17 0 L3.6 3.6 L0 17 L-3.6 3.6 L-17 0 L-3.6 -3.6 Z" />)}
            </g>
          </svg>

          <div className="sy-hero-names" aria-hidden>
            {NAMES.map((n, i) => { const p = by(W.places, n.id); return <span key={n.id} className={`sy-name${n.wide ? " is-wide" : ""}`} style={{ ...at(W, [p.at[0] + (n.dx ?? 0), p.at[1] + (n.dy ?? 0)]), "--i": i } as CSSProperties}>{n.text}</span>; })}
          </div>

          <div className="sy-hero-tags" aria-hidden>
            <span className="sy-tag sy-l sy-l1 is-id" style={at(W, [subject.at[0], subject.at[1] - 16])}>{DOG.id}</span>
            {EVENTS.map((e, i) => { const p = by(W.people, e.who); return <span key={e.who} className={`sy-tag sy-l sy-l1${e.wide ? " is-wide" : ""}`} style={{ ...at(W, [p.at[0], p.at[1] - 20]), "--i": i + 3 } as CSSProperties}>{e.text}</span>; })}
            {AREAS.filter((a) => a.n > 0).map((a) => <span key={a.key} className={`sy-count sy-l sy-l2${a.n < 2 ? " is-one" : ""}`} style={at(W, a.c)}>{a.n}</span>)}
            <span className="sy-tag sy-l sy-l3 is-flame" style={at(W, [plot.base[0] + 6, plot.base[1] - 44])}>Vaccination round due</span>
            <span className="sy-tag sy-l sy-l3 is-wide" style={{ ...at(W, [(centre.at[0] + office.base[0]) / 2 + 30, (centre.at[1] + office.base[1]) / 2 - 96]), "--i": 1 } as CSSProperties}>Claims, with evidence</span>
            {READS.map((r, i) => <span key={r.key} className={`sy-tag sy-l sy-l4 is-kaju${r.wide ? " is-wide" : ""}`} style={{ ...at(W, [r.p[0], r.p[1] - 30]), "--i": i } as CSSProperties}>{r.text}</span>)}
            <span className="sy-tag sy-l sy-l3 is-wide" style={{ ...at(W, [(patient.base[0] + subject.base[0]) / 2 + 10, (patient.base[1] + subject.base[1]) / 2 - 78]), "--i": 2 } as CSSProperties}>Follow-up request</span>
          </div>
        </div>
        </div>

        {/* what the current reading opens: one record, the legend, one decision */}
        <div className="sy-ask">
          <Sparkle size={18} aria-hidden className="sy-ask-mark" />
          <p aria-live="off">{ASKS.map((a, i) => <span key={a} className={`sy-l sy-l${i}`} aria-hidden={lens !== i}>{a}</span>)}</p>
          <button type="button" onClick={next} aria-label="Next question"><ArrowUp size={16} aria-hidden /></button>
        </div>

        <div className="sy-hero-slot">
          <article className="sy-card sy-l sy-l0 is-world" aria-hidden={lens !== 0}>
            <header><b>One ward, today</b><span className="sy-st is-demo">Demo data</span></header>
            <ul className="sy-world">
              <li><b>{DOGS.length}</b><span>animals</span></li>
              <li><b>4</b><span>institutions</span></li>
              <li><b>5</b><span>sources</span></li>
              <li className="is-none"><b>0</b><span>connected</span></li>
            </ul>
          </article>
          <article className="sy-card sy-l sy-l1" aria-hidden={lens !== 1}>
            <header><b className="sy-code">{DOG.id}</b><span className="sy-st is-demo">Demo data</span></header>
            <h2>{DOG.what}</h2>
            <p className="sy-card-sub">{DOG.place}</p>
            <dl>
              <div><dt>Sterilised</dt><dd>{DOG.sterilised}<em className="sy-v is-ok">Vet sign-off</em></dd></div>
              <div><dt>Rabies vaccine</dt><dd>{DOG.vaccinated}</dd></div>
              <div><dt>Release photo</dt><dd><em className="sy-v is-none">Not recorded</em></dd></div>
            </dl>
          </article>

          <article className="sy-card sy-l sy-l2" aria-hidden={lens !== 2}>
            <header><b>Animals on record, by area</b><span className="sy-st is-demo">Demo data</span></header>
            <ul className="sy-legend">
              <li><i className="is-n1" />1</li><li><i className="is-n2" />2</li><li><i className="is-n3" />3 or more</li><li><i className="is-hatch" />Not surveyed</li>
            </ul>
            <p className="sy-card-note">Counted from this painting: <b>{DOGS.length} dogs</b>, {NOTCHED} with a notched ear. {HATCHED} areas have no survey, so they carry no number.</p>
          </article>

          <article className="sy-card sy-l sy-l3" aria-hidden={lens !== 3}>
            <header><b>{PACKAGE.to}</b><span className="sy-st is-demo">Demo data</span></header>
            <h2>{PACKAGE.period}: {CLAIMS.length} claims</h2>
            <p className="sy-card-sub">{PASSING} pass every check. {FLAGGED} returned with a reason.</p>
            <ul className="sy-reasons">{FLAG_CLAIMS.map((c) => <li key={c.ref}><span>{SHORT[c.fails ?? -1] ?? c.issue}</span><b className="sy-code">{c.ref}</b></li>)}</ul>
          </article>

          <article className="sy-card sy-l sy-l4 is-kaju" aria-hidden={lens !== 4}>
            <header><b>Asked of Kaju</b><span className="sy-st is-demo">Demo data</span></header>
            <h2>Which September claims are missing evidence?</h2>
            <p className="sy-card-sub">1 of {CLAIMS.length}. {FLAG_CLAIMS[0]?.ref} has no release photo; its other four pieces of evidence are on record.</p>
            <ul className="sy-reasons"><li><span>Note to the operator, drafted</span><b className="sy-code">Not sent</b></li><li><span>Decision</span><b className="sy-code">A coordinator</b></li></ul>
          </article>
        </div>
      </div>

      <div className="sy-wrap sy-hero-top">
        <div className="sy-hero-copy">
          <p className="fx-eyebrow">Data and intelligence infrastructure</p>
          <h1 id="sy-hero-h" className="sy-h1 fx-h1">Making complex systems work together.</h1>
          <p className="fx-lede">Junewell connects data, operations and artificial intelligence to help institutions understand the world and act on it.</p>
          <div className="sy-acts">
            <Link href="/demo" className="sy-btn is-ink">Request a demo<ArrowRight size={16} aria-hidden /></Link>
            {LIVE_DEMO_PUBLIC
              ? <a href={LIVE_DEMO_URL} className="sy-btn is-line">Open the live demo<ArrowUpRight size={16} aria-hidden /></a>
              : <Link href="/platform" className="sy-btn is-line">See the four platforms</Link>}
          </div>
        </div>
      </div>

      <div className="sy-wrap">
        <div className="sy-lens" role="group" aria-label="The world, and the four platforms that read it" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
          {LENSES.map((l, i) => (
            <button key={l.title} type="button" className="sy-lens-b" aria-pressed={lens === i} onClick={() => choose(i)}>
              <i aria-hidden><i onAnimationEnd={lens === i ? next : undefined} /></i>
              <span className="sy-lens-t"><b>{i + 1}</b><span>{i ? l.title : <><span className="sy-lens-the">The </span><span className="sy-lens-word">world</span></>}</span>{l.by ? <em>{l.by}</em> : null}</span>
              <span className="sy-lens-d">{l.line}</span>
            </button>
          ))}
          <button type="button" className="sy-lens-play" onClick={() => setAuto((a) => !a)} aria-label={auto ? "Pause the platforms" : "Play the platforms"}>{auto ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}</button>
        </div>
      </div>
    </section>
  );
}

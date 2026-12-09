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
import { Glyph } from "./PlatformBits";
import { ArrowRight, ArrowUp, ArrowUpRight, Sparkle } from "lucide-react";
import { LIVE_DEMO_PUBLIC, LIVE_DEMO_URL } from "@/lib/demo-site";
import wardJson from "./art/ward.json";
import { arc, at, lattice, projector, ring, type Area, type Man } from "./geo";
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


/* what someone asks, and the platform that answers: the hero's one line of dialogue per reading */
const ASKS = [
  "What do we know about this ward today?",
  "Show me everything on record for the dog at the banyan.",
  "Where are the animals on record, and where has nobody looked?",
  "Which September claims can the ward office accept?",
  "Where are the gaps, and what should we do next?",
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
const GAPS = AREAS.filter((a) => unsurveyed(a) && !a.n);
const GAP: number[] = GAPS.length ? [GAPS.reduce((t, a) => t + a.c[0], 0) / GAPS.length, GAPS.reduce((t, a) => t + a.c[1], 0) / GAPS.length] : office.base;
const READS: { key: string; p: number[]; text: string; wide?: boolean }[] = [
  { key: "records", p: [centre.at[0] + 60, centre.at[1] + 40], text: "Read: vaccination records", wide: true },
  { key: "gap", p: GAP, text: "Found: no survey here" },
  { key: "due", p: [plot.base[0], plot.base[1] + 26], text: "Found: round due" },
  { key: "person", p: office.base, text: "Plan drafted. Waiting for a person.", wide: true },
];
/* Drishti's areas as hexagons: the lattice is already hexagonal, so each cell is its centre's six neighbours' midpoints */
const PROJ = projector(W);
const HEX_R = (12 * 2) / Math.sqrt(3) * 0.96;
const hex = (a: Area) => Array.from({ length: 6 }, (_, k) => { const t = Math.PI / 6 + (k * Math.PI) / 3; return PROJ(a.map[0] + HEX_R * Math.cos(t), a.map[1] + HEX_R * Math.sin(t)).join(","); }).join(" ");
/* the ward's boundary, for Chakra: the ground the programme answers for */
const WARD = [[-58, -64], [96, -64], [112, 10], [84, 68], [-40, 68], [-60, 20]].map(([x, y]) => PROJ(x, y).join(",")).join(" ");
const FLAG_CLAIMS = CLAIMS.filter((c) => c.issue);
const SHORT: Record<number, string> = { 0: "Release photo missing", 5: "Amount is not 1 × rate", 7: "Claimed twice" };

/** The painted ward with its overlays, read through one lens: 0 the world, 1 Sangam, 2 Drishti, 3 Chakra, 4 Kaju. */
function WardArt({ lens, onNext }: { lens: number; onNext: () => void }) {
  return (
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
                <polygon key={a.key} className={`sy-area is-n${Math.min(a.n, 3)}${!a.n && unsurveyed(a) ? " is-hatch" : ""}`} points={hex(a)} style={{ "--i": Math.min(i, 40), ...(!a.n && unsurveyed(a) ? { fill: "url(#sy-hatch-a)" } : null) } as CSSProperties} />
              ))}
            </g>

            {/* 4 · the decision: what moves between places because of the record */}
            <g className="sy-l sy-l3">
              <polygon className="sy-ward" points={WARD} />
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
              <ellipse className="sy-ring-k" cx={plot.base[0]} cy={plot.base[1] + 26} rx={PLOT_RING.rx} ry={PLOT_RING.ry} />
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
          <button type="button" onClick={onNext} aria-label="Next question"><ArrowUp size={16} aria-hidden /></button>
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
            <header><b>Kaju</b><span className="sy-st is-demo">Demo data</span></header>
            <h2>{HATCHED} areas have no survey. One round is due.</h2>
            <ul className="sy-reasons"><li><span>Plan drafted</span><b className="sy-code">Not sent</b></li><li><span>Decision</span><b className="sy-code">A coordinator</b></li></ul>
          </article>
        </div>
      </div>
  );
}

/* the painting arrives as a pencil drawing and the colour runs in, once, when it is first seen */
function useArrival(root: React.RefObject<HTMLElement | null>, onSeen = false) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const img = el.querySelector<HTMLImageElement>("img[data-sy-hero]");
    let t = 0, done = false;
    const go = () => { if (done) return; done = true; el.classList.add("is-in"); t = window.setTimeout(() => el.classList.add("is-painted"), still ? 0 : 3300); };
    const ready = () => { if (!img || (img.complete && img.naturalWidth > 0)) go(); else { img.addEventListener("load", go, { once: true }); img.addEventListener("error", go, { once: true }); } };
    let io: IntersectionObserver | null = null;
    if (onSeen) { io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ready(); io?.disconnect(); } }, { threshold: 0.2 }); io.observe(el); } else ready();
    return () => { window.clearTimeout(t); io?.disconnect(); img?.removeEventListener("load", go); img?.removeEventListener("error", go); };
  }, [root, onSeen]);
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  useArrival(root);
  const toCity = () => document.getElementById("city")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return (
    <section ref={root} className="sy-hero" data-lens={0} data-sy-sheet="1" data-sy-name="Junewell" aria-labelledby="sy-hero-h">
      <WardArt lens={0} onNext={toCity} />

      <div className="sy-wrap sy-hero-top">
        <div className="sy-hero-copy">
          <p className="fx-eyebrow">Data and intelligence infrastructure</p>
          <h1 id="sy-hero-h" className="sy-h1 fx-h1">The intelligence infrastructure for a healthier world.</h1>
          <p className="fx-lede">Connecting real-world data, scientific intelligence and institutional operations to transform how organisations understand and act.</p>
          <div className="sy-acts">
            <Link href="/platform" className="sy-btn is-ink">Explore the platform<ArrowRight size={16} aria-hidden /></Link>
            {LIVE_DEMO_PUBLIC
              ? <a href={LIVE_DEMO_URL} className="sy-btn is-line">Open the live demo<ArrowUpRight size={16} aria-hidden /></a>
              : <Link href="/demo" className="sy-btn is-line">Request a demo</Link>}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════════════
   The same city, four times. The painting stays put while the page
   scrolls past four short statements; each one turns on its platform's
   layer and moves the camera to where that layer is busiest.
   ════════════════════════════════════════════════════════════════════ */
const STORY: { id: "sangam" | "drishti" | "chakra" | "kaju"; verb: string; body: string; href: string }[] = [
  { id: "sangam", verb: "Connect the world.", body: "Every animal, clinic and field visit, in one record.", href: "/platforms/sangam" },
  { id: "drishti", verb: "Understand the world.", body: "Coverage, patterns and change. Gaps stay visible.", href: "/platforms/drishti" },
  { id: "chakra", verb: "Act on the world.", body: "Wards, teams and programmes. Work verified before it counts.", href: "/platforms/chakra" },
  { id: "kaju", verb: "Intelligence across everything.", body: "Ask. Kaju finds the gap, cites the evidence, drafts the plan.", href: "/platforms/kaju" },
];

export function CityStory() {
  const root = useRef<HTMLElement>(null);
  const [lens, setLens] = useState(1);
  useArrival(root, true);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const steps = Array.from(el.querySelectorAll<HTMLElement>("[data-step]"));
    const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) setLens(Number((e.target as HTMLElement).dataset.step)); }, { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);
  const next = () => root.current?.querySelector<HTMLElement>(`[data-step="${lens === 4 ? 1 : lens + 1}"]`)?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return (
    <section ref={root} id="city" className="sy-hero sy-city" data-lens={lens} data-pf={STORY[lens - 1].id} data-sy-sheet="2" data-sy-name="One city, four layers" aria-labelledby="sy-city-h">
      <h2 id="sy-city-h" className="sy-vh">One city, four layers</h2>
      <div className="sy-wrap sy-city-grid">
        <ol className="sy-city-steps">
          {STORY.map((s, i) => (
            <li key={s.id} data-step={i + 1} data-pf={s.id} className={lens === i + 1 ? "is-on" : undefined}>
              <p className="fx-eyebrow"><Glyph id={s.id} size={18} />{s.id.charAt(0).toUpperCase() + s.id.slice(1)}</p>
              <h3 className="fx-h2">{s.verb}</h3>
              <p className="fx-p">{s.body}</p>
              <Link href={s.href} className="sy-link">Explore<ArrowRight size={15} aria-hidden /></Link>
            </li>
          ))}
        </ol>
        <div className="sy-city-stage">
          <WardArt lens={lens} onNext={next} />
          <ol className="sy-city-dots" aria-hidden>{STORY.map((s, i) => <li key={s.id} className={lens === i + 1 ? "is-on" : undefined} />)}</ol>
        </div>
      </div>
    </section>
  );
}

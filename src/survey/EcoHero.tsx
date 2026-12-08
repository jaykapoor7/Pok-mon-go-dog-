"use client";

/* ════════════════════════════════════════════════════════════════════
   Sheet 01: Junewell. The company, and its product in miniature.

   The picture is the application frame itself: a rail of four platforms
   and the workspace of the one that is chosen. Read left to right it is
   the whole argument: information arrives (Sangam), is seen (Drishti),
   is acted on (Chakra), with Kaju working inside each. The four turn on
   their own, slowly, until someone chooses one; there is a pause button,
   and with reduced motion nothing turns by itself.

   Every record in it is illustrative (story.ts) and labelled so. The
   small map is drawn from the same whole-number hash as the Drishti
   sheet, so the server and the browser draw the same one.
   ════════════════════════════════════════════════════════════════════ */

import { Painting } from "./Painting";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, FileSpreadsheet, Hospital, Pause, Play, Smartphone, TriangleAlert } from "lucide-react";
import { Glyph } from "./PlatformBits";
import { PLATFORMS } from "./platforms";
import { CLAIMS, DOG, FLAGGED, PACKAGE, PASSING, rupees } from "./story";
import "./eco.css";

const hash = (i: number, j: number) => { let h = Math.imul(i + 11, 374761393) ^ Math.imul(j + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const CELLS = Array.from({ length: 9 * 14 }, (_, k) => { const j = Math.floor(k / 14), i = k % 14, v = (hash(Math.floor(i / 2), Math.floor(j / 2)) * 0.7 + hash(i, j) * 0.3); return { k, x: 16 + i * 31 + (j & 1 ? 15.5 : 0), y: 12 + j * 17, lv: v > 0.86 ? -1 : Math.min(3, Math.floor(v * 4.6)) }; });
const HOT = CELLS.filter((c) => c.lv === 0).slice(0, 4);

const SOURCES = [
  { icon: Smartphone, name: "Field app", sub: "Visit, photograph, place", n: "1 animal" },
  { icon: FileSpreadsheet, name: "Surgery register", sub: "Spreadsheet, operator", n: "1 procedure" },
  { icon: Hospital, name: "Hospital bite register", sub: "Weekly extract", n: "1 report" },
];
const STEP = ["Information arrives, and is joined to what is already known.", "The record is read by place and over time.", "Work is checked against the record before it is paid for.", "AI prepares the work. A person confirms it."];

export function EcoHero() {
  const root = useRef<HTMLElement>(null);
  const [pf, setPf] = useState(0);
  const [auto, setAuto] = useState(false);
  const [held, setHeld] = useState(false);
  useEffect(() => { if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setAuto(true); }, []);
  const next = () => setPf((p) => (p + 1) % 4);
  const choose = (i: number) => { setAuto(false); setPf(i); };
  const P = PLATFORMS[pf];

  return (
    <section ref={root} className="sy-eco" data-sy-sheet="1" data-sy-name="Junewell" data-auto={auto ? 1 : 0} data-held={held ? 1 : 0} aria-labelledby="sy-eco-h">
      <div className="sy-wrap sy-eco-top">
        <h1 id="sy-eco-h" className="sy-h1">Making complex systems work together.</h1>
        <div className="sy-eco-copy">
          <p className="sy-lede">Junewell connects data, operations and artificial intelligence, so institutions can understand the world they answer for and act on it.</p>
          <div className="sy-acts">
            <Link href="/demo" className="sy-btn is-ink">Request a demo<ArrowRight size={16} aria-hidden /></Link>
            <Link href="/platform" className="sy-btn is-line">See the four platforms</Link>
          </div>
        </div>
      </div>

      {/* The world as it is, painted, and the system that reads it, laid over the same ground. */}
      <div className="sy-eco-stage">
        <div className="sy-eco-art" aria-hidden>
          <Painting name="ward" sizes="(max-width: 900px) 150vw, 72vw" eager scale={false} className="sy-eco-sketch" />
          <Painting name="ward" sizes="(max-width: 900px) 150vw, 72vw" eager hero className="sy-eco-colour" />
        </div>
        <div className="sy-wrap sy-eco-over">
        <div className="sy-eco-app" data-pf={P.id} role="group" aria-label="The Junewell application, demonstrated with illustrative records" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
          <div className="sy-eco-rail">
            {PLATFORMS.map((p, i) => (
              <button key={p.id} type="button" data-pf={p.id} aria-pressed={pf === i} onClick={() => choose(i)} aria-label={`${p.name}: ${p.role}`}>
                <Glyph id={p.id} size={24} /><span>{p.name}</span>
                <i aria-hidden><i onAnimationEnd={pf === i ? next : undefined} /></i>
              </button>
            ))}
            <button type="button" className="sy-eco-play" onClick={() => setAuto((a) => !a)} aria-label={auto ? "Pause the demonstration" : "Play the demonstration"}>{auto ? <Pause size={13} aria-hidden /> : <Play size={13} aria-hidden />}</button>
          </div>

          <div className="sy-eco-pane" aria-live="off">
            <header><b>{P.name}</b><span>{P.role}</span><em className="sy-st is-demo">Illustrative</em></header>

            <div className="sy-eco-view" hidden={pf !== 0}>
              <ul className="sy-eco-src">
                {SOURCES.map((s) => <li key={s.name}><s.icon size={15} aria-hidden /><span><b>{s.name}</b><small>{s.sub}</small></span><em>{s.n}</em></li>)}
              </ul>
              <svg className="sy-eco-join" viewBox="0 0 60 150" preserveAspectRatio="none" aria-hidden><path d="M0 22C36 22 26 75 60 75" /><path d="M0 75H60" /><path d="M0 128C36 128 26 75 60 75" /></svg>
              <div className="sy-eco-rec">
                <p className="sy-eco-k">Animal<b className="sy-code">{DOG.id}</b></p>
                <b>{DOG.what}</b>
                <dl>
                  <div><dt>Sterilised</dt><dd>{DOG.sterilised}<small>Surgery register</small></dd></div>
                  <div><dt>Bite report</dt><dd>28 Aug 2026<small>Hospital, to confirm</small></dd></div>
                  <div><dt>Release photo</dt><dd className="is-none">Not recorded</dd></div>
                </dl>
                <p className="sy-eco-links">Linked: 2 procedures, 1 claim, 4 institutions</p>
              </div>
            </div>

            <div className="sy-eco-view is-map" hidden={pf !== 1}>
              <svg viewBox="0 0 466 166" aria-hidden>
                <defs><pattern id="sy-hatch-e" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="4" stroke="#141a35" strokeWidth="0.8" opacity="0.5" /></pattern></defs>
                {CELLS.map((c) => <ellipse key={c.k} className={c.lv < 0 ? "is-none" : `is-v${c.lv}`} cx={c.x} cy={c.y} rx="13.4" ry="7.6" style={c.lv < 0 ? { fill: "url(#sy-hatch-e)" } : undefined} />)}
                {HOT.map((c) => <ellipse key={c.k} className="is-hot" cx={c.x} cy={c.y} rx="15.4" ry="9.4" />)}
              </svg>
              <aside>
                <b>Vaccination coverage</b>
                <ul><li><i className="is-v0" />Lowest quarter</li><li><i className="is-v3" />Highest quarter</li><li><i className="is-hot" />Lowest {HOT.length} areas</li><li><i className="is-none" />Not surveyed</li></ul>
                <small>Layers: areas, facilities, field visits</small>
              </aside>
            </div>

            <div className="sy-eco-view is-rev" hidden={pf !== 2}>
              <p className="sy-eco-k">{PACKAGE.ref}<span>{PACKAGE.period}, {CLAIMS.length} claims</span></p>
              <ul>
                {CLAIMS.slice(2, 7).map((c) => <li key={c.ref} className={c.issue ? "is-flag" : undefined}>{c.issue ? <TriangleAlert size={13} aria-hidden /> : <Check size={13} aria-hidden />}<b className="sy-code">{c.ref}</b><span>{c.issue ?? "Evidence, sign-off and rate all pass"}</span><em>{rupees(c.amount)}</em></li>)}
              </ul>
              <p className="sy-eco-foot"><span><b>{PASSING}</b> pass every check. <b>{FLAGGED}</b> returned with a reason.</span><i>Accept the {PASSING} that pass</i></p>
            </div>

            <div className="sy-eco-view is-kaju" hidden={pf !== 3}>
              <p className="sy-eco-ask">Which claims in {PACKAGE.ref} cannot be paid yet, and why?</p>
              <ol><li>Read {CLAIMS.length} claims in {PACKAGE.ref}</li><li>Checked each against the contract</li><li>Found {FLAGGED} with a problem</li></ol>
              <p className="sy-eco-ans">{FLAGGED} claims are held. <b className="sy-code">ABC-0924</b> has no release photo. <b className="sy-code">ABC-0927</b> is above the contract rate. <b className="sy-code">ABC-0931</b> repeats an animal already claimed.</p>
              <p className="sy-eco-foot"><span>Prepared: a return note for each. Nothing is sent yet.</span><i>Review and confirm</i></p>
            </div>

            <p className="sy-eco-step"><b>{pf + 1}/4</b>{STEP[pf]}</p>
          </div>
        </div>
      </div>
    </div>
    </section>
  );
}

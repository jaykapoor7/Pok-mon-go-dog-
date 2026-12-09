"use client";

/* The four platforms, each as a small thing you can work: two source
   rows resolving into one record (connect), layers over a set of sites
   (see), a work order walking to verified (run), and a question answered
   with its records and left as a draft (ask). All on demonstration data,
   said once under the grid. */

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, Camera, Check, FileText, MapPin, PenLine } from "lucide-react";
import { Crop } from "../fx/parts";
import { Reveal } from "../fx/Reveal";
import { manifest, thing } from "../fx/Scene";
import { Glyph } from "../PlatformBits";
import type { PlatformId } from "../platforms";

function Demo({ pf, verb, name, line, href, children }: { pf: PlatformId; verb: string; name: string; line: string; href: string; children: ReactNode }) {
  return (
    <Reveal className="en-dm">
      <article data-pf={pf}>
        <header><Glyph id={pf} size={22} /><h3>{verb}</h3><Link href={href}>{name}<ArrowRight size={13} aria-hidden /></Link></header>
        <p>{line}</p>
        <div className="en-dm-stage">{children}</div>
      </article>
    </Reveal>
  );
}

/* ── connect ── */
function Connect() {
  const [joined, setJoined] = useState(true);
  return (
    <div className={`en-co${joined ? " is-joined" : ""}`}>
      <div className="en-co-rows">
        <p><small>assets.xlsx, row 214</small><span>Pump P-07</span><span>Site B</span><span>Installed 2019</span></p>
        <p><small>Maintenance system, asset 3381</small><span>PUMP 07</span><span>SITE-B</span><span>Last service 12 Aug</span></p>
      </div>
      <div className="en-co-rec">
        <b>Asset P-07</b>
        <dl><div><dt>Site</dt><dd>Site B<i>2 sources agree</i></dd></div><div><dt>Installed</dt><dd>2019<i>assets.xlsx</i></dd></div><div><dt>Last service</dt><dd>12 Aug<i>Maintenance system</i></dd></div></dl>
      </div>
      <button type="button" className="en-mini" aria-pressed={joined} onClick={() => setJoined(!joined)}>{joined ? "Show the two sources" : "Resolve into one record"}</button>
    </div>
  );
}

/* ── see ── */
const P = manifest("plate");
const SITES = ["office", "hospital", "abc", "market"].map((id) => thing(P, id));
const FOCUS: [number, number] = [0.5, 0.5], ZOOM = 1.42;
/* where a painted point lands inside a crop that centres `FOCUS` at `ZOOM` (as fractions of the crop's box, for a crop of the plate's own shape) */
const inCrop = (p: number[], ratio: number) => { const x = 0.5 + (p[0] / P.w - FOCUS[0]) * ZOOM, y = 0.5 + ((p[1] / P.h - FOCUS[1]) * ZOOM * (P.h / P.w)) * ratio; return { left: `${Math.round(x * 1000) / 10}%`, top: `${Math.round(y * 1000) / 10}%` }; };
const LAYERS = [
  { id: "sites", name: "Sites", n: [1, 1, 1, 1] },
  { id: "work", name: "Open work", n: [2, 5, 1, 3] },
  { id: "checks", name: "Inspections due", n: [0, 2, 3, 1] },
] as const;
function See() {
  const [layer, setLayer] = useState(1);
  const L = LAYERS[layer];
  return (
    <div className="en-se" data-layer={L.id}>
      <Crop art="plate" focus={FOCUS} zoom={ZOOM} ratio="16 / 9">
        {SITES.map((s, k) => <span key={s.id} className={`en-se-dot${L.n[k] ? "" : " is-zero"}`} style={{ ...inCrop(s.at, 16 / 9), "--n": L.n[k] } as CSSProperties}>{layer === 0 ? <MapPin size={12} aria-hidden /> : L.n[k]}</span>)}
      </Crop>
      <div className="en-se-bar" role="group" aria-label="Layer">
        {LAYERS.map((l, k) => <button key={l.id} type="button" className="en-mini" aria-pressed={k === layer} onClick={() => setLayer(k)}>{l.name}</button>)}
      </div>
    </div>
  );
}

/* ── run ── */
const STAGES = ["Issued", "In the field", "Evidence in", "Verified"];
function Run() {
  const [at, setAt] = useState(3);
  return (
    <div className="en-ru">
      <p className="en-ru-h"><b>Work order WO-1042</b><span>Inspect pump P-07, Site B</span></p>
      <ol style={{ "--at": at } as CSSProperties}>
        {STAGES.map((s, k) => <li key={s} className={k < at ? "is-done" : k === at ? "is-on" : undefined}><i aria-hidden>{k <= at ? <Check size={11} /> : null}</i>{s}</li>)}
      </ol>
      <ul className="en-ru-ev">
        <li className={at >= 2 ? "is-on" : undefined}><Camera size={13} aria-hidden />Photograph</li>
        <li className={at >= 2 ? "is-on" : undefined}><MapPin size={13} aria-hidden />Location</li>
        <li className={at >= 2 ? "is-on" : undefined}><PenLine size={13} aria-hidden />Sign-off</li>
      </ul>
      <button type="button" className="en-mini" onClick={() => setAt(at >= 3 ? 0 : at + 1)}>{at >= 3 ? "Issue it again" : at === 2 ? "Verify the work" : "Next step"}</button>
    </div>
  );
}

/* ── ask ── */
const ASK = "Which inspections at Site B are overdue?";
function Ask() {
  const [typed, setTyped] = useState(ASK.length);
  const [state, setState] = useState<"draft" | "approved">("draft");
  useEffect(() => {
    if (typed >= ASK.length) return;
    const id = window.setTimeout(() => setTyped((t) => Math.min(ASK.length, t + 2)), 26);
    return () => window.clearTimeout(id);
  }, [typed]);
  const again = () => { setState("draft"); if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setTyped(0); };
  const done = typed >= ASK.length;
  return (
    <div className={`en-as${done ? " is-done" : ""}`}>
      <p className="en-as-q"><span className="sy-vh">{ASK}</span><span aria-hidden>{ASK.slice(0, typed)}</span></p>
      <div className="en-as-a">
        <p><b>2 of 9 inspections</b> at Site B are overdue. Both are on pump P-07.</p>
        <ul><li><FileText size={12} aria-hidden />WO-1042, due 3 Sep</li><li><FileText size={12} aria-hidden />WO-1038, due 28 Aug</li></ul>
        <p className="en-as-d">{state === "draft" ? "Draft work order prepared. Nothing is issued until you approve." : "Approved by you. Issued to the field team."}</p>
      </div>
      <div className="en-as-acts">
        {state === "draft" ? <button type="button" className="en-mini is-ink" disabled={!done} onClick={() => setState("approved")}>Approve the draft</button> : null}
        <button type="button" className="en-mini" onClick={again}>Ask again</button>
      </div>
    </div>
  );
}

export function EnDemos() {
  return (
    <div className="en-dms">
      <Demo pf="sangam" verb="Connect" name="Sangam" href="/platforms/sangam" line="The same asset in two systems becomes one record, and every value keeps its source."><Connect /></Demo>
      <Demo pf="drishti" verb="See" name="Drishti" href="/platforms/drishti" line="Every site on one map. Switch the layer to see where work is piling up."><See /></Demo>
      <Demo pf="chakra" verb="Run" name="Chakra" href="/platforms/chakra" line="Issue the work, collect the evidence in the field, verify before it is accepted."><Run /></Demo>
      <Demo pf="kaju" verb="Ask" name="Kaju" href="/platforms/kaju" line="Ask in plain words. The answer names its records, and any change waits for you."><Ask /></Demo>
    </div>
  );
}

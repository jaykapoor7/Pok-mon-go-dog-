"use client";

/* ════════════════════════════════════════════════════════════════════
   Different applications, same infrastructure.

   Six applications in a list; the one that is open fills the stage: a
   painted place, a small figure of the data that application works on,
   and the same four platforms underneath, each saying what it does
   there. Only animal health is deployed. Every other application says
   plainly how far along it is.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import type { ArtName } from "./art";
import { Crop, FxSec } from "./fx/parts";
import { Glyph } from "./PlatformBits";
import type { PlatformId } from "./platforms";
import "./appswitch.css";

type App = {
  id: string; name: string; stage: string; now: boolean; href: string;
  art: ArtName; focus: [number, number]; zoom: number;
  fig: ReactNode; does: Record<PlatformId, string>;
};

const PF: PlatformId[] = ["sangam", "drishti", "chakra", "kaju"];
const PF_NAME: Record<PlatformId, string> = { sangam: "Sangam", drishti: "Drishti", chakra: "Chakra", kaju: "Kaju" };

/* ── the small figures, one per application, all demonstration data ── */
function Bars() {
  const w = [["W12", 76], ["W14", 53], ["W17", 82], ["W21", 33]] as const;
  return (
    <figure className="ap-fig">
      <figcaption>Vaccination coverage by ward</figcaption>
      <svg viewBox="0 0 220 92" aria-hidden>
        <line x1="0" x2="220" y1="21" y2="21" className="ap-target" />
        <text x="218" y="16" textAnchor="end" className="ap-t is-flag">Target 70%</text>
        {w.map(([k, v], i) => <g key={k}><rect x={i * 55 + 6} y={86 - v} width="40" height={v} rx="2" className={v >= 70 ? "ap-ok" : "ap-low"} /><text x={i * 55 + 26} y={86 - v + 13} textAnchor="middle" className="ap-t is-in">{v}%</text></g>)}
      </svg>
    </figure>
  );
}
function Claims() {
  const r = [["ABC-0921", true], ["ABC-0922", true], ["ABC-0924", false], ["ABC-0925", true]] as const;
  return (
    <figure className="ap-fig">
      <figcaption>Claims checked against evidence</figcaption>
      <ul className="ap-claims">{r.map(([k, ok]) => <li key={k}><code>{k}</code><span className={ok ? "is-ok" : "is-gap"}>{ok ? "8 of 8 checks" : "Release photo missing"}</span></li>)}</ul>
    </figure>
  );
}
function Course() {
  const d = [["Day 0", true], ["Day 3", true], ["Day 7", true], ["Day 28", false]] as const;
  return (
    <figure className="ap-fig">
      <figcaption>One bite, one vaccine course</figcaption>
      <svg viewBox="0 0 220 60" aria-hidden>
        <line x1="14" x2="206" y1="26" y2="26" className="ap-axis" />
        {d.map(([k, done], i) => <g key={k}><circle cx={14 + i * 64} cy="26" r="7" className={done ? "ap-dot" : "ap-due"} /><text x={14 + i * 64} y="52" textAnchor="middle" className="ap-t">{k}</text></g>)}
        <text x="206" y="12" textAnchor="end" className="ap-t is-flag">due in 4 days</text>
      </svg>
    </figure>
  );
}
function Signal() {
  const y = [30, 32, 29, 31, 33, 30, 34, 31, 38, 47, 58];
  const pts = y.map((v, i) => `${8 + i * 20},${82 - v}`).join(" ");
  return (
    <figure className="ap-fig">
      <figcaption>Weekly cases, Block C, against expected</figcaption>
      <svg viewBox="0 0 220 92" aria-hidden>
        <path d={`M8 ${82 - 38} L208 ${82 - 40} L208 ${82 - 24} L8 ${82 - 22} Z`} className="ap-band" />
        <polyline points={pts} className="ap-line" />
        <circle cx={208} cy={82 - 58} r="4" className="ap-flag" />
      </svg>
    </figure>
  );
}
function Swimmers() {
  const rows = [[0, 60, [12, 52]], [10, 88, [24, 70]], [4, 40, [18]], [22, 96, [34, 80]], [8, 70, [20, 58]]] as const;
  return (
    <figure className="ap-fig">
      <figcaption>Doses and follow-up, per subject</figcaption>
      <svg viewBox="0 0 220 92" aria-hidden>
        {rows.map(([a, b, ev], i) => <g key={i}><line x1={10 + a * 2} x2={10 + b * 2} y1={12 + i * 17} y2={12 + i * 17} className="ap-swim" />{ev.map((e) => <circle key={e} cx={10 + e * 2} cy={12 + i * 17} r="3.6" className="ap-dot" />)}</g>)}
      </svg>
    </figure>
  );
}
function Funnel() {
  const s = [["Records", 4812], ["Vaccinated in window", 2390], ["Follow-up recorded", 1164], ["Cohort", 812]] as const;
  return (
    <figure className="ap-fig">
      <figcaption>Building a cohort</figcaption>
      <ol className="ap-funnel">{s.map(([k, n]) => <li key={k} style={{ ["--w" as string]: `${(n / 4812) * 100}%` }}><span>{k}</span><b>{n.toLocaleString("en-IN")}</b></li>)}</ol>
    </figure>
  );
}

const APPS: App[] = [
  { id: "animal", name: "Animal health", stage: "Live with partners", now: true, href: "/abc-operations", art: "centre", focus: [0.46, 0.46], zoom: 1.7, fig: <Bars />,
    does: { sangam: "Every animal, clinic visit and field capture on one record.", drishti: "Vaccination and sterilisation coverage, ward by ward.", chakra: "Programmes, teams and evidence checks in the field.", kaju: "Finds the gaps and drafts the next round." } },
  { id: "gov", name: "Government", stage: "In staging. Ready for a first pilot.", now: false, href: "/for-governments", art: "office", focus: [0.5, 0.5], zoom: 1.6, fig: <Claims />,
    does: { sangam: "Contracts, claims and evidence from every operator.", drishti: "What each funded programme achieved, by area.", chakra: "Every claimed unit checked before it is accepted.", kaju: "Prepares review packages for an officer to decide." } },
  { id: "health", name: "Public health", stage: "In staging", now: false, href: "/for-hospitals", art: "hospital", focus: [0.52, 0.5], zoom: 1.6, fig: <Course />,
    does: { sangam: "Each bite linked to the animal and the vaccine course.", drishti: "Where cases cluster and who missed a dose.", chakra: "Follow-ups assigned, tracked and closed.", kaju: "Flags overdue courses for a person to act on." } },
  { id: "research", name: "Scientific research", stage: "In development", now: false, href: "/research", art: "tank", focus: [0.5, 0.5], zoom: 1.5, fig: <Funnel />,
    does: { sangam: "Governed datasets that keep their provenance.", drishti: "Cohorts, maps and models on the same records.", chakra: "Field studies run across sites, with evidence.", kaju: "Analysis cited to the records it used." } },
  { id: "livestock", name: "Livestock health", stage: "Emerging application", now: false, href: "/applications/livestock", art: "plot", focus: [0.5, 0.5], zoom: 1.4, fig: <Signal />,
    does: { sangam: "Herd registers and laboratory results as one record.", drishti: "Signals by block, against what is expected.", chakra: "Visits, vaccination rounds and samples tracked.", kaju: "Summarises a block's week for the veterinary officer." } },
  { id: "pharma", name: "Vaccine and pharmaceutical intelligence", stage: "Research opportunity", now: false, href: "/applications/life-sciences", art: "hospital", focus: [0.36, 0.56], zoom: 2.1, fig: <Swimmers />,
    does: { sangam: "Doses, batches and outcomes linked where they happen.", drishti: "Coverage and outcomes over time, with uncertainty.", chakra: "Field studies run and verified.", kaju: "Evidence summaries under agreed access." } },
];

export function AppSwitch() {
  const [on, setOn] = useState(0);
  const a = APPS[on];
  return (
    <FxSec name="Applications" eyebrow="Applications" title="Different applications. The same infrastructure."
      lede="Each runs on the same four platforms. Animal health is deployed today. The rest are where it goes next, and each says how far along it is.">
      <div className="sy-wrap ap">
        <ul className="ap-list" aria-label="Applications">
          {APPS.map((x, i) => (
            <li key={x.id}>
              <button type="button" aria-pressed={on === i} onClick={() => setOn(i)}>
                <b>{x.name}</b>
                <small className={x.now ? "is-now" : undefined}><i aria-hidden />{x.stage}</small>
              </button>
            </li>
          ))}
        </ul>

        <div className="ap-stage" aria-live="polite">
          <div className="ap-pic">
            {APPS.map((x, i) => (
              <div key={x.id} className={`ap-crop${on === i ? " is-on" : ""}`} aria-hidden={on !== i}>
                <Crop art={x.art} focus={x.focus} zoom={x.zoom} ratio="16 / 10" />
              </div>
            ))}
            <div className="ap-card" key={a.id}>{a.fig}<p className="ap-demo">Demo data</p></div>
          </div>
          <ol className="ap-pf" aria-label={`The four platforms in ${a.name}`}>
            {PF.map((p) => (
              <li key={p} data-pf={p}>
                <Link href={`/platforms/${p}`}><Glyph id={p} size={20} /><b>{PF_NAME[p]}</b></Link>
                <span key={a.id}>{a.does[p]}</span>
              </li>
            ))}
          </ol>
          <Link className="sy-link ap-go" href={a.href}>{a.now ? "See it at work" : "Read more"}: {a.name}<ArrowRight size={15} aria-hidden /></Link>
        </div>
      </div>
    </FxSec>
  );
}

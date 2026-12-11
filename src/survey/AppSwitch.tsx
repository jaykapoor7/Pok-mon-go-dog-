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
import type { PlatformId } from "./platforms";
import "./appswitch.css";

type App = {
  id: string; name: string; stage: string; now: boolean; href: string;
  art: ArtName; focus: [number, number]; zoom: number;
  fig: ReactNode; line: string;
};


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
  { id: "animal", name: "Animal health", stage: "Deployed", now: true, href: "/abc-operations", art: "centre", focus: [0.46, 0.46], zoom: 1.15, fig: <Bars />,
    line: "Animal records, clinic visits and field captures are held as one record per animal. Coverage is analysed by ward and the next vaccination round is planned from it." },
  { id: "gov", name: "Government", stage: "In development", now: false, href: "/for-governments", art: "office", focus: [0.5, 0.5], zoom: 1.15, fig: <Claims />,
    line: "Operators submit claims with evidence against a contract. Each claimed unit is checked against its records before an officer accepts or returns it." },
  { id: "health", name: "Public health", stage: "In development", now: false, href: "/for-hospitals", art: "hospital", focus: [0.52, 0.5], zoom: 1.15, fig: <Course />,
    line: "A bite report is linked to the animal and to the patient's vaccine course, so missed doses and clusters of cases can be followed up by area." },
  { id: "research", name: "Scientific research", stage: "In development", now: false, href: "/research", art: "lab", focus: [0.5, 0.5], zoom: 1.1, fig: <Funnel />,
    line: "Datasets keep their provenance and access terms. Researchers build cohorts and run models on the same records the programmes produce." },
  { id: "livestock", name: "Livestock health", stage: "Research", now: false, href: "/applications/livestock", art: "farm", focus: [0.5, 0.5], zoom: 1.1, fig: <Signal />,
    line: "Herd registers, visits and laboratory results are joined by herd and block, and weekly case counts are compared with what is expected." },
  { id: "pharma", name: "Vaccine and pharmaceutical intelligence", stage: "Research", now: false, href: "/applications/life-sciences", art: "world", focus: [0.58, 0.36], zoom: 2.2, fig: <Swimmers />,
    line: "Doses, batches and outcomes are linked where they are given, which supports coverage and outcome analysis over time under agreed access." },
];

export function AppSwitch() {
  const [on, setOn] = useState(0);
  const a = APPS[on];
  return (
    <FxSec name="Industries" eyebrow="Industries" title="The same infrastructure in other industries"
      lede="Animal health is deployed. The others are in development or at the research stage, and each uses the same four platforms.">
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
          <p className="ap-line" key={a.id}>{a.line}</p>
          <Link className="sy-link ap-go" href={a.href}>{a.name}<ArrowRight size={15} aria-hidden /></Link>
        </div>
      </div>
    </FxSec>
  );
}

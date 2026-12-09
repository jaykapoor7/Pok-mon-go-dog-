"use client";

/* How a first engagement is scoped. Three choices (one operation, the
   sources that exist today, who should see it first) write a short
   scope note as they are made. It commits nobody to anything: it is the
   conversation a design partnership starts with. */

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Crop } from "../fx/parts";

const OPS = [
  { id: "inspect", name: "Inspections", noun: "inspections", view: "what is due, what was done and the evidence for each" },
  { id: "orders", name: "Work orders", noun: "work orders", view: "what is open, who holds it and what is blocking it" },
  { id: "vendors", name: "Vendor work", noun: "vendor work", view: "each vendor's work checked against its contract" },
  { id: "assets", name: "Asset register", noun: "the asset register", view: "every asset, where it is and what has happened to it" },
];
const SOURCES = ["Spreadsheets", "A field app", "Documents", "An existing database"];
const WHO = ["Operations lead", "Site managers", "Finance and audit"];
const list = (xs: string[]) => { const t = (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`).toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1); };

export function EnScope() {
  const [op, setOp] = useState(0);
  const [src, setSrc] = useState<string[]>(["Spreadsheets", "A field app"]);
  const [who, setWho] = useState(0);
  const o = OPS[op];
  const toggle = (s: string) => setSrc(src.includes(s) ? src.filter((x) => x !== s) : SOURCES.filter((x) => x === s || src.includes(x)));
  return (
    <div className="en-sc">
      <div className="en-sc-ask">
        <fieldset><legend><b>1</b>Start with one operation</legend>
          <div>{OPS.map((x, k) => <button key={x.id} type="button" aria-pressed={k === op} onClick={() => setOp(k)}>{x.name}</button>)}</div>
        </fieldset>
        <fieldset><legend><b>2</b>What holds it today</legend>
          <div>{SOURCES.map((s) => <button key={s} type="button" aria-pressed={src.includes(s)} onClick={() => toggle(s)}>{src.includes(s) ? <Check size={13} aria-hidden /> : null}{s}</button>)}</div>
        </fieldset>
        <fieldset><legend><b>3</b>Who sees it first</legend>
          <div>{WHO.map((w, k) => <button key={w} type="button" aria-pressed={k === who} onClick={() => setWho(k)}>{w}</button>)}</div>
        </fieldset>
      </div>
      <article className="en-sc-note" aria-live="polite">
        <Crop art="banyan" focus={[0.62, 0.42]} zoom={1.25} ratio="7 / 2" />
        <div>
          <p className="en-sc-k">Scope note, first engagement</p>
          <h3>{o.name}, across a few of your sites</h3>
          <ul>
            <li><b>Connect</b><span>{src.length ? `${list(src)}, read in and labelled by source.` : "Nothing yet. We start with capture in the field."}</span></li>
            <li><b>Run</b><span>One team records {o.noun} in the field, with the evidence each one needs.</span></li>
            <li><b>See</b><span>{WHO[who]} {who === 0 ? "sees" : "see"} {o.view}.</span></li>
            <li><b>Agree first</b><span>Scope, roles, what success means and price, before any work begins.</span></li>
          </ul>
          <Link className="sy-btn is-ink" href={`/demo?type=demo`} prefetch={false}>Talk through this scope<ArrowRight size={16} aria-hidden /></Link>
        </div>
      </article>
    </div>
  );
}

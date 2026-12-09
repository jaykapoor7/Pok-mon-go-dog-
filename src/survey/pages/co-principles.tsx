"use client";

/* How Junewell works, shown rather than listed. Four rules, each as a
   small thing to try: a number that opens to its records, a map that
   refuses to draw a gap as a zero, a draft that waits for a person, and
   a record that leaves with its owner. Demonstration data throughout
   (the claims and the note are the illustrative ward's, from story.ts). */

import { useState } from "react";
import { Check, Download, RotateCcw } from "lucide-react";
import { CLAIMS, DOG, PACKAGE } from "../story";

/* a small area map: counts of recorded animals, and three areas nobody has surveyed */
const CELLS: (number | null)[] = [3, 2, 0, null, null, 1, 4, 2, 1, null, 0, 2, 3, 1, 0];

export function CoPrinciples() {
  const [open, setOpen] = useState(false);
  const [zero, setZero] = useState(false);
  const [sent, setSent] = useState(false);
  const [out, setOut] = useState(false);
  return (
    <ul className="co-rules">
      <li className={`co-rule is-number${open ? " is-open" : ""}`}>
        <div className="co-rule-demo">
          <button type="button" className="co-num" aria-expanded={open} onClick={() => setOpen(!open)}>
            <b>{CLAIMS.length}</b><span>claims in {PACKAGE.period}</span><em>{open ? "Close" : "Open the records"}</em>
          </button>
          <ul className="co-num-list" aria-hidden={!open}>{CLAIMS.map((c, i) => <li key={c.ref} style={{ ["--i" as string]: i }} className={c.issue ? "is-flag" : undefined}>{c.ref}</li>)}</ul>
        </div>
        <h3 className="fx-h3">Nothing is invented</h3>
        <p className="fx-p">No estimated figure, generated record or assumed result. Every number opens to the records under it.</p>
      </li>

      <li className={`co-rule is-unknown${zero ? " is-zero" : ""}`}>
        <div className="co-rule-demo">
          <svg viewBox="0 0 300 150" role="img" aria-label={zero ? "A map where unsurveyed areas are wrongly drawn as zero" : "A map where three areas are hatched as not surveyed"}>
            <defs><pattern id="co-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="7" stroke="#11243f" strokeWidth="1.6" opacity="0.55" /></pattern></defs>
            {CELLS.map((n, i) => { const x = 34 + (i % 5) * 58 + (Math.floor(i / 5) % 2 ? 29 : 0) - 14, y = 28 + Math.floor(i / 5) * 47; const unknown = n === null; return (
              <g key={i}>
                <ellipse cx={x} cy={y} rx="27" ry="19" className={unknown ? (zero ? "is-n0" : "is-hatch") : `is-n${Math.min(n, 3)}`} fill={unknown && !zero ? "url(#co-hatch)" : undefined} />
                {unknown ? (zero ? <text x={x} y={y + 4}>0</text> : null) : <text x={x} y={y + 4} className={n > 2 ? "is-inv" : undefined}>{n}</text>}
              </g>
            ); })}
          </svg>
          <button type="button" className="co-switch" role="switch" aria-checked={!zero} onClick={() => setZero(!zero)}><i aria-hidden />{zero ? "A gap drawn as zero" : "A gap drawn as a gap"}</button>
        </div>
        <h3 className="fx-h3">The unknown is drawn as unknown</h3>
        <p className="fx-p">What no source holds is shown as not recorded. It is never shown as zero, or as fine.</p>
      </li>

      <li className={`co-rule is-decide${sent ? " is-sent" : ""}`}>
        <div className="co-rule-demo">
          <div className="co-note">
            <p className="co-note-by">{sent ? "Sent by you" : "Prepared by Kaju. Waiting for you."}</p>
            <p className="co-note-msg">Release photo for ABC-0924 is not on record. Please add it before {PACKAGE.ref} is submitted.</p>
            {sent
              ? <p className="co-note-done" role="status"><Check size={15} aria-hidden />Confirmed by a person. Nothing was sent before this.<button type="button" onClick={() => setSent(false)} aria-label="Reset the example"><RotateCcw size={14} aria-hidden /></button></p>
              : <button type="button" className="co-note-btn" onClick={() => setSent(true)}>Confirm and send</button>}
          </div>
        </div>
        <h3 className="fx-h3">People decide</h3>
        <p className="fx-p">Kaju prepares. A person confirms. Kaju cannot authorise a procedure, accept a report or approve a payment.</p>
      </li>

      <li className={`co-rule is-own${out ? " is-out" : ""}`}>
        <div className="co-rule-demo">
          <div className="co-own">
            <p className="co-own-id"><span className="sy-code">{DOG.id}</span><em>Hosted by Junewell</em></p>
            <p className="co-own-by"><small>Owned by</small><b>The organisation that recorded it</b></p>
            <button type="button" className="co-own-btn" aria-pressed={out} onClick={() => setOut(!out)}><Download size={15} aria-hidden />{out ? "Taken away, sources attached" : "Take it away"}</button>
            <ul aria-hidden>{["XLSX", "PDF", "GeoJSON"].map((f, i) => <li key={f} style={{ ["--i" as string]: i }}>{f}</li>)}</ul>
          </div>
        </div>
        <h3 className="fx-h3">Institutions own their records</h3>
        <p className="fx-p">Hosting a record gives Junewell no ownership of it. Use is set by contract and enforced by permission.</p>
      </li>
    </ul>
  );
}

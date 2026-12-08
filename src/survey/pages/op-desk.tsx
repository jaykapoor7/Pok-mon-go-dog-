"use client";

/* The office's rhythm, as a small working product: a queue, the record
   behind the chosen item, and the one action it needs. Taking the action
   clears the item and moves to the next. Nothing here is automatic: each
   item waits for the person at the desk. */

import { useState } from "react";
import { AlertTriangle, ArrowRight, Check, RotateCcw } from "lucide-react";
import { FxWindow } from "../fx/parts";
import { CLAIMS, DOG, EVIDENCE, FLAGGED, PACKAGE, PASSING } from "../story";

type Item = { id: string; title: string; sub: string; tag: string; tone: string; kind: string; code: string; rows: [string, string, ("ok" | "warn" | "none")?][]; act: string; done: string; kaju?: boolean };
const CLAIM = CLAIMS.find((c) => c.animal === DOG.id)!;
const ITEMS: Item[] = [
  { id: "check", title: "Post-operative check due", sub: `${DOG.id}, day 3`, tag: "Due today", tone: "is-warn", kind: "Animal", code: DOG.id,
    rows: [["Animal", `${DOG.what}. ${DOG.coat}.`], ["Sterilised", `${DOG.sterilised}, vet sign-off recorded`, "ok"], ["Day 3 check", "Not recorded", "none"], ["Where", DOG.place]],
    act: "Record the check", done: "Check recorded. The animal moves to release." },
  { id: "photo", title: "Release photograph missing", sub: `Claim ${CLAIM.ref}`, tag: "Evidence", tone: "is-warn", kind: "Claim", code: CLAIM.ref, kaju: true,
    rows: [["Unit", "Sterilisation, 1 unit"], ["Evidence", `${EVIDENCE.length - CLAIM.missing.length} of ${EVIDENCE.length} pieces on record`, "warn"], ["Missing", CLAIM.missing.join(", "), "none"], ["Package", `${PACKAGE.ref}, ${PACKAGE.period}`]],
    act: "Ask the field team for it", done: "Request sent to the field team that released the animal." },
  { id: "draft", title: "Draft from the field", sub: "New capture, Ward 12", tag: "Review", tone: "is-blue", kind: "Draft", code: "SP-D-9T3HXA",
    rows: [["Recorded", "Photograph, time and place together", "ok"], ["By", "Field team, on a phone, 9:12 am"], ["Programme", "Animal birth control, Ward 12"], ["Duplicate check", "No matching animal nearby", "ok"]],
    act: "Confirm the record", done: "Record confirmed. It now counts in today's figures." },
  { id: "follow", title: "Follow-up requested", sub: "By the hospital, two days ago", tag: "Assign", tone: "is-blue", kind: "Request", code: "Market street",
    rows: [["From", "Government hospital"], ["About", "A bite reported on market street"], ["Animal", `${DOG.id}, to be confirmed on the visit`, "warn"], ["Nearest team", "Field team, vacant plot"]],
    act: "Assign to the field team", done: "Assigned. It is first on tomorrow's route." },
  { id: "package", title: "Month's package", sub: `${PASSING} of ${CLAIMS.length} units pass every check`, tag: "Prepared", tone: "is-ok", kind: "Package", code: PACKAGE.ref, kaju: true,
    rows: [["Period", PACKAGE.period], ["Passing", `${PASSING} units, evidence complete`, "ok"], ["Held back", `${FLAGGED} units, each with its reason`, "warn"], ["Goes to", "The office that funds the programme"]],
    act: `Submit the ${PASSING} that pass`, done: `${PASSING} units submitted. ${FLAGGED} stay with you until they are fixed.` },
];

export function OpDesk() {
  const [at, setAt] = useState(0);
  const [done, setDone] = useState<string[]>([]);
  const it = ITEMS[at], isDone = done.includes(it.id);
  const act = () => {
    const next = [...done, it.id];
    setDone(next);
    const to = ITEMS.findIndex((x, i) => i > at && !next.includes(x.id));
    const any = to >= 0 ? to : ITEMS.findIndex((x) => !next.includes(x.id));
    if (any >= 0) window.setTimeout(() => setAt(any), 1100);
  };
  return (
    <FxWindow title="Today, coordinator's desk" className="op-desk">
      <div className="op-desk-in">
        <div className="op-desk-q">
          <p className="op-desk-h"><b>Queue</b><span aria-live="polite">{done.length} of {ITEMS.length} cleared</span></p>
          <ul>
            {ITEMS.map((x, i) => (
              <li key={x.id}>
                <button type="button" className={done.includes(x.id) ? "is-done" : undefined} aria-current={i === at ? "true" : undefined} onClick={() => setAt(i)}>
                  <i aria-hidden>{done.includes(x.id) ? <Check size={12} /> : null}</i>
                  <span><b>{x.title}</b><small>{x.sub}</small></span>
                  <em className={`sy-v ${done.includes(x.id) ? "is-ok" : x.tone}`}>{done.includes(x.id) ? "Done" : x.tag}</em>
                </button>
              </li>
            ))}
          </ul>
          {done.length ? <button type="button" className="op-desk-reset" onClick={() => { setDone([]); setAt(0); }}><RotateCcw size={13} aria-hidden />Start the day again</button> : null}
        </div>
        <div className="op-desk-r" key={it.id}>
          <p className="op-desk-kind">{it.kind}<b className="sy-code">{it.code}</b>{it.kaju ? <span className="op-desk-kaju">Prepared by Kaju</span> : null}</p>
          <h3>{it.title}</h3>
          <dl>{it.rows.map(([k, v, t]) => <div key={k}><dt>{k}</dt><dd className={t ? `is-${t}` : undefined}>{t === "warn" ? <AlertTriangle size={13} aria-hidden /> : t === "ok" ? <Check size={13} aria-hidden /> : null}{v}</dd></div>)}</dl>
          <div className="op-desk-act" aria-live="polite">
            {isDone ? <p className="op-desk-done"><Check size={15} aria-hidden />{it.done}</p> : <button type="button" className="sy-btn is-ink" onClick={act}>{it.act}<ArrowRight size={16} aria-hidden /></button>}
            {isDone ? null : <span>One action. Kept in the record with your name and the time.</span>}
          </div>
        </div>
      </div>
    </FxWindow>
  );
}

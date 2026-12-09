"use client";

/* Kaju for a field team: one line instead of a long form. Pick a line;
   Kaju looks the record up with the product's own tools and fills the
   form in, naming where each value came from. It stays a preview until
   the person presses Confirm. With reduced motion the form is shown
   filled at once. */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, CornerDownLeft } from "lucide-react";
import { Glyph } from "../PlatformBits";
import { CLAIMS, DOG } from "../story";

const CLAIM = CLAIMS.find((c) => c.animal === DOG.id)!;
type Job = { line: string; form: string; rows: [string, string, string][]; saved: string };
const JOBS: Job[] = [
  { line: `Schedule the day 3 check for ${DOG.id}`, form: "Follow-up visit",
    rows: [["Animal", DOG.id, "Animal record"], ["Visit type", "Post-operative check, day 3", "Programme steps"], ["Due", "5 Sep 2026", `Surgery on ${DOG.sterilised}`], ["Place", DOG.place, "Capture location"], ["Team", "Field team, vacant plot", "Nearest team"], ["Reason", "Required after sterilisation", "Programme rule"]],
    saved: "Follow-up scheduled" },
  { line: `Ask for the release photo on ${CLAIM.ref}`, form: "Evidence request",
    rows: [["Claim", CLAIM.ref, "September package"], ["Animal", DOG.id, "Claim line"], ["Missing", CLAIM.missing.join(", "), "Evidence check"], ["Ask", "The team that released the animal", "Release record"], ["Needed by", "Before the package is submitted", "Package period"], ["Other evidence", "4 of 5 pieces on record", "Evidence check"]],
    saved: "Request sent" },
  { line: "Prepare the follow-up the hospital asked for", form: "Follow-up visit",
    rows: [["Requested by", "Government hospital", "Hospital request"], ["About", "A bite reported on market street", "Bite report"], ["Animal", `${DOG.id}, to confirm on the visit`, "Nearest match"], ["Vaccinated", `${DOG.vaccinated}, next due ${DOG.due}`, "Vaccination record"], ["Team", "Field team, vacant plot", "Nearest team"], ["Route", "First stop tomorrow", "Open route"]],
    saved: "Follow-up assigned" },
];

export function OpKaju() {
  const [job, setJob] = useState(0);
  const [typed, setTyped] = useState(JOBS[0].line.length);
  const [filled, setFilled] = useState(JOBS[0].rows.length);
  const [saved, setSaved] = useState(false);
  const motion = useRef(true);
  const j = JOBS[job];
  useEffect(() => { motion.current = !window.matchMedia("(prefers-reduced-motion: reduce)").matches; }, []);
  useEffect(() => {
    if (typed < j.line.length) { const id = window.setTimeout(() => setTyped((t) => Math.min(j.line.length, t + 2)), 24); return () => window.clearTimeout(id); }
    if (filled < j.rows.length) { const id = window.setTimeout(() => setFilled((f) => f + 1), filled === 0 ? 480 : 230); return () => window.clearTimeout(id); }
  }, [typed, filled, j]);
  const pick = (k: number) => {
    setJob(k); setSaved(false);
    if (motion.current) { setTyped(0); setFilled(0); } else { setTyped(JOBS[k].line.length); setFilled(JOBS[k].rows.length); }
  };
  const ready = filled >= j.rows.length;
  return (
    <div className="op-kj">
      <div className="op-kj-ask">
        <Glyph id="kaju" size={22} />
        <p><span className="sy-vh">{j.line}</span><span aria-hidden>{j.line.slice(0, typed)}</span>{typed < j.line.length ? <i aria-hidden /> : null}</p>
        <CornerDownLeft size={15} aria-hidden />
      </div>
      <div className="op-kj-picks" role="group" aria-label="Try a line">
        {JOBS.map((x, k) => <button key={x.line} type="button" aria-pressed={k === job} onClick={() => pick(k)}>{x.line}</button>)}
      </div>
      <div className={`op-kj-form${ready ? " is-ready" : ""}${saved ? " is-saved" : ""}`}>
        <header><b>{j.form}</b><span>{saved ? "Saved" : ready ? "Preview" : "Filling in"}</span></header>
        <dl>
          {j.rows.map(([k, v, from], n) => (
            <div key={k} className={n < filled ? "is-in" : undefined} style={{ "--i": n } as CSSProperties}>
              <dt>{k}</dt><dd><span>{v}</span><small>{from}</small></dd>
            </div>
          ))}
        </dl>
        <footer aria-live="polite">
          {saved ? <p className="op-kj-ok"><Check size={15} aria-hidden />{j.saved}, confirmed by you. Kept in the record&apos;s history.</p>
            : <><p>Prepared by Kaju from the record. Nothing is saved until you confirm.</p><button type="button" className="sy-btn is-ink is-sm" disabled={!ready} onClick={() => setSaved(true)}>Confirm</button></>}
        </footer>
      </div>
    </div>
  );
}

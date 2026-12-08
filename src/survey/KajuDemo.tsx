"use client";

/* ════════════════════════════════════════════════════════════════════
   Kaju, demonstrated on the illustrative ward's records.

   A question is chosen. Kaju's run lists each step it takes on the
   records, ticking as it goes; the answer names its evidence, record by
   record; anything it prepares waits for a person. The first question is
   shown already answered, so the panel is never an empty box, and
   choosing another plays the run. The dog is the product's own Kaju
   (src/kaju), thinking while the run is working.

   Every record here is illustrative and the panel says so. The real Kaju
   reads an organisation's own records with the signed-in person's
   permissions.
   ════════════════════════════════════════════════════════════════════ */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUp, Check, FileText, MapPin, PawPrint, ShieldCheck } from "lucide-react";
import { Kaju } from "@/kaju/Kaju";
import { CLAIMS, DOG, FLAGGED, PACKAGE, PASSING } from "./story";
import "./kaju-demo.css";

type Ev = { code: string; label: string; tag: string; tone: "warn" | "ok" | "blue" | "plain"; kind: "animal" | "package" | "place" | "check" };
type Ask = { q: string; steps: string[]; answer: ReactNode; evidence: Ev[]; prepared?: string };

const ASKS: Ask[] = [
  {
    q: "Which September claims are missing evidence?",
    steps: [`Read the ${CLAIMS.length} claims in ${PACKAGE.ref}`, "Checked each for its five pieces of evidence", "Found 1 claim without a release photo"],
    answer: <><b>1 of {CLAIMS.length} claims</b> is missing evidence. ABC-0924 has no release photo; its capture photo, surgery record, ear-notch photo and release location are present.</>,
    evidence: [{ code: "ABC-0924", label: "Release photo not recorded", tag: "Evidence", tone: "warn", kind: "check" }, { code: DOG.id, label: `Released ${DOG.released}, the banyan`, tag: "Animal", tone: "blue", kind: "animal" }],
  },
  {
    q: "The hospital asked about a bite on market street. Which dog?",
    steps: ["Read the hospital's request: the place and the due date, never the patient's record", "Listed the animals on record near market street", "Read each animal's sterilisation and vaccination dates"],
    answer: <>No animal is linked to the request yet. The nearest on record is <b>{DOG.id}</b> at the banyan, vaccinated on {DOG.vaccinated}. Kaju does not link them. A coordinator confirms.</>,
    evidence: [{ code: "Follow-up request", label: "Market street, 28 Aug. No animal linked", tag: "Open", tone: "warn", kind: "place" }, { code: DOG.id, label: `Brown female, the banyan`, tag: "Nearest record", tone: "blue", kind: "animal" }],
    prepared: "Prepared an observation case. Nothing is saved until a coordinator confirms it.",
  },
  {
    q: "Prepare the September package for the ward office",
    steps: ["Read the September claims", "Ran the eight checks on each claim", "Drafted the package, with its exceptions"],
    answer: <><b>{PASSING} of {CLAIMS.length} claims</b> pass every check. {FLAGGED} are listed as exceptions, each with its reason. Every figure in the draft opens the records it counts.</>,
    evidence: [{ code: PACKAGE.ref, label: `Draft, ${CLAIMS.length} claims`, tag: "Draft", tone: "plain", kind: "package" }, { code: `${FLAGGED} exceptions`, label: "Evidence, amount, duplicate", tag: "To resolve", tone: "warn", kind: "check" }],
    prepared: "Prepared, not sent. A coordinator reviews it and submits it.",
  },
  {
    q: "Where is a vaccination round due?",
    steps: ["Read the vaccination records, area by area", "Counted them against the dogs on record, not the dog population", "Left out the areas with no survey"],
    answer: <>At the <b>vacant plot</b>: 3 dogs on record, 1 with a vaccination recorded. These are recorded animals, not an estimate of the population. Areas with no survey carry no figure.</>,
    evidence: [{ code: "Vacant plot", label: "3 dogs on record, 1 vaccinated", tag: "Due", tone: "warn", kind: "place" }, { code: "Unsurveyed areas", label: "No record, so no figure", tag: "Unknown", tone: "plain", kind: "place" }],
    prepared: "Prepared a visit list for the field team. A coordinator assigns it.",
  },
];

const ICON = { animal: PawPrint, package: FileText, place: MapPin, check: ShieldCheck };

export function KajuDemo() {
  const [i, setI] = useState(0);
  const [n, setN] = useState(ASKS[0].steps.length + 1);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const ask = (k: number) => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    const a = ASKS[k];
    setI(k);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(a.steps.length + 1); return; }
    setN(0);
    for (let s = 1; s <= a.steps.length + 1; s++) timers.current.push(window.setTimeout(() => setN(s), 560 * s));
  };

  const a = ASKS[i];
  const done = n > a.steps.length;

  return (
    <div className="sy-kd" role="group" aria-label="Kaju, demonstrated with illustrative records">
      <div className="sy-kd-top">
        <span className="sy-kd-dog"><Kaju state={done ? "explaining" : "thinking"} size={76} /></span>
        <span className="sy-kd-who"><b>Kaju</b><small>Signed in as a coordinator, {PACKAGE.from.toLowerCase()}</small></span>
        <span className="sy-st is-demo">Illustrative records</span>
      </div>
      <div className="sy-kd-body" aria-live="polite">
        <p className="sy-kd-q"><small>Asked</small>{a.q}</p>
        <div className="sy-kd-run">
          <p className="sy-kd-run-h"><b>{done ? "Checked" : "Working"}</b><span className={`sy-v${done ? " is-ok" : " is-blue"}`}>{done ? "Done" : "Running"}</span></p>
          <ul>
            {a.steps.slice(0, Math.max(1, Math.min(n + 1, a.steps.length))).map((s, k) => (
              <li key={s}>{k < n ? <span className="sy-kd-ok" aria-hidden><Check size={10} strokeWidth={3} /></span> : <span className="sy-kd-spin" aria-hidden />}<span>{s}</span></li>
            ))}
          </ul>
        </div>
        {done ? (
          <div className="sy-kd-ans">
            <p>{a.answer}</p>
            <ul className="sy-kd-ev" aria-label="The records behind this answer">
              {a.evidence.map((e) => { const I = ICON[e.kind]; return <li key={e.code}><I size={15} aria-hidden /><span><b>{e.code}</b><small>{e.label}</small></span><em className={`sy-v is-${e.tone}`}>{e.tag}</em></li>; })}
            </ul>
            {a.prepared ? <p className="sy-kd-prep">{a.prepared}</p> : null}
          </div>
        ) : null}
      </div>
      <div className="sy-kd-asks" role="group" aria-label="Questions to ask Kaju">
        {ASKS.map((x, k) => <button key={x.q} type="button" aria-pressed={i === k} onClick={() => ask(k)}><span>{x.q}</span><ArrowUp size={14} aria-hidden /></button>)}
      </div>
    </div>
  );
}

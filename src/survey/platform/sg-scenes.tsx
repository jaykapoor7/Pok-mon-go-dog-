"use client";

/* Sangam's pictures. Every one is a painting with the data drawn on it.

   Hero: the connected world. A hospital register, a surgery register, a
   claim sheet and a field photo, each where it is kept, run to one
   animal by the bridge and become one record.
   What it does: the ward, four tabs. Ingest marks where each source is
   kept; Resolve throws a line between a register entry and a field
   record that may be the same animal; Link joins that animal to every
   place and institution that touched it; Govern shows the same record
   from the hospital's side.
   At work today: the birth control centre, with its paper register,
   read line by line, as the one card on the painting.
   Next: the farm, the hospital, the laboratory.

   Every figure is demonstration data and the cards say so. The register
   tally is counted from its lines. */

import { useRef, useState, type CSSProperties } from "react";
import { Check, Lock } from "lucide-react";
import { StageMark } from "../PlatformBits";
import { CLAIMS, DOG, RATE, rupees } from "../story";
import { Dot, Flow, Line, Poly, Ring, arc, at, base, man, polyOf, top } from "./pf-marks";
import { PfNext, PfScene, PfStory, useOnScreen } from "./pf-scene";
import { PfCard, PfRows, ShownHere } from "./pf-shared";

/* ── At work today: the centre's own register, read in ──────────────── */
const C = man("centre");
type RLine = { d: string; tag: string | null; hand: string; vet: string | null };
const LINES: RLine[] = [
  { d: "1/9", tag: "7C2WFN", hand: "Brown F, banyan", vet: "Dr R." },
  { d: "1/9", tag: "M38KQT", hand: "Black M, tank bund", vet: "Dr R." },
  { d: "2/9", tag: null, hand: "Brown F, wh. chest", vet: "Dr R." },
  { d: "4/9", tag: "9T3HXA", hand: "Tan M, bus stand", vet: null },
  { d: "4/9", tag: "R5VJ8E", hand: "White F, temple", vet: "Dr S." },
  { d: "4/9", tag: "2HNP6C", hand: "Brown M, school gate", vet: "Dr S." },
  { d: "8/9", tag: "X6DQ4L", hand: "Black M, tank bund", vet: "Dr R." },
  { d: "9/9", tag: "F9B3Y?", hand: "Tan F, bus stand", vet: "Dr R." },
];
const linked = (l: RLine) => !!l.tag && !l.tag.includes("?");
const LINKED = LINES.filter(linked).length, WAITING = LINES.length - LINKED, GAPS = LINES.filter((l) => !l.vet).length;
const outcome = (l: RLine, n: number) => linked(l)
  ? <>Line {n + 1} joins <b className="sy-code">SP-D-{l.tag}</b>. The tag on the line names the animal.{l.vet ? "" : " Its signature is left as not recorded."}</>
  : l.tag ? <>Line {n + 1}: the tag cannot be read for certain. A coordinator checks it first.</>
    : <>Line {n + 1}: no tag is written. A coordinator links it or opens a new record.</>;

function Register() {
  const [n, setN] = useState(2);
  const ref = useRef<HTMLDivElement>(null);
  const seen = useOnScreen(ref, true);
  return (
    <div ref={ref} className={`sg-reg${seen ? " is-run" : ""}`}>
      <div className="sg-reg-paper">
        <p className="sg-reg-head"><span>Surgery register, Sept.</span><em className="pf-demo">Demo data</em></p>
        <ol aria-label="The register's lines. Choose one to see what it became.">
          {LINES.map((x, k) => (
            <li key={k} style={{ ["--i" as string]: k } as CSSProperties}>
              <button type="button" aria-pressed={n === k} onClick={() => setN(k)} aria-label={`Line ${k + 1}, ${x.hand}. ${linked(x) ? "Linked by its tag" : "Waiting for a coordinator"}.`}>
                <span>{x.d}</span><span>{x.hand}</span><span className="sg-reg-tag">{x.tag ?? ""}</span>
                <i className={`sg-reg-mark ${linked(x) ? "is-ok" : "is-wait"}`} aria-hidden>{linked(x) ? <Check size={10} strokeWidth={3.2} /> : "?"}</i>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <p className="sg-reg-out" aria-live="polite">{outcome(LINES[n], n)}</p>
      <p className="pf-card-foot"><span><b>{LINKED}</b> linked by tag</span><span><b>{WAITING}</b> wait for a person</span><span><b>{GAPS}</b> not recorded</span></p>
    </div>
  );
}

export function SgToday() {
  const yard = ["d-abc-1", "d-abc-2", "d-abc-3"];
  return (
    <PfScene art="centre" ratio={[1.16, 1.02]} cardAt="br" className="sg-today"
      label="The animal birth control centre, painted. Its building is outlined and the dogs in its yard are ringed. Its paper surgery register lies on the painting, being read line by line."
      cams={[[880, 540, 1240]]} camsPhone={[[600, 520, 1000]]}
      layers={[<><Poly pts={polyOf(C, "abc")} />{yard.map((d, k) => <Ring key={d} c={base(C, d)} r={30} i={k + 1} tone={at(C, d).tag ? "ok" : "pf"} fill={!!at(C, d).tag} />)}</>]}
      pins={[{ at: top(C, "abc", 70), text: "Animal birth control centre", tone: "name" }, { at: top(C, "vet", 12), text: "Surgery register, kept here", tone: "pf" }]}
      card={<Register />} />
  );
}

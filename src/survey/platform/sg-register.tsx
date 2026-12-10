"use client";

/* Sangam at work today: one month of a surgery register, read in.

   The register is the paper a birth control centre already keeps. Each
   line is read into fields, and where the line carries the animal's tag
   it is linked to that animal's record. A line with no tag, or a tag that
   cannot be read for certain, is not guessed at: it waits for a
   coordinator (suggested matching is research, platforms.ts). A value the
   line does not hold stays "Not recorded". Choose a line to see what it
   became and where each value came from.

   Every line here is demonstration data, and the tally under the window
   is counted from the lines below, never typed. On arrival the lines are
   read one by one; the resting state is the finished one, so the picture
   is complete without script and with reduced motion. */

import { useRef, useState, type CSSProperties } from "react";
import { Check } from "lucide-react";
import { FxWindow } from "../fx/parts";
import { useInView } from "../fx/useInView";

type Line = { d: string; tag: string | null; hand: string; as: string; proc: "spay" | "castr."; vet: string | null };
const LINES: Line[] = [
  { d: "1/9", tag: "7C2WFN", hand: "Brown F, banyan", as: "Brown female, the banyan", proc: "spay", vet: "Dr R." },
  { d: "1/9", tag: "M38KQT", hand: "Black M, tank bund", as: "Black male, tank bund", proc: "castr.", vet: "Dr R." },
  { d: "2/9", tag: null, hand: "Brown F, wh. chest", as: "Brown female, white chest", proc: "spay", vet: "Dr R." },
  { d: "4/9", tag: "9T3HXA", hand: "Tan M, bus stand", as: "Tan male, bus stand", proc: "castr.", vet: null },
  { d: "4/9", tag: "R5VJ8E", hand: "White F, temple", as: "White female, the temple", proc: "spay", vet: "Dr S." },
  { d: "4/9", tag: "2HNP6C", hand: "Brown M, school gate", as: "Brown male, school gate", proc: "castr.", vet: "Dr S." },
  { d: "8/9", tag: "X6DQ4L", hand: "Black M, tank bund", as: "Black male, tank bund", proc: "castr.", vet: "Dr R." },
  { d: "9/9", tag: "F9B3Y?", hand: "Tan F, bus stand", as: "Tan female, bus stand", proc: "spay", vet: "Dr R." },
  { d: "15/9", tag: "W2CE5J", hand: "Black F, banyan", as: "Black female, the banyan", proc: "spay", vet: "Dr S." },
  { d: "16/9", tag: "P8LS3V", hand: "Brown F, market st.", as: "Brown female, market street", proc: "spay", vet: "Dr S." },
];
const linked = (l: Line) => !!l.tag && !l.tag.includes("?");
const LINKED = LINES.filter(linked).length, WAITING = LINES.length - LINKED, GAPS = LINES.filter((l) => !l.vet).length;
const day = (d: string) => `${d.split("/")[0]} Sep 2026`;
const iv = (n: number) => ({ ["--i" as string]: n }) as CSSProperties;

export function SgRegister() {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref);
  const l = LINES[n], ok = linked(l);
  return (
    <div ref={ref}>
      <FxWindow title="Surgery register, September 2026, read in" className={`sg-rg${seen ? " is-run" : ""}`}>
        <div className="sg-rg-grid">
          <div className="sg-rg-paper">
            <p className="sg-rg-head" aria-hidden><span>Surgery register, Sept.</span><span>tag</span></p>
            <ol aria-label="The register's lines. Choose one to see what it became.">
              {LINES.map((x, k) => (
                <li key={k} style={iv(k)}>
                  <button type="button" aria-pressed={n === k} onClick={() => setN(k)}
                    aria-label={`Line ${k + 1}, ${day(x.d)}, ${x.as}. ${linked(x) ? "Linked by its tag" : "Waiting for a coordinator"}.`}>
                    <span>{x.d}</span><span>{x.hand}</span><span className="sg-rg-proc">{x.proc}</span><span className="sg-rg-tag">{x.tag ?? ""}</span>
                    <i className={`sg-rg-mark ${linked(x) ? "is-ok" : "is-wait"}`} aria-hidden>{linked(x) ? <Check size={11} strokeWidth={3.2} /> : "?"}</i>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className={`sg-rg-card ${ok ? "is-ok" : "is-wait"}`} key={n} aria-live="polite">
            <p className="sg-rg-k"><span>Line {n + 1}</span><em>{ok ? "Linked" : "Waiting for a coordinator"}</em></p>
            <dl>
              <div><dt>Date</dt><dd>{day(l.d)}</dd></div>
              <div><dt>Animal, as written</dt><dd>{l.as}</dd></div>
              <div><dt>Procedure</dt><dd>Sterilisation</dd></div>
              <div><dt>Signed by</dt><dd>{l.vet ?? <em className="sy-v is-none">Not recorded</em>}</dd></div>
              <div><dt>Tag on the line</dt><dd>{l.tag ? <b className="sy-code">{l.tag}</b> : <em className="sy-v is-none">None written</em>}</dd></div>
            </dl>
            <p className="sg-rg-out">{ok
              ? <>Added to <b className="sy-code">SP-D-{l.tag}</b>. The tag on the line names the animal, so nothing is guessed.</>
              : l.tag
                ? <>The tag cannot be read for certain. A coordinator checks it against the animals on record before anything is linked.</>
                : <>No tag is written on this line. A coordinator links it to an animal on record, or opens a new one. Suggested matching is research.</>}</p>
            <p className="sg-rg-src">Every value keeps its source: surgery register, Sept., line {n + 1}</p>
          </div>
        </div>
        <p className="sg-foot"><span><b>{LINES.length}</b> lines read</span><span><b>{LINKED}</b> linked by the tag on the line</span><span><b>{WAITING}</b> waiting for a coordinator</span><span><b>{GAPS}</b> {GAPS === 1 ? "value" : "values"} left as not recorded</span></p>
      </FxWindow>
    </div>
  );
}

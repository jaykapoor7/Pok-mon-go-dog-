"use client";

/* A reproducible analysis, as three cells: the question, the method and
   the result. The cells run in order, by themselves the first time the
   notebook is seen and one at a time from the button afterwards. The
   result's small map is the same demonstration dataset the page opens
   with. With reduced motion the notebook is shown already run. */

import { useEffect, useRef, useState } from "react";
import { Check, Play, RotateCcw } from "lucide-react";
import { useInView } from "../fx/useInView";
import { AREA_R, CELLS, RECORDS, SURVEYED, UNSURVEYED, WITH_STERILISATION } from "./rs-data";

const X0 = Math.min(...CELLS.map((c) => c.c[0])) - AREA_R.rx, X1 = Math.max(...CELLS.map((c) => c.c[0])) + AREA_R.rx;
const Y0 = Math.min(...CELLS.map((c) => c.c[1])) - AREA_R.ry, Y1 = Math.max(...CELLS.map((c) => c.c[1])) + AREA_R.ry;
const N = 3;

export function RsNotebook() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, "0px 0px -30% 0px");
  const [ran, setRan] = useState(N);
  const [auto, setAuto] = useState(false);
  const began = useRef(false);
  useEffect(() => {
    if (!seen || began.current) return;
    began.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setRan(0); setAuto(true);
  }, [seen]);
  useEffect(() => {
    if (!auto) return;
    if (ran >= N) { setAuto(false); return; }
    const id = window.setTimeout(() => setRan((r) => r + 1), ran === 0 ? 700 : 1500);
    return () => window.clearTimeout(id);
  }, [auto, ran]);
  const cell = (i: number) => `rs-nb-cell${ran > i ? " is-ran" : ran === i ? " is-next" : ""}`;
  const mark = (i: number) => <span className="rs-nb-n" aria-hidden>{ran > i ? <Check size={12} /> : null}[{i + 1}]</span>;
  return (
    <div ref={root} className="rs-nb">
      <div className="rs-nb-bar">
        <span className="rs-nb-file">sterilisation-reach.analysis</span>
        <span className="rs-nb-pin">Dataset: ward survey, version 3 <i>read-only</i></span>
        <span className="rs-nb-acts">
          <button type="button" onClick={() => { setAuto(false); setRan((r) => Math.min(N, r + 1)); }} disabled={ran >= N}><Play size={13} aria-hidden />Run next cell</button>
          <button type="button" onClick={() => { setAuto(false); setRan(0); }} disabled={ran === 0}><RotateCcw size={13} aria-hidden />Clear</button>
        </span>
      </div>
      <ol className="rs-nb-cells">
        <li className={cell(0)}>
          {mark(0)}
          <div>
            <p className="rs-nb-k">Question</p>
            <p className="rs-nb-q">Did sterilisation records reach every surveyed area between April and September?</p>
          </div>
        </li>
        <li className={cell(1)}>
          {mark(1)}
          <div>
            <p className="rs-nb-k">Method</p>
            <pre className="rs-nb-code"><code><b>records</b>  = dataset(<i>&quot;ward-survey&quot;</i>, version = 3){"\n"}<b>surveyed</b> = records.areas(where = <i>walked</i>){"\n"}<b>reached</b>  = records.filter(procedure = <i>&quot;sterilisation&quot;</i>){"\n"}             .count(by = area){"\n"}compare(reached, surveyed)</code></pre>
            <p className="rs-nb-out"><span>{RECORDS} records</span><span>{SURVEYED.length} surveyed areas</span><span>{UNSURVEYED.length} areas excluded, not surveyed</span></p>
          </div>
        </li>
        <li className={cell(2)}>
          {mark(2)}
          <div>
            <p className="rs-nb-k">Result</p>
            <div className="rs-nb-res">
              <svg viewBox={`${Math.round(X0)} ${Math.round(Y0)} ${Math.round(X1 - X0)} ${Math.round(Y1 - Y0)}`} role="img" aria-label={`${WITH_STERILISATION} of ${SURVEYED.length} surveyed areas have a sterilisation record. ${UNSURVEYED.length} areas were not surveyed.`}>
                {CELLS.map((c, i) => <ellipse key={c.key} className={c.level === 0 ? "is-none" : c.records > 1 ? "is-yes" : "is-no"} style={{ ["--i" as string]: i }} cx={c.c[0]} cy={c.c[1]} rx={AREA_R.rx} ry={AREA_R.ry} />)}
              </svg>
              <div>
                <p className="rs-nb-big"><b>{WITH_STERILISATION}</b> of {SURVEYED.length} surveyed areas</p>
                <p className="rs-nb-say">have at least one sterilisation record. {UNSURVEYED.length} areas were never surveyed, so they are left out of the answer instead of being read as zero.</p>
                <ul className="rs-nb-key"><li className="is-yes">Reached</li><li className="is-no">Surveyed, none recorded</li><li className="is-none">Not surveyed</li></ul>
              </div>
            </div>
            <p className="rs-nb-cite">Same dataset version, same steps, same answer. Cite the dataset, its version and the date of the extract.</p>
          </div>
        </li>
      </ol>
    </div>
  );
}

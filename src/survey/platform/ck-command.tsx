"use client";

/* A programme, seen from above: Chakra's command view.

   Four wards as small multiples, the month as weekly bars, and the
   exceptions that need a person. Pick a ward and the chart and its
   exceptions redraw. The figures are demonstration data, and they add
   up: the wards sum to the totals in the strip, and to the programme
   card on the government page. Command Centre is in development; the
   window's tag says this is a preview. */

import { useState, type CSSProperties } from "react";
import { ArrowRight, TriangleAlert } from "lucide-react";

type Ward = { name: string; weeks: [number, number][]; ex: [number, number, number] };
const WARDS: Ward[] = [
  { name: "Ward 12", weeks: [[34, 33], [38, 36], [40, 37], [36, 33]], ex: [6, 2, 1] },
  { name: "Ward 14", weeks: [[22, 22], [25, 25], [26, 26], [23, 23]], ex: [0, 0, 0] },
  { name: "Ward 17", weeks: [[28, 25], [31, 27], [33, 27], [29, 25]], ex: [11, 4, 2] },
  { name: "Ward 21", weeks: [[14, 13], [17, 15], [18, 16], [15, 13]], ex: [5, 1, 1] },
];
const KINDS = ["Evidence missing", "Amount differs from the rate", "Claimed twice"];
const sum = (w: Ward, k: 0 | 1) => w.weeks.reduce((n, x) => n + x[k], 0);
const UNITS = WARDS.reduce((n, w) => n + sum(w, 0), 0), OK = WARDS.reduce((n, w) => n + sum(w, 1), 0);
const TOP = 40;
const v = (name: string, n: number) => ({ [name]: n }) as CSSProperties;

export function CkCommand() {
  const [sel, setSel] = useState(2);
  const w = WARDS[sel], units = sum(w, 0), ok = sum(w, 1), open = units - ok;
  return (
    <div className="ck-cmd">
      <dl className="ck-cmd-top">
        <div><dt>Units claimed</dt><dd>{UNITS}</dd></div>
        <div><dt>Verified</dt><dd>{OK}<small>{Math.round((OK / UNITS) * 100)}%</small></dd></div>
        <div className="is-warn"><dt>Exceptions open</dt><dd>{UNITS - OK}</dd></div>
        <div><dt>Wards reporting</dt><dd>{WARDS.length}<small>of {WARDS.length}</small></dd></div>
      </dl>
      <div className="ck-cmd-main">
        <ul className="ck-wards" aria-label="Wards in this programme">
          {WARDS.map((x, k) => { const u = sum(x, 0), o = sum(x, 1); return (
            <li key={x.name}>
              <button type="button" aria-pressed={sel === k} onClick={() => setSel(k)}>
                <span className="ck-ward-n"><b>{x.name}</b><small>{o} of {u} verified</small></span>
                <svg viewBox="0 0 64 28" aria-hidden focusable="false">
                  {x.weeks.map(([a, b], n) => <g key={n}><rect className="ck-bar-a" x={n * 17} y={28 - (a / TOP) * 28} width="12" height={(a / TOP) * 28} rx="1.5" /><rect className="ck-bar-b" style={v("--i", k + n)} x={n * 17} y={28 - (b / TOP) * 28} width="12" height={(b / TOP) * 28} rx="1.5" /></g>)}
                </svg>
                <em className={u - o ? "is-warn" : "is-ok"}>{u - o ? <><TriangleAlert size={11} aria-hidden />{u - o}</> : "Clear"}</em>
              </button>
            </li>
          ); })}
        </ul>

        <div className="ck-cmd-detail" aria-live="polite">
          <p className="ck-cmd-h"><b>{w.name}</b><span>{ok} of {units} units verified in September</span></p>
          <svg key={sel} className="ck-chart" viewBox="0 0 520 210" role="img" aria-label={`${w.name}: units claimed and verified, week by week`}>
            {[0, 10, 20, 30, 40].map((t) => <g key={t}><line className="ck-grid" x1="34" x2="520" y1={170 - t * 3.6} y2={170 - t * 3.6} /><text className="ck-axis" x="26" y={174 - t * 3.6} textAnchor="end">{t}</text></g>)}
            {w.weeks.map(([a, b], n) => { const x = 62 + n * 116; return (
              <g key={n}>
                <rect className="ck-bar-a" x={x} y={170 - a * 3.6} width="34" height={a * 3.6} rx="2" />
                <rect className="ck-bar-b is-grow" style={v("--i", n)} x={x + 40} y={170 - b * 3.6} width="34" height={b * 3.6} rx="2" />
                <text className="ck-val" x={x + 17} y={162 - a * 3.6} textAnchor="middle">{a}</text>
                <text className="ck-val is-b" x={x + 57} y={162 - b * 3.6} textAnchor="middle">{b}</text>
                <text className="ck-axis" x={x + 37} y="192" textAnchor="middle">Week {n + 1}</text>
              </g>
            ); })}
          </svg>
          <p className="ck-legend" aria-hidden><span><i className="is-a" />Claimed</span><span><i className="is-b" />Verified</span></p>

          <div className="ck-ex" key={`e${sel}`}>
            <p className="ck-ex-h">{open ? <><b>{open} exceptions</b> waiting for a person</> : <><b>No exceptions.</b> Every claimed unit passed its checks.</>}</p>
            {open ? <ul>{KINDS.map((t, n) => <li key={t} style={v("--i", n)}><span>{t}</span><i><b style={v("--v", w.ex[n] / Math.max(...w.ex))} /></i><em>{w.ex[n]}</em></li>)}</ul> : null}
            <a className="ck-cmd-go" href="#review">Review a month of claims<ArrowRight size={14} aria-hidden /></a>
          </div>
        </div>
      </div>
    </div>
  );
}

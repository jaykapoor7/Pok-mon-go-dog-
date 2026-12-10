/* Coverage and outcome, area by area, on shared axes. Each panel is two
   small charts over the same eight quarters: vaccination coverage above,
   the reported outcome rate below with the interval an estimate would
   carry. The numbers are invented to show the form of the figure. They
   are not findings, and the modelling that would produce the interval is
   research that has not been done. */

import type { CSSProperties } from "react";
import { Reveal } from "../fx/Reveal";
import { StageMark } from "../PlatformBits";
import { LS_AREAS } from "./ls-data";

type Area = { name: string; n: number; cov: number[]; rate: number[]; hw: number };
const AREAS: Area[] = [
  { name: "A", n: 1420, cov: [22, 31, 44, 55, 63, 70, 74, 77], rate: [9.2, 8.6, 7.1, 5.8, 4.6, 3.9, 3.3, 3.0], hw: 1.1 },
  { name: "B", n: 860, cov: [18, 24, 30, 37, 45, 52, 58, 63], rate: [8.4, 8.1, 7.6, 6.9, 6.1, 5.4, 4.9, 4.4], hw: 1.6 },
  { name: "C", n: 2105, cov: [35, 48, 60, 69, 75, 79, 82, 84], rate: [7.8, 6.2, 4.9, 3.8, 3.1, 2.6, 2.3, 2.1], hw: 0.9 },
  { name: "D", n: 540, cov: [12, 15, 19, 22, 27, 31, 36, 40], rate: [10.1, 10.3, 9.8, 9.6, 9.0, 8.7, 8.1, 7.8], hw: 2.2 },
  { name: "E", n: 1180, cov: [28, 36, 41, 43, 44, 48, 55, 61], rate: [6.9, 6.4, 6.2, 6.3, 6.1, 5.6, 5.0, 4.5], hw: 1.4 },
  { name: "F", n: 730, cov: [20, 29, 41, 52, 58, 61, 60, 62], rate: [9.6, 8.8, 7.4, 6.3, 5.7, 5.4, 5.5, 5.3], hw: 1.8 },
];
const RATE_TOP = 14, TARGET = 70, Q = 8;
const r1 = (v: number) => Math.round(v * 10) / 10;
const x = (i: number) => r1((i / (Q - 1)) * 100);
const yc = (v: number) => r1(100 - v);
const yr = (v: number) => r1(100 - (v / RATE_TOP) * 100);
const line = (vs: number[], y: (v: number) => number) => `M${vs.map((v, i) => `${x(i)} ${y(v)}`).join(" L")}`;
const half = (a: Area, i: number) => a.hw * (0.8 + (a.rate[i] / 10) * 0.4);
const band = (a: Area) => `M${a.rate.map((v, i) => `${x(i)} ${yr(v + half(a, i))}`).join(" L")} L${a.rate.map((v, i) => `${x(Q - 1 - i)} ${yr(Math.max(0, a.rate[Q - 1 - i] - half(a, Q - 1 - i)))}`).join(" L")} Z`;
const fmt = (n: number) => n.toLocaleString("en-GB");

function Panel({ a, k }: { a: Area; k: number }) {
  const last = Q - 1, lo = r1(Math.max(0, a.rate[last] - half(a, last))), hi = r1(a.rate[last] + half(a, last));
  return (
    <li className="ls-sm" style={{ "--i": k } as CSSProperties}>
      <div className="ls-sm-h">
        <p><b>Area {a.name}</b><span>{fmt(a.n)} animals</span></p>
        <svg className="ls-sm-loc" viewBox="0 0 300 220" aria-hidden focusable="false">{LS_AREAS.map((z) => <path key={z.name} className={z.name === a.name ? "is-on" : undefined} d={z.d} />)}</svg>
      </div>
      <p className="ls-sm-cap" aria-hidden>Coverage, %</p>
      <div className="ls-sm-plot is-cov" role="img" aria-label={`Area ${a.name}: vaccination coverage rose from ${a.cov[0]}% to ${a.cov[last]}% over eight quarters.`}>
        <span className="ls-sm-y" aria-hidden><i style={{ top: "0%" }}>100%</i><i style={{ top: "50%" }}>50</i><i style={{ top: "100%" }}>0</i></span>
        <span className="ls-sm-box">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden focusable="false">
            <path className="ls-sm-grid" d="M0 0H100M0 50H100M0 100H100" />
            <path className="ls-sm-target" d={`M0 ${yc(TARGET)}H100`} />
            <path className="ls-sm-area" d={`${line(a.cov, yc)} L100 100 L0 100 Z`} />
            <path className="ls-sm-line is-cov" pathLength={1} d={line(a.cov, yc)} />
            <path className="ls-sm-dot is-cov" d={`M${x(last)} ${yc(a.cov[last])}l0.001 0`} />
          </svg>
          <b className="ls-sm-end is-cov" style={{ top: `${yc(a.cov[last])}%` }}>{a.cov[last]}%</b>
        </span>
      </div>
      <p className="ls-sm-cap is-rate" aria-hidden>Cases per 10,000</p>
      <div className="ls-sm-plot is-rate" role="img" aria-label={`Area ${a.name}: reported cases per 10,000 animals went from ${a.rate[0]} to ${a.rate[last]}, with an 80% interval of ${lo} to ${hi} in the last quarter.`}>
        <span className="ls-sm-y" aria-hidden><i style={{ top: "0%" }}>{RATE_TOP}</i><i style={{ top: "50%" }}>{RATE_TOP / 2}</i><i style={{ top: "100%" }}>0</i></span>
        <span className="ls-sm-box">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden focusable="false">
            <path className="ls-sm-grid" d="M0 0H100M0 50H100M0 100H100" />
            <path className="ls-sm-band" d={band(a)} />
            <path className="ls-sm-line is-rate" pathLength={1} d={line(a.rate, yr)} />
            <path className="ls-sm-dot is-rate" d={`M${x(last)} ${yr(a.rate[last])}l0.001 0`} />
          </svg>
          <b className="ls-sm-end is-rate" style={{ top: `${yr(a.rate[last])}%` }}>{a.rate[last].toFixed(1)}</b>
        </span>
      </div>
      <p className="ls-sm-x" aria-hidden><span>Q1</span><span>Q4</span><span>Q8</span></p>
    </li>
  );
}

export function LsMultiples() {
  return (
    <Reveal className="ls-sms">
      <div className="ls-sms-top">
        <ul className="ls-sms-key" aria-label="Legend">
          <li><i className="is-cov" /><span><b>Vaccination coverage</b>Share of animals with a dose on record, %</span></li>
          <li><i className="is-target" /><span><b>Example target</b>70% coverage</span></li>
          <li><i className="is-rate" /><span><b>Reported cases</b>Per 10,000 animals, per quarter</span></li>
          <li><i className="is-band" /><span><b>80% interval</b>How uncertainty would be stated</span></li>
        </ul>
        <span className="ls-demo">Demo data</span>
      </div>
      <ol className="ls-sms-grid" aria-label="Six areas over eight quarters">{AREAS.map((a, k) => <Panel key={a.name} a={a} k={k} />)}</ol>
      <p className="ls-sms-note"><StageMark stage="research" /><span>Modelling coverage against outcomes is at Research stage and is not built. The values are illustrative and are not findings. Panels share both axes, so areas compare directly.</span></p>
    </Reveal>
  );
}

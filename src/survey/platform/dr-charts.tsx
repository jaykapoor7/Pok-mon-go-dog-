"use client";

/* Drishti's charts, drawn here in SVG.

   DrTrend: one ward over twelve months, on one axis of time. Drag or
   use the slider to read any month. DrWards: six wards as small
   multiples on one scale, with one cursor across all six. A ward that
   was not surveyed shows a hatched gap, never a zero.

   Every figure is demonstration data, held in the arrays below. */

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { FxWindow } from "../fx/parts";
import { useInView } from "../fx/useInView";

export const MONTHS = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"];
const year = (i: number) => (i < 3 ? 2025 : 2026);
const r1 = (n: number) => Math.round(n * 10) / 10;

/* ── one ward, twelve months ───────────────────────────────────────── */
const REC = [38, 52, 61, 74, 88, 97, 112, 126, 139, 151, 163, 172];
const VAC = [9, 14, 22, 31, 39, 48, 61, 75, 88, 101, 115, 126];
const BITE = [7, 6, 8, 6, 5, 6, 4, 5, 3, 4, 2, 3];
const TW = 640, TH = 300, X0 = 40, XS = 588 / 11, Y0 = 22, YH = 186, TOP = 180;
const tx = (i: number) => r1(X0 + i * XS), ty = (v: number) => r1(Y0 + (1 - v / TOP) * YH);
const line = (s: number[]) => s.map((v, i) => `${i ? "L" : "M"}${tx(i)} ${ty(v)}`).join(" ");
const ROUND = 5;

export function DrTrend() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root);
  const [t, setT] = useState(11);
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    setT(Math.max(0, Math.min(11, Math.round((((e.clientX - b.left) / b.width) * TW - X0) / XS))));
  };
  const pct = Math.round((VAC[t] / REC[t]) * 100), d = t ? REC[t] - REC[t - 1] : 0;
  return (
    <div ref={root} className={`dr-tr${seen ? " is-in" : ""}`}>
      <FxWindow title="Ward 12, change over time">
        <div className="dr-tr-read" aria-live="polite">
          <p><b>{MONTHS[t]} {year(t)}</b>{t ? <span>{d} new records since {MONTHS[t - 1]}</span> : <span>First month on record</span>}</p>
          <dl>
            <div className="is-rec"><dt><i aria-hidden />On record</dt><dd>{REC[t]}</dd></div>
            <div className="is-vac"><dt><i aria-hidden />Vaccinated</dt><dd>{VAC[t]}<small>{pct}%</small></dd></div>
            <div className="is-bite"><dt><i aria-hidden />Bite reports</dt><dd>{BITE[t]}</dd></div>
          </dl>
        </div>
        <svg className="dr-tr-svg" viewBox={`0 0 ${TW} ${TH}`} onPointerMove={move} onPointerDown={move} aria-hidden focusable="false">
          {[0, 60, 120, 180].map((v) => <g key={v} className="dr-grid"><line x1={X0} x2={TW - 12} y1={ty(v)} y2={ty(v)} /><text x={X0 - 8} y={ty(v) + 3.5}>{v}</text></g>)}
          <g className="dr-tr-mark"><line x1={tx(ROUND)} x2={tx(ROUND)} y1={Y0 - 6} y2={Y0 + YH} /><text x={tx(ROUND) + 6} y={Y0 + 2}>Vaccination round begins</text></g>
          <g className="dr-tr-plot">
            <path className="dr-tr-area" d={`${line(REC)} L${tx(11)} ${ty(0)} L${tx(0)} ${ty(0)} Z`} />
            <path className="dr-tr-rec" d={line(REC)} />
            <path className="dr-tr-vacarea" d={`${line(VAC)} L${tx(11)} ${ty(0)} L${tx(0)} ${ty(0)} Z`} />
            <path className="dr-tr-vac" d={line(VAC)} />
            {BITE.map((v, i) => <rect key={i} className={`dr-tr-bite${i === t ? " is-on" : ""}`} x={tx(i) - 9} y={r1(262 - v * 4.2)} width="18" height={r1(v * 4.2)} rx="2" />)}
          </g>
          <line className="dr-tr-base" x1={X0} x2={TW - 12} y1="262.5" y2="262.5" />
          {MONTHS.map((m, i) => <text key={i} className={`dr-tr-x${i === t ? " is-on" : ""}`} x={tx(i)} y="282">{m}</text>)}
          <g className="dr-tr-cur" style={{ transform: `translateX(${tx(t)}px)` }}>
            <line y1={Y0 - 6} y2="262" />
            <circle className="is-rec" cy={ty(REC[t])} r="5" />
            <circle className="is-vac" cy={ty(VAC[t])} r="5" />
          </g>
        </svg>
        <label className="dr-range"><span className="sy-vh">Month</span>
          <input type="range" min={0} max={11} step={1} value={t} onChange={(e) => setT(Number(e.target.value))} aria-valuetext={`${MONTHS[t]} ${year(t)}: ${REC[t]} on record, ${VAC[t]} vaccinated, ${BITE[t]} bite reports`} style={{ "--v": t / 11 } as CSSProperties} />
        </label>
      </FxWindow>
    </div>
  );
}

/* ── six wards, one scale ──────────────────────────────────────────── */
type Ward = { name: string; cov: (number | null)[]; bite: (number | null)[] };
const N = null;
const WARDS: Ward[] = [
  { name: "Ward 9", cov: [40, 43, 45, 48, 50, 53, 55, 58, 60, 61, 63, 64], bite: [2, 3, 2, 2, 1, 2, 2, 1, 2, 1, 1, 1] },
  { name: "Ward 12", cov: VAC.map((v, i) => Math.round((v / REC[i]) * 100)), bite: BITE },
  { name: "Ward 14", cov: [18, 20, 22, 25, 31, 38, 46, 52, 58, 61, 64, 66], bite: [4, 5, 4, 6, 5, 4, 4, 3, 4, 2, 3, 2] },
  { name: "Ward 17", cov: [30, 31, 33, 34, 36, 37, 41, 44, 47, 52, 55, 58], bite: [3, 2, 4, 3, 3, 2, 3, 2, 2, 3, 1, 2] },
  { name: "Ward 21", cov: [12, 12, 14, 15, 15, 18, 22, 29, 35, 41, 44, 47], bite: [6, 7, 6, 8, 7, 7, 6, 5, 6, 4, 4, 3] },
  { name: "Ward 23", cov: [N, N, N, N, 10, 14, 19, 22, 28, 31, 36, 39], bite: [N, N, N, N, 5, 4, 5, 4, 3, 4, 3, 3] },
];
const METRICS = [{ id: "cov", name: "Vaccination coverage", top: 80, unit: "%" }, { id: "bite", name: "Bite reports a month", top: 8, unit: "" }] as const;
const SW = 220, SH = 84, SX = 208 / 11;
const sx = (i: number) => r1(6 + i * SX);

export function DrWards() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root);
  const [k, setK] = useState<0 | 1>(0);
  const [m, setM] = useState(11);
  const M = METRICS[k];
  const sy = (v: number) => r1(8 + (1 - v / M.top) * 62);
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    setM(Math.max(0, Math.min(11, Math.round((((e.clientX - b.left) / b.width) * SW - 6) / SX))));
  };
  return (
    <div ref={root} className={`dr-wd is-${M.id}${seen ? " is-in" : ""}`}>
      <div className="dr-wd-top">
        <div className="dr-seg" role="group" aria-label="Measure">
          {METRICS.map((x, i) => <button key={x.id} type="button" aria-pressed={k === i} onClick={() => setK(i as 0 | 1)}>{x.name}</button>)}
        </div>
        <p aria-live="polite"><b>{MONTHS[m]} {year(m)}</b><span>Demo data</span></p>
      </div>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden focusable="false"><defs><pattern id="dr-wd-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="6" stroke="#11243f" strokeWidth="1.4" opacity="0.4" /></pattern></defs></svg>
      <ul className="dr-wd-grid">
        {WARDS.map((w, n) => {
          const s = w[M.id], first = s.findIndex((v) => v !== null), v = s[m];
          const pts = s.map((x, i) => (x === null ? null : `${sx(i)} ${sy(x)}`)).filter(Boolean) as string[];
          return (
            <li key={w.name} style={{ "--i": n } as CSSProperties}>
              <p><span>{w.name}</span>{v === null ? <em>Not surveyed</em> : <b>{v}{M.unit}</b>}</p>
              <svg viewBox={`0 0 ${SW} ${SH}`} onPointerMove={move} onPointerDown={move} aria-hidden focusable="false">
                <line className="dr-wd-base" x1="6" x2={SW - 6} y1="70.5" y2="70.5" />
                <line className="dr-wd-mid" x1="6" x2={SW - 6} y1={sy(M.top / 2)} y2={sy(M.top / 2)} />
                {first > 0 ? <rect className="dr-wd-gap" x="6" y="8" width={r1(sx(first) - 6 - SX / 2)} height="62" /> : null}
                <g className="dr-wd-plot" key={M.id}>
                  <path className="dr-wd-area" d={`M${pts.join(" L")} L${sx(11)} 70 L${sx(first)} 70 Z`} />
                  <path className="dr-wd-line" d={`M${pts.join(" L")}`} />
                </g>
                <line className="dr-wd-cur" x1={sx(m)} x2={sx(m)} y1="4" y2="70" />
                {v === null ? null : <circle className="dr-wd-dot" cx={sx(m)} cy={sy(v)} r="4" />}
              </svg>
            </li>
          );
        })}
      </ul>
      <label className="dr-range"><span className="sy-vh">Month, across all six wards</span>
        <input type="range" min={0} max={11} step={1} value={m} onChange={(e) => setM(Number(e.target.value))} aria-valuetext={`${MONTHS[m]} ${year(m)}`} style={{ "--v": m / 11 } as CSSProperties} />
      </label>
    </div>
  );
}

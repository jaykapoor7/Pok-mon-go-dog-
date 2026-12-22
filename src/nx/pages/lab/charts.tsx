"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

/* The workspace's charts, drawn as SVG at the width they are given, so type stays at its real size on a phone. Each has
   one axis, a readout that follows the pointer or the arrow keys, and the same figures as a table underneath. Unknown is
   hatched or left out and named, never drawn as zero. */

function useWidth() {
  const ref = useRef<HTMLDivElement>(null), [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.floor(e.contentRect.width)));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}
/** Round steps up to at least `max`. */
function ticks(max: number, n = 4) {
  if (!(max > 0)) return [0, 1];
  const raw = max / n, p = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map((k) => k * p).find((s) => s >= raw)!;
  return Array.from({ length: Math.ceil(max / step - 1e-9) + 1 }, (_, i) => i * step);
}

type Tab = { head: string[]; rows: ReactNode[][] };
function Figure({ label, legend, table, children }: { label: string; legend?: ReactNode; table: Tab; children: ReactNode }) {
  return (
    <figure className="lb-fig" aria-label={label}>
      {legend ? <div className="lb-legend">{legend}</div> : null}
      {children}
      <details className="lb-details"><summary>Show as a table<ChevronDown size={16} aria-hidden /></summary>
        <div className="lb-scroll" tabIndex={0} role="region" aria-label={`${label}, table`}><table className="lb-table"><thead><tr>{table.head.map((h, i) => <th key={h} scope="col" className={i ? "is-num" : undefined}>{h}</th>)}</tr></thead>
          <tbody>{table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => j ? <td key={j} className="is-num num">{c}</td> : <th key={j} scope="row">{c}</th>)}</tr>)}</tbody></table></div>
      </details>
    </figure>
  );
}
export const Key = ({ className, children }: { className: string; children: ReactNode }) => <span className="lb-key"><i className={className} aria-hidden />{children}</span>;

/** Moves along a row of marks with the arrow keys, and says what the mark holds. */
function useReadout(n: number) {
  const [at, setAt] = useState<number | null>(null);
  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape") { setAt(null); return; }
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
    e.preventDefault(); setAt((i) => Math.max(0, Math.min(n - 1, i === null ? (d > 0 ? 0 : n - 1) : i + d)));
  };
  return { at: at !== null && at < n ? at : null, setAt, keys };
}

export type Bar = { label: string; parts: number[]; /** Some of what should have been reported is missing, so the bar is a floor. */ partial?: boolean; read: string };
/** Amounts over time. One part is plain columns; several are stacked in the order given. */
export function Columns({ label, bars, classes, legend, table, height = 200 }: { label: string; bars: Bar[]; classes: string[]; legend?: ReactNode; table: Tab; height?: number }) {
  const [ref, w] = useWidth(), { at, setAt, keys } = useReadout(bars.length);
  const L = 36, T = 8, B = 24, iw = Math.max(0, w - L), ih = height - T - B, max = Math.max(...bars.map((b) => b.parts.reduce((s, v) => s + v, 0)), 1);
  const ys = ticks(max), top = ys[ys.length - 1], step = iw / bars.length, bw = Math.max(2, Math.min(24, step - 2)), y = (v: number) => T + ih - (v / top) * ih, every = Math.ceil(bars.length / Math.max(2, Math.floor(iw / 72)));
  return (
    <Figure label={label} legend={legend} table={table}>
      <div ref={ref} className="lb-plot" tabIndex={0} role="group" aria-label={`${label}. Arrow keys read each value.`} onKeyDown={keys} onBlur={() => setAt(null)}>
        {w ? <svg width={w} height={height} aria-hidden onMouseLeave={() => setAt(null)}>
          {ys.map((v) => <g key={v}><line x1={L} x2={w} y1={y(v)} y2={y(v)} className="lb-grid" /><text x={L - 8} y={y(v) + 4} textAnchor="end">{v}</text></g>)}
          {bars.map((b, i) => { let base = 0; const x = L + i * step + (step - bw) / 2; return (
            <g key={b.label} className={at === i ? "is-on" : undefined}>
              {b.parts.map((v, j) => { const from = base; base += v; return v ? <rect key={j} x={x} width={bw} y={y(base)} height={Math.max(1, y(from) - y(base) - (j ? 2 : 0))} rx={bw > 8 ? 2 : 1} className={`${classes[j]}${b.partial ? " is-partial" : ""}`} /> : null; })}
              <rect x={L + i * step} width={step} y={T} height={ih} fill="transparent" onMouseEnter={() => setAt(i)} onClick={() => setAt(i)} />
              {i % every === 0 ? <text x={Math.min(L + i * step + step / 2, w - 28)} y={height - 6} textAnchor="middle">{b.label}</text> : null}
            </g>); })}
        </svg> : <div style={{ height }} />}
        <p className="lb-read" role="status">{at === null ? "Point at a column to read it." : bars[at].read}</p>
      </div>
    </Figure>
  );
}

export type Interval = { id: string; label: string; mid: number | null; low: number; high: number; truth?: number | null; weak?: boolean; none?: string; read: string };
/** An estimate with its interval, one row per area. A row without an estimate says why instead. */
export function Intervals({ label, rows, max, format, line, lineLabel, legend, table, picked, onPick }: { label: string; rows: Interval[]; max?: number; format: (v: number) => string; line?: number; lineLabel?: string; legend?: ReactNode; table: Tab; picked?: string | null; onPick?: (id: string) => void }) {
  const [ref, w] = useWidth(), [at, setAt] = useState<string | null>(null);
  const L = 48, R = 12, T = 24, H = 28, iw = Math.max(0, w - L - R), top = max ?? ticks(Math.max(...rows.map((r) => (r.mid === null ? 0 : Math.max(r.high, r.truth ?? 0)))), 4).at(-1)!, x = (v: number) => L + (Math.min(v, top) / top) * iw, height = T + rows.length * H + 4;
  const xs = max === 1 ? [0, .25, .5, .75, 1] : ticks(top, 4), on = rows.find((r) => r.id === (at ?? picked));
  return (
    <Figure label={label} legend={legend} table={table}>
      <div ref={ref} className="lb-plot is-rows">
        {w ? <div style={{ position: "relative", height }}>
          <svg width={w} height={height} aria-hidden>
            {xs.map((v) => <g key={v}><line x1={x(v)} x2={x(v)} y1={T - 4} y2={height} className="lb-grid" /><text x={x(v)} y={12} textAnchor={v === 0 ? "start" : v === top ? "end" : "middle"}>{format(v)}</text></g>)}
            {line !== undefined ? <line x1={x(line)} x2={x(line)} y1={T - 4} y2={height} className="lb-target" /> : null}
            {rows.map((r, i) => { const cy = T + i * H + H / 2; return r.mid === null ? <text key={r.id} x={L} y={cy + 4} className="is-muted">{r.none}</text> : (
              <g key={r.id} className={r.weak ? "is-weak" : undefined}>
                <line x1={x(r.low)} x2={x(r.high)} y1={cy} y2={cy} className="lb-iv" />
                {r.high > top ? <text x={w - R} y={cy - 6} textAnchor="end">to {format(r.high)}</text> : null}
                <circle cx={x(r.mid)} cy={cy} r={5} className="lb-dot" />
                {r.truth !== undefined && r.truth !== null ? <path d={`M${x(r.truth)} ${cy - 6}l6 6-6 6-6-6z`} className="lb-truth" /> : null}
              </g>); })}
          </svg>
          {rows.map((r, i) => <button key={r.id} type="button" className={`lb-row${picked === r.id ? " is-on" : ""}`} style={{ top: T + i * H, height: H }} aria-pressed={onPick ? picked === r.id : undefined} aria-label={r.read} onMouseEnter={() => setAt(r.id)} onMouseLeave={() => setAt(null)} onFocus={() => setAt(r.id)} onBlur={() => setAt(null)} onClick={() => onPick?.(r.id)}>{r.label}</button>)}
        </div> : <div style={{ height }} />}
        <p className="lb-read">{on ? on.read : lineLabel ?? "Point at a row to read it."}</p>
      </div>
    </Figure>
  );
}

/** What happened, then what is expected, with the band the forecast allows. */
export function Forecast({ label, past, next, table }: { label: string; past: { label: string; value: number }[]; next: { label: string; mean: number; lower: number; upper: number }[]; table: Tab }) {
  const all = [...past.map((p) => `${p.label}: ${p.value.toFixed(0)}, adjusted for missing returns`), ...next.map((p) => `${p.label}: expected ${p.mean.toFixed(0)}, ${Math.max(0, p.lower).toFixed(0)} to ${p.upper.toFixed(0)}`)];
  const [ref, w] = useWidth(), { at, setAt, keys } = useReadout(all.length), height = 220, L = 36, T = 8, B = 24, ih = height - T - B, n = all.length, iw = Math.max(0, w - L - 8);
  const ys = ticks(Math.max(...past.map((p) => p.value), ...next.map((p) => p.upper))), top = ys.at(-1)!, x = (i: number) => L + (i / (n - 1)) * iw, y = (v: number) => T + ih - (Math.max(0, v) / top) * ih, k = past.length, last = past[k - 1];
  const path = (pts: [number, number][]) => pts.map(([a, b], i) => `${i ? "L" : "M"}${a.toFixed(1)} ${b.toFixed(1)}`).join("");
  return (
    <Figure label={label} legend={<><Key className="c-main is-line">Recorded, scaled to full returns</Key><Key className="c-main is-dash">Forecast</Key><Key className="lb-band-k">95% interval</Key></>} table={table}>
      <div ref={ref} className="lb-plot" tabIndex={0} role="group" aria-label={`${label}. Arrow keys read each month.`} onKeyDown={keys} onBlur={() => setAt(null)}>
        {w ? <svg width={w} height={height} aria-hidden onMouseLeave={() => setAt(null)} onMouseMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setAt(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - b.left - L) / iw) * (n - 1))))); }}>
          {ys.map((v) => <g key={v}><line x1={L} x2={w} y1={y(v)} y2={y(v)} className="lb-grid" /><text x={L - 8} y={y(v) + 4} textAnchor="end">{v}</text></g>)}
          <path d={`${path([[x(k - 1), y(last.value)], ...next.map((p, i): [number, number] => [x(k + i), y(p.upper)])])}L${[...next].reverse().map((p, i) => `${x(n - 1 - i)} ${y(p.lower)}`).join("L")}Z`} className="lb-band" />
          <path d={path(past.map((p, i) => [x(i), y(p.value)]))} className="lb-line" />
          <path d={path([[x(k - 1), y(last.value)], ...next.map((p, i): [number, number] => [x(k + i), y(p.mean)])])} className="lb-line is-dash" />
          {at !== null ? <line x1={x(at)} x2={x(at)} y1={T} y2={T + ih} className="lb-cross" /> : null}
          {[0, Math.floor(k / 2), k - 1, n - 1].map((i) => <text key={i} x={x(i)} y={height - 6} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"}>{i < k ? past[i].label : next[i - k].label}</text>)}
        </svg> : <div style={{ height }} />}
        <p className="lb-read" role="status">{at === null ? "Point at a month to read it." : all[at]}</p>
      </div>
    </Figure>
  );
}

/** Two measures of the same areas, with the areas named. */
export function Scatter({ label, points, xLabel, yLabel, table }: { label: string; points: { id: string; x: number; y: number }[]; xLabel: string; yLabel: string; table: Tab }) {
  const [ref, w] = useWidth(), [at, setAt] = useState<string | null>(null), height = 280, L = 36, B = 40, T = 24, iw = Math.max(0, w - L - 16), ih = height - T - B;
  const ys = ticks(Math.max(...points.map((p) => p.y))), top = ys.at(-1)!, x = (v: number) => L + v * iw, y = (v: number) => T + ih - (v / top) * ih, on = points.find((p) => p.id === at);
  /* A name that would sit on another is moved down a line. */
  const placed: { x: number; y: number }[] = [], names = [...points].sort((a, b) => b.y - a.y).map((p) => { const at_ = { x: x(p.x) + 8, y: y(p.y) + 4 }; while (placed.some((q) => Math.abs(q.x - at_.x) < 28 && Math.abs(q.y - at_.y) < 13)) at_.y += 2; placed.push(at_); return { id: p.id, ...at_ }; });
  return (
    <Figure label={label} table={table}>
      <div ref={ref} className="lb-plot">
        {w ? <svg width={w} height={height} aria-hidden onMouseLeave={() => setAt(null)}>
          <text x={0} y={12}>{yLabel}</text>
          {ys.map((v) => <g key={v}><line x1={L} x2={w} y1={y(v)} y2={y(v)} className="lb-grid" /><text x={L - 8} y={y(v) + 4} textAnchor="end">{v}</text></g>)}
          {[0, .25, .5, .75, 1].map((v) => <text key={v} x={x(v)} y={height - 22} textAnchor={v === 1 ? "end" : "middle"}>{Math.round(v * 100)}%</text>)}
          <text x={L + iw / 2} y={height - 4} textAnchor="middle">{xLabel}</text>
          {points.map((p) => <g key={p.id} onMouseEnter={() => setAt(p.id)} onClick={() => setAt(p.id)}><circle cx={x(p.x)} cy={y(p.y)} r={14} fill="transparent" /><circle cx={x(p.x)} cy={y(p.y)} r={5} className="lb-dot" /></g>)}
          {names.map((n) => <text key={n.id} x={n.x} y={n.y} pointerEvents="none">{n.id}</text>)}
        </svg> : <div style={{ height }} />}
        <p className="lb-read">{on ? `${on.id}: coverage ${Math.round(on.x * 100)}%, ${on.y} bites a year per 1,000 dogs.` : "Point at an area to read it."}</p>
      </div>
    </Figure>
  );
}

/** Which returns arrived: a row per area, a column per month. */
export function Matrix({ label, months, rows }: { label: string; months: { id: string; label: string }[]; rows: { id: string; cells: (boolean | null)[] }[] }) {
  return (
    <div className="lb-scroll" tabIndex={0} role="region" aria-label={label}>
      <table className="lb-matrix"><caption className="lb-hide">{label}</caption>
        <thead><tr><th scope="col">Area</th>{months.map((m, i) => <th key={m.id} scope="col"><span className={i % 3 ? "lb-hide" : undefined}>{m.label}</span></th>)}<th scope="col">Missing</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id}><th scope="row">{r.id}</th>{r.cells.map((c, i) => <td key={i}><span className={c === null ? "is-none" : c ? "is-in" : "is-out"} title={`${r.id}, ${months[i].label}: ${c === null ? "not due" : c ? "received" : "missing, bites unknown"}`}><span className="lb-hide">{c === null ? "Not due" : c ? "Received" : "Missing"}</span></span></td>)}<td className="is-num num">{r.cells.filter((c) => c === false).length}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

export type GridCell = { col: number; row: number; className?: string; text?: string; title: string };
/** The study area as its 1 km grid, north up. */
export function GridPlan({ label, cols, rows, cells, points = [], marks = [], table, legend }: { label: string; cols: number; rows: number; cells: GridCell[]; points?: { x: number; y: number; className: string }[]; marks?: { x: number; y: number; label: string }[]; table: Tab; legend?: ReactNode }) {
  const S = 40, [at, setAt] = useState<string | null>(null);
  return (
    <Figure label={label} legend={legend} table={table}>
      <div className="lb-plot">
        <svg viewBox={`0 0 ${cols * S} ${rows * S}`} className="lb-plan" aria-hidden onMouseLeave={() => setAt(null)}>
          {cells.map((c) => <g key={`${c.col},${c.row}`} onMouseEnter={() => setAt(c.title)} onClick={() => setAt(c.title)}><rect x={c.col * S + 1} y={(rows - 1 - c.row) * S + 1} width={S - 2} height={S - 2} rx={2} className={`lb-cell ${c.className ?? ""}`} />{c.text ? <text x={c.col * S + S / 2} y={(rows - 1 - c.row) * S + S / 2 + 4} textAnchor="middle" className={c.className}>{c.text}</text> : null}</g>)}
          {points.map((p, i) => <circle key={i} cx={(p.x / 1000) * S} cy={(rows - p.y / 1000) * S} r={2} className={p.className} />)}
          {marks.map((m) => <g key={m.label}><circle cx={(m.x / 1000) * S} cy={(rows - m.y / 1000) * S} r={16} className="lb-ring" /><text x={Math.max(28, Math.min(cols * S - 28, (m.x / 1000) * S))} y={(rows - m.y / 1000) * S - 20} textAnchor="middle" className="is-strong">{m.label}</text></g>)}
        </svg>
        <p className="lb-read">{at ?? "North is up. Each square is 1 km across."}</p>
      </div>
    </Figure>
  );
}

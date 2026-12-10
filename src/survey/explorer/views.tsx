"use client";

/* The explorer's four views. Each is one figure: a title that says what is
   measured, a line naming the unit, the picture, and a muted note of n.
   They draw from the same filtered rows and report selections upward. */

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown, X } from "lucide-react";
import { HEX_R, HEX_W, MIN_N, RAMP, RAMP_INK, classes, fmt, groupBy, hexCentre, hexPath, int, measure, monthLabel, monthShort, niceMax, rangeLabel, ticks, unitLine, type Agg, type Dataset, type Measure, type Row } from "./data";

function useSize<T extends HTMLElement>(w0: number, h0: number) {
  const ref = useRef<T | null>(null);
  const [size, setSize] = useState({ w: w0, h: h0, ready: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => { const r = el.getBoundingClientRect(); if (r.width > 0) setSize((s) => (Math.abs(s.w - r.width) < 0.5 && Math.abs(s.h - r.height) < 0.5 && s.ready ? s : { w: r.width, h: r.height, ready: true })); };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

export function Fig({ title, sub, note, tools, children, className = "" }: { title: ReactNode; sub: ReactNode; note?: ReactNode; tools?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <figure className={`xp-fig ${className}`}>
      <figcaption className="xp-fig-head">
        <div className="xp-fig-words">
          <p className="xp-fig-title">{title}</p>
          <p className="xp-fig-sub">{sub}</p>
        </div>
        {tools ? <div className="xp-fig-tools">{tools}</div> : null}
      </figcaption>
      {children}
      {note ? <p className="xp-fig-note">{note}</p> : null}
    </figure>
  );
}

export function Calm({ children }: { children: ReactNode }) {
  return <div className="xp-calm"><p>{children}</p></div>;
}

const subject = (m: Measure, ds: Dataset) => (m.kind === "count" ? ds.records[0].toUpperCase() + ds.records.slice(1) : m.label);
const additive = (m: Measure) => m.kind === "count" || m.kind === "sum";
const source = (ds: Dataset) => (ds.kind === "demo" ? "Demo data." : "Your file, read in this page.");
const ord = (n: number) => { const s = n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"; return `${n}${s}`; };
/** The value with its unit, for a sentence or a tooltip. */
const said = (v: number | null, m: Measure, ds: Dataset) => (v == null ? "too few to show" : m.kind === "count" ? `${fmt(v, m)} ${ds.records}` : m.kind === "sum" ? `${fmt(v, m)} ${m.unit}` : fmt(v, m));

/* ── Map ─────────────────────────────────────────────────────────────── */

export function MapView({ ds, rows, m, area, onArea, period, compact }: { ds: Dataset; rows: Row[]; m: Measure; area: string | null; onArea: (id: string | null) => void; period: string; compact?: boolean }) {
  const [ref, size] = useSize<HTMLDivElement>(640, 380);
  const [tip, setTip] = useState<string | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const nodes = useRef(new Map<string, SVGGElement>());
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  const geo = useMemo(() => {
    const pts = ds.areas.map((a) => ({ a, c: hexCentre(a.col, a.row) }));
    const xs = pts.map((p) => p.c[0]), ys = pts.map((p) => p.c[1]);
    const x0 = Math.min(...xs) - HEX_W / 2, x1 = Math.max(...xs) + HEX_W / 2, y0 = Math.min(...ys) - HEX_R, y1 = Math.max(...ys) + HEX_R;
    return { pts, x0, y0, bw: x1 - x0, bh: y1 - y0 };
  }, [ds.areas]);
  const aggs = useMemo(() => new Map(groupBy(rows, "_a", m, ds.areas.map((a) => a.id)).map((g) => [g.key, g])), [rows, m, ds.areas]);
  const cls = useMemo(() => classes([...aggs.values()].map((g) => g.v), m), [aggs, m]);
  const all = useMemo(() => measure(rows, m), [rows, m]);
  const ranked = useMemo(() => [...aggs.values()].filter((g) => g.v != null).sort((p, q) => q.v! - p.v!), [aggs]);

  if (!ds.areas.length) return <Calm>This file has no area column and no latitude and longitude, so there is nothing to place on a map. The chart and the table show every row.</Calm>;

  const pad = compact ? 12 : 18;
  const s = Math.min((size.w - pad * 2) / geo.bw, (size.h - pad * 2) / geo.bh, 1.9);
  const ox = (size.w - geo.bw * s) / 2 - geo.x0 * s, oy = (size.h - geo.bh * s) / 2 - geo.y0 * s;
  const tf = `translate(${ox.toFixed(1)} ${oy.toFixed(1)}) scale(${s.toFixed(4)})`;
  const tab = cursor && aggs.has(cursor) ? cursor : area && aggs.has(area) ? area : ds.areas[0].id;

  const onKey = (e: KeyboardEvent<SVGGElement>, id: string) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onArea(area === id ? null : id); return; }
    if (e.key === "Escape" && area) { onArea(null); return; }
    const dir = e.key === "ArrowLeft" ? [-1, 0] : e.key === "ArrowRight" ? [1, 0] : e.key === "ArrowUp" ? [0, -1] : e.key === "ArrowDown" ? [0, 1] : null;
    if (!dir) return;
    e.preventDefault();
    const here = geo.pts.find((p) => p.a.id === id)!.c;
    let best: string | null = null, bd = Infinity;
    for (const p of geo.pts) {
      if (p.a.id === id) continue;
      const dx = p.c[0] - here[0], dy = p.c[1] - here[1], d = Math.hypot(dx, dy);
      if ((dx * dir[0] + dy * dir[1]) / d < 0.45) continue;
      if (d < bd) { bd = d; best = p.a.id; }
    }
    if (best) { setCursor(best); nodes.current.get(best)?.focus(); }
  };

  const tipAgg = tip ? aggs.get(tip) : null;
  const tipPt = tip ? geo.pts.find((p) => p.a.id === tip) : null;
  const tipFlip = tipPt ? (tipPt.c[1] - HEX_R) * s + oy < 76 : false;
  const label = Math.max(9, Math.min(13, 12 * s)) / s;
  const describe = (g: Agg | undefined) => (!g || g.n === 0 ? `no ${ds.records}` : g.v == null ? `too few ${ds.records} to show, n = ${g.n}` : `${said(g.v, m, ds)}${m.kind === "count" ? "" : `, n = ${int(g.n)}`}`);
  const anyThin = [...aggs.values()].some((g) => g.n > 0 && g.v == null);
  const anyEmpty = [...aggs.values()].some((g) => g.n === 0);

  // the side readout follows the pointer or focus, and rests on the selection
  const focus = tip ?? area;
  const fAgg = focus ? aggs.get(focus) : null;
  const fRank = focus ? ranked.findIndex((g) => g.key === focus) + 1 : 0;
  const additive = m.kind === "count" || m.kind === "sum";
  const avg = ranked.length ? ranked.reduce((t, g) => t + g.v!, 0) / ranked.length : null;
  const mark = additive ? avg : all.v;
  const span = cls.edges[5] - cls.edges[0] || 1;
  const at = (v: number) => `${Math.max(0, Math.min(100, ((v - cls.edges[0]) / span) * 100))}%`;

  const legend = (
    <div className="xp-legend" role="group" aria-label={`Legend: ${m.label}, ${unitLine(m, ds)}`}>
      <p className="xp-legend-t">{m.label}<span>{unitLine(m, ds)}</span></p>
      <div className="xp-legend-r" aria-hidden>
        {RAMP.map((c, i) => <span key={c} style={{ background: c }}><i>{fmt(cls.edges[i], m, false)}</i>{i === 4 ? <i className="is-end">{fmt(cls.edges[5], m, false)}</i> : null}</span>)}
      </div>
      <p className="xp-vh">{`Five classes from ${fmt(cls.edges[0], m)} to ${fmt(cls.edges[5], m)}, light to dark.`}</p>
      {anyThin || anyEmpty ? (
        <ul className="xp-legend-x">
          {anyThin ? <li><span className="is-hatch" aria-hidden />Fewer than {MIN_N} {ds.records}</li> : null}
          {anyEmpty ? <li><span className="is-empty" aria-hidden />No {ds.records}</li> : null}
        </ul>
      ) : null}
    </div>
  );

  return (
    <Fig className="xp-fig-map" title={`${subject(m, ds)} by ${ds.noun}`} sub={<>{m.axis}<span aria-hidden> · </span>{period}</>}>
      <div className="xp-mapwrap" data-compact={compact || undefined}>
        <div className="xp-map" ref={ref}>
          {ds.ground ? (
            <svg className="xp-ground" width={size.w} height={size.h} aria-hidden focusable="false" style={{ opacity: size.ready ? 1 : 0 }}>
              <defs>
                {/* a watercolour edge: the built-up footprint and the river bleed a little into the paper */}
                <filter id={`${uid}-wc`} x="-10%" y="-10%" width="120%" height="120%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="7" />
                  <feDisplacementMap in="SourceGraphic" scale="14" xChannelSelector="R" yChannelSelector="G" />
                  <feGaussianBlur stdDeviation="1" />
                </filter>
                <filter id={`${uid}-rv`} x="-10%" y="-10%" width="120%" height="120%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="3" />
                  <feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="R" yChannelSelector="G" />
                  <feGaussianBlur stdDeviation="0.6" />
                </filter>
              </defs>
              <g transform={tf}>
                <g className="xp-built" filter={`url(#${uid}-wc)`}>{geo.pts.map(({ a, c }) => <circle key={a.id} cx={c[0]} cy={c[1]} r={HEX_R * 1.42} />)}</g>
                <path className="xp-road" d="M-400 236C-180 222 20 214 150 196S420 128 560 112 820 96 1000 84M214 -300C222 -120 232 40 246 150S300 360 318 640" />
                <path className="xp-river" filter={`url(#${uid}-rv)`} d="M-400 -40C-200 -10 -60 60 60 96S250 150 330 176 470 250 600 262 860 300 1000 330" />
              </g>
            </svg>
          ) : null}
          <svg className="xp-plate" width={size.w} height={size.h} role="group" aria-label={`Map of ${ds.areas.length} ${ds.nouns}, shaded by ${m.label.toLowerCase()}. Arrow keys move between ${ds.nouns}. Enter selects one and filters the other views.`} style={{ opacity: size.ready ? 1 : 0 }}>
            <defs>
              <pattern id={`${uid}-h`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#f3efe3" /><line x1="0" y1="0" x2="0" y2="6" stroke="rgba(17,36,63,0.32)" strokeWidth="1.4" /></pattern>
            </defs>
            <g transform={tf}>
              {geo.pts.map(({ a, c }) => {
                const g = aggs.get(a.id);
                const k = g && g.v != null && g.n > 0 ? cls.of(g.v) : -1;
                const on = area === a.id;
                return (
                  <g key={a.id} ref={(el) => { if (el) nodes.current.set(a.id, el); else nodes.current.delete(a.id); }} className="xp-hex" data-on={on || undefined} data-tip={tip === a.id || undefined} role="button" tabIndex={a.id === tab ? 0 : -1} aria-pressed={on}
                    aria-label={`${a.id}: ${describe(g)}`}
                    onClick={() => { setCursor(a.id); onArea(on ? null : a.id); }} onKeyDown={(e) => onKey(e, a.id)}
                    onPointerEnter={(e) => { if (e.pointerType === "mouse") setTip(a.id); }} onPointerLeave={() => setTip((t) => (t === a.id ? null : t))} onFocus={() => { setTip(a.id); setCursor(a.id); }} onBlur={() => setTip((t) => (t === a.id ? null : t))}>
                    <path className="xp-hex-ring" d={hexPath(c[0], c[1], HEX_R + 1.5, 9)} />
                    <path className="xp-hex-fill" d={hexPath(c[0], c[1], HEX_R - 2.4)} fill={k >= 0 ? RAMP[k] : g && g.n > 0 ? `url(#${uid}-h)` : "#ece7d9"} strokeDasharray={g && g.n === 0 ? "3 4" : undefined} />
                    <text x={c[0]} y={c[1]} dy="0.36em" textAnchor="middle" fontSize={label.toFixed(2)} fill={k >= 0 ? RAMP_INK[k] : "#3b4a60"}>{a.short}</text>
                  </g>
                );
              })}
              {area ? (() => { const p = geo.pts.find((q) => q.a.id === area); return p ? <path aria-hidden className="xp-hex-sel" d={hexPath(p.c[0], p.c[1], HEX_R - 0.6, 8)} /> : null; })() : null}
            </g>
          </svg>
          {tipPt && size.ready ? (
            <div className="xp-tip" role="presentation" data-flip={tipFlip || undefined} style={{ left: Math.max(70, Math.min(size.w - 70, tipPt.c[0] * s + ox)), top: tipFlip ? (tipPt.c[1] + HEX_R) * s + oy + 6 : (tipPt.c[1] - HEX_R) * s + oy - 6 }}>
              <b>{tipPt.a.id}</b>
              <span className="xp-tip-v">{!tipAgg || tipAgg.n === 0 ? `No ${ds.records}` : tipAgg.v == null ? "Too few to show" : fmt(tipAgg.v, m)}{tipAgg && tipAgg.v != null && (m.kind === "count" || m.kind === "sum") ? <i> {m.kind === "count" ? ds.records : m.unit}</i> : null}</span>
              {m.kind !== "count" && tipAgg && tipAgg.n > 0 ? <span className="xp-tip-n">n = {int(tipAgg.n)}</span> : null}
            </div>
          ) : null}
        </div>

        {compact ? <div className="xp-map-foot">{legend}</div> : (
          <div className="xp-aside">
            {legend}
            <div className="xp-read" data-sel={(focus && focus === area) || undefined}>
              <p className="xp-read-k">{focus ?? `All ${ds.areas.length} ${ds.nouns}`}{focus && focus === area ? <span>Selected</span> : null}</p>
              <p className="xp-read-v">
                {(() => { const v = focus ? fAgg?.v ?? null : all.v; const n = focus ? fAgg?.n ?? 0 : all.n; return n === 0 ? `No ${ds.records}` : v == null ? "Too few to show" : <>{fmt(v, m)}{m.kind === "count" || m.kind === "sum" ? <i>{m.kind === "count" ? ds.records : m.unit}</i> : null}</>; })()}
              </p>
              <p className="xp-read-n">
                {additive
                  ? <>{focus && fRank ? `${ord(fRank)} of ${ranked.length} · ` : ""}{avg != null ? `average ${fmt(avg, m)} per ${ds.noun}` : null}</>
                  : focus ? <>n = {int(fAgg?.n ?? 0)}{fRank ? <> · {ord(fRank)} of {ranked.length}</> : null}</> : <>n = {int(all.n)} {ds.records}</>}
              </p>
              {ranked.length > 1 ? (
                <div className="xp-strip" aria-hidden>
                  <span className="xp-strip-l" />
                  {ranked.map((g) => <i key={g.key} style={{ left: at(g.v!) }} data-on={g.key === focus || undefined} />)}
                  {mark != null ? <b style={{ left: at(mark) }}><em>{additive ? "Average" : "All"}</em></b> : null}
                </div>
              ) : null}
              {area ? (
                <button type="button" className="xp-chip is-on" onClick={() => onArea(null)}><X size={13} aria-hidden />Clear {area}</button>
              ) : (
                <p className="xp-read-hint">{focus ? `${focus} against all ${ds.nouns}. Select it to filter the chart, timeline and table.` : `Point to a ${ds.noun} to compare it with the rest. Selecting one filters the chart, timeline and table.`}</p>
              )}
            </div>
            <p className="xp-map-note">{ds.mapNote ?? "Invented geography. No real place is shown."}</p>
          </div>
        )}
      </div>
    </Fig>
  );
}

/* ── Chart ───────────────────────────────────────────────────────────── */

export type ByOption = { key: string; label: string; order?: string[] };

export function ChartView({ ds, rows, m, by, bys, setBy, selected, onPick, period, compact, narrow }: { ds: Dataset; rows: Row[]; m: Measure; by: ByOption | null; bys: ByOption[]; setBy: (k: string) => void; selected: string | null; onPick: (key: string) => void; period: string; compact?: boolean; narrow?: boolean }) {
  const [ref, size] = useSize<HTMLDivElement>(600, 320);
  const [more, setMore] = useState(false);
  const data = useMemo(() => {
    if (!by) return [];
    if (by.order) return groupBy(rows, by.key, m, by.order);
    const keys = by.key === "_a" && ds.areas.length ? ds.areas.map((a) => a.id) : undefined;
    return groupBy(rows, by.key, m, keys).sort((a, b) => (b.v ?? -1) - (a.v ?? -1) || b.n - a.n || a.key.localeCompare(b.key, "en", { numeric: true }));
  }, [rows, by, m, ds.areas]);
  if (!by) return <Calm>This file has no column of categories or areas to group by. The table shows every row.</Calm>;

  const cap = by.order ? 30 : compact ? 8 : narrow ? (more ? 30 : 10) : 20;
  const shown = data.slice(0, cap);
  // on a fixed stage the rows share the height; in a flowing column each row is a full touch target
  const fixed = !narrow || !!compact;
  // never under 24px, the smallest target WCAG 2.2 allows; past that the bars scroll under a pinned axis
  const rowH = fixed ? Math.max(24, Math.min(40, (size.h - 42) / Math.max(1, shown.length))) : 44;
  const top = Math.max(0, ...shown.map((d) => d.v ?? 0));
  const max = m.kind === "share" ? Math.min(100, niceMax(top)) : niceMax(top);
  const tk = ticks(max, narrow || compact ? 3 : 5).filter((t) => !additive(m) || Number.isInteger(t));
  const n = rows.length;
  const longest = Math.min(narrow ? 12 : 24, Math.max(5, ...shown.map((d) => d.key.length)));
  const style = { "--xp-lab": `${longest * 0.6 + 0.6}em`, "--xp-row": `${rowH.toFixed(1)}px`, "--xp-thick": `${Math.round(Math.min(20, Math.max(9, rowH * 0.6)))}px` } as CSSProperties;
  const x = (v: number) => `calc((100% - var(--xp-val)) * ${Math.max(0, v) / max})`;

  return (
    <Fig className="xp-fig-chart" title={`${subject(m, ds)} by ${by.label.toLowerCase()}`} sub={<>{m.axis}<span aria-hidden> · </span>{period}</>}
      tools={bys.length > 1 && !compact ? (
        <div className="xp-seg is-sm" role="group" aria-label="Group bars by">
          {bys.map((b) => <button key={b.key} type="button" aria-pressed={b.key === by.key} onClick={() => setBy(b.key)}>{b.label}</button>)}
        </div>
      ) : null}
      note={<>n = {int(n)} {ds.records}{data.length > shown.length ? `. ${shown.length} of ${data.length} shown, highest first` : ""}{by.order ? ". Ranges include their lower end" : ""}{m.kind === "share" || m.kind === "mean" ? `. Groups under ${MIN_N} are not drawn` : ""}. {source(ds)}</>}>
      <div className="xp-bars" style={style} data-fixed={fixed || undefined}>
        <div className="xp-plot" ref={ref}>
          <div className="xp-plot-in">
          <div className="xp-grid" aria-hidden>
            {tk.map((t) => <span key={t} style={{ left: x(t) }} data-zero={t === 0 || undefined} />)}
          </div>
          <ol aria-label={`${subject(m, ds)} by ${by.label.toLowerCase()}`}>
            {shown.map((d) => {
              const on = selected === d.key;
              return (
                <li key={d.key}>
                  <button type="button" className="xp-bar" aria-pressed={on} onClick={() => onPick(d.key)} aria-label={`${d.key}: ${d.n === 0 ? `no ${ds.records}` : d.v == null ? `too few to show, n = ${d.n}` : `${said(d.v, m, ds)}${m.kind === "count" ? "" : `, n = ${int(d.n)}`}`}`}>
                    <span className="xp-bar-l">{d.key}</span>
                    <span className="xp-bar-t">
                      {d.v != null ? <><i className="xp-bar-f" style={{ width: x(d.v) }} /><b>{fmt(d.v, m)}</b></> : <em>{d.n === 0 ? "none" : `n = ${d.n}`}</em>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          </div>
          <div className="xp-xaxis" aria-hidden>
            <div className="xp-xaxis-ticks">{tk.map((t) => <i key={t} style={{ left: x(t) }}>{fmt(t, m, false)}</i>)}</div>
            <p className="xp-axis-t">{m.axis}</p>
          </div>
        </div>
      </div>
      {narrow && !compact && !by.order && data.length > 10 ? (
        <button type="button" className="xp-more" aria-expanded={more} onClick={() => setMore((v) => !v)}>{more ? "Show the top 10" : `Show all ${Math.min(30, data.length)}`}</button>
      ) : null}
    </Fig>
  );
}

/* ── Timeline ────────────────────────────────────────────────────────── */

export function TimelineView({ ds, rows, m, range, setRange, narrow }: { ds: Dataset; rows: Row[]; m: Measure; range: [number, number] | null; setRange: (r: [number, number] | null) => void; narrow?: boolean }) {
  const [ref, size] = useSize<HTMLDivElement>(640, 260);
  const [hover, setHover] = useState<number | null>(null);
  const drag = useRef<number | null>(null);
  const N = ds.months.length;
  const series = useMemo(() => {
    const buckets: Row[][] = ds.months.map(() => []);
    const base = ds.months[0];
    for (const r of rows) { const i = r._m - base; if (i >= 0 && i < buckets.length) buckets[i].push(r); }
    return buckets.map((b) => measure(b, m));
  }, [rows, m, ds.months]);
  if (N < 2) return <Calm>{ds.kind === "file" ? "This file has no date column we could read, so there is no timeline. Dates like 2026-03-14 or 14/03/2026 are recognised." : "There are no dates to draw."}</Calm>;

  const [a, b] = range ?? [0, N - 1];
  const W = size.w, H = size.h;
  const top = Math.max(0, ...series.map((p) => p.v ?? 0));
  const max = m.kind === "share" ? Math.min(100, niceMax(top)) : niceMax(top);
  const yt = ticks(max, H < 200 ? 3 : 4).filter((t) => !additive(m) || Number.isInteger(t));
  const ml = 14 + 7 * Math.max(...yt.map((t) => fmt(t, m, false).length)), mr = 8, mt = 12, mb = 34;
  const band = (W - ml - mr) / N;
  const x = (i: number) => ml + band * (i + 0.5);
  const y = (v: number) => mt + (H - mt - mb) * (1 - v / max);
  const line = m.kind === "share" || m.kind === "mean";
  const every = band < 22 ? 6 : band < 34 ? 3 : band < 60 ? 2 : 1;
  const inWin = (i: number) => i >= a && i <= b;
  const at = (e: RPointerEvent<SVGSVGElement>) => { const r = e.currentTarget.getBoundingClientRect(); return Math.max(0, Math.min(N - 1, Math.floor((e.clientX - r.left - ml) / band))); };
  const set = (i: number, j: number) => { const lo = Math.min(i, j), hi = Math.max(i, j); setRange(lo === 0 && hi === N - 1 ? null : [lo, hi]); };
  let path = "", pen = false;
  if (line) series.forEach((p, i) => { if (p.v == null) { pen = false; return; } path += `${pen ? "L" : "M"}${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`; pen = true; });
  const inside = rows.reduce((k, r) => k + (r._m >= ds.months[a] && r._m <= ds.months[b] ? 1 : 0), 0);
  const thumb = narrow ? 28 : 22;
  const hp = hover != null ? series[hover] : null;
  const thin = line && series.filter((p) => p.v != null).length < 2;

  return (
    <Fig className="xp-fig-time" title={`${subject(m, ds)} by month`} sub={<>{m.axis}<span aria-hidden> · </span>{rangeLabel(ds.months[0], ds.months[N - 1])}</>}
      tools={range ? <button type="button" className="xp-chip is-on" onClick={() => setRange(null)}><X size={13} aria-hidden />Whole period</button> : null}
      note={<>n = {int(inside)} of {int(rows.length)} {ds.records} in the window{line ? `. Months under ${MIN_N} are not drawn` : ""}. {source(ds)}</>}>
      <div className="xp-time">
        <div className="xp-time-plot" ref={ref}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${m.label} for each of ${N} months, ${rangeLabel(ds.months[0], ds.months[N - 1])}. Window: ${rangeLabel(ds.months[a], ds.months[b])}. Use the two sliders below to change it.`} style={{ opacity: size.ready ? 1 : 0 }}
            onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = at(e); }}
            onPointerMove={(e) => { const i = at(e); if (drag.current != null) set(drag.current, i); if (e.pointerType === "mouse") setHover(i); }}
            onPointerUp={(e) => { if (drag.current != null && at(e) === drag.current) set(drag.current, drag.current); drag.current = null; }}
            onPointerCancel={() => { drag.current = null; }} onPointerLeave={() => setHover(null)}>
            {range ? <rect className="xp-win" x={ml + band * a} y={mt - 6} width={band * (b - a + 1)} height={H - mt - mb + 6} rx="4" /> : null}
            {yt.map((t) => <g key={t}><line className="xp-rule" x1={ml} x2={W - mr} y1={y(t)} y2={y(t)} data-zero={t === 0 || undefined} /><text className="xp-tick" x={ml - 8} y={y(t)} dy="0.32em" textAnchor="end">{fmt(t, m, false)}</text></g>)}
            {hover != null ? <line className="xp-guide" x1={x(hover)} x2={x(hover)} y1={mt - 6} y2={H - mb} /> : null}
            {line ? (
              <>
                <path className="xp-line" d={path} />
                {series.map((p, i) => (p.v == null ? null : <circle key={i} className="xp-dot" data-out={!inWin(i) || undefined} data-hover={hover === i || undefined} cx={x(i)} cy={y(p.v)} r={Math.max(2.5, Math.min(4.5, band * 0.2))} />))}
              </>
            ) : series.map((p, i) => { const h = Math.max(p.v ? 1.5 : 0, y(0) - y(p.v ?? 0)); const bw = Math.max(2, Math.min(band - 3, band * 0.7)); return <rect key={i} className="xp-col" data-out={!inWin(i) || undefined} data-hover={hover === i || undefined} x={x(i) - bw / 2} y={y(0) - h} width={bw} height={h} rx={Math.min(2.5, bw / 3)} />; })}
            {ds.months.map((o, i) => (i % every === 0 ? <text key={o} className="xp-tick" x={x(i)} y={H - mb + 16} textAnchor="middle">{monthShort(o)}{o % 12 === 0 || i === 0 ? <tspan className="xp-tick-y" x={x(i)} dy="13">{Math.floor(o / 12)}</tspan> : null}</text> : null))}
            {range ? <>
              <line className="xp-edge" x1={ml + band * a} x2={ml + band * a} y1={mt - 6} y2={H - mb} />
              <line className="xp-edge" x1={ml + band * (b + 1)} x2={ml + band * (b + 1)} y1={mt - 6} y2={H - mb} />
            </> : null}
          </svg>
          {thin ? <p className="xp-time-thin">{`Too few ${ds.records} in each month to show ${m.kind === "share" ? "a share" : "a mean"} (at least ${MIN_N} are needed). Widen the filters, or choose ${ds.measures.find((x) => x.kind === "count")?.label ?? "a count"} as the measure.`}</p> : null}
          {hover != null && size.ready ? (
            <div className="xp-tip" role="presentation" data-flip={(hp?.v != null ? y(hp.v) : H) < 70 || undefined} style={{ left: Math.max(70, Math.min(W - 70, x(hover))), top: hp?.v != null && y(hp.v) >= 70 ? y(hp.v) - 10 : mt + 4 }}>
              <b>{monthLabel(ds.months[hover])}</b>
              <span className="xp-tip-v">{hp && hp.n ? (hp.v == null ? "Too few to show" : fmt(hp.v, m)) : `No ${ds.records}`}{hp?.v != null && (m.kind === "count" || m.kind === "sum") ? <i> {m.kind === "count" ? ds.records : m.unit}</i> : null}</span>
              {m.kind !== "count" && hp && hp.n ? <span className="xp-tip-n">n = {int(hp.n)}</span> : null}
            </div>
          ) : null}
        </div>
        <div className="xp-range" style={{ marginLeft: Math.max(0, x(0) - thumb / 2), width: Math.max(60, x(N - 1) - x(0) + thumb), "--xp-thumb": `${thumb}px` } as CSSProperties}>
          <span className="xp-range-track" aria-hidden><i style={{ left: `calc(${thumb / 2}px + (100% - ${thumb}px) * ${a / (N - 1)})`, width: `calc((100% - ${thumb}px) * ${(b - a) / (N - 1)})` }} /></span>
          <input type="range" min={0} max={N - 1} step={1} value={a} aria-label="Window start" aria-valuetext={monthLabel(ds.months[a])} onChange={(e) => set(Math.min(+e.target.value, b), b)} />
          <input type="range" min={0} max={N - 1} step={1} value={b} aria-label="Window end" aria-valuetext={monthLabel(ds.months[b])} onChange={(e) => set(a, Math.max(+e.target.value, a))} />
        </div>
        <table className="xp-vh">
          <caption>{`${m.label} by month`}</caption>
          <thead><tr><th scope="col">Month</th><th scope="col">{m.label}</th><th scope="col">n</th></tr></thead>
          <tbody>{series.map((p, i) => <tr key={i}><th scope="row">{monthLabel(ds.months[i])}</th><td>{p.v == null ? (p.n ? "too few to show" : "none") : fmt(p.v, m)}</td><td>{p.n}</td></tr>)}</tbody>
        </table>
        <p className="xp-range-read"><span>Window</span>{rangeLabel(ds.months[a], ds.months[b])}{range ? null : <em> · whole period</em>}</p>
      </div>
    </Fig>
  );
}

/* ── Table ───────────────────────────────────────────────────────────── */

const CAP = 200;
const TYPE_NAME: Record<string, string> = { id: "code", date: "date", number: "number", category: "category", area: "area", text: "text", lat: "latitude", lng: "longitude" };
const collate = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

export function TableView({ ds, rows, total, tableId }: { ds: Dataset; rows: Row[]; total: number; tableId: string }) {
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const sorted = useMemo(() => {
    if (!sort) return rows;
    const { key, dir } = sort;
    return [...rows].sort((p, q) => { const a = p[key], b = q[key]; if (a == null) return b == null ? 0 : 1; if (b == null) return -1; return dir * (typeof a === "number" && typeof b === "number" ? a - b : collate.compare(String(a), String(b))); });
  }, [rows, sort]);
  const shown = sorted.slice(0, CAP);
  const one = ds.records.replace(/s$/, "");
  const sortedBy = sort ? ds.fields.find((f) => f.key === sort.key)?.label : null;
  return (
    <Fig className="xp-fig-table" title={`${int(rows.length)} ${rows.length === 1 ? one : ds.records}`} sub={<>{rows.length === total ? `Every ${one} in the dataset` : `Filtered from ${int(total)}`}<span aria-hidden> · </span>{sortedBy ? `sorted by ${sortedBy.toLowerCase()}, ${sort!.dir === 1 ? "ascending" : "descending"}` : "select a column heading to sort"}</>}
      note={<>{rows.length > CAP ? `Showing the first ${CAP} of ${int(rows.length)}. Filter to narrow. ` : ""}{ds.kind === "demo" ? "Demo data. No real animals, people or places." : "Your file, held in this page only."}</>}>
      <div className="xp-table" role="region" aria-labelledby={`${tableId}-cap`} tabIndex={0}>
        <table>
          <caption id={`${tableId}-cap`} className="xp-vh">{`${ds.name}: ${int(rows.length)} ${ds.records}${rows.length > CAP ? `, first ${CAP} shown` : ""}. The table scrolls inside this region.`}</caption>
          <thead>
            <tr>
              {ds.fields.map((f) => {
                const dir = sort?.key === f.key ? sort.dir : 0;
                const num = f.type === "number" || f.type === "lat" || f.type === "lng";
                return (
                  <th key={f.key} scope="col" aria-sort={dir === 1 ? "ascending" : dir === -1 ? "descending" : undefined} data-num={num || undefined}>
                    <button type="button" onClick={() => setSort(dir === 1 ? { key: f.key, dir: -1 } : dir === -1 ? null : { key: f.key, dir: 1 })}>
                      <span><b>{f.label}</b><i>{TYPE_NAME[f.type]}{f.unit ? `, ${f.unit}` : ""}</i></span>
                      {dir === 1 ? <ArrowUp size={13} aria-hidden /> : dir === -1 ? <ArrowDown size={13} aria-hidden /> : <ChevronsUpDown size={13} aria-hidden className="is-idle" />}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {shown.map((r, i) => (
              <tr key={i}>
                {ds.fields.map((f) => { const v = r[f.key]; return <td key={f.key} data-t={f.type}>{v == null ? <span className="xp-nil"><span aria-hidden>–</span><span className="xp-vh">empty</span></span> : String(v)}</td>; })}
              </tr>
            ))}
            {!shown.length ? <tr><td colSpan={ds.fields.length} className="xp-none">Nothing matches these filters. Reset them to see every {one}.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </Fig>
  );
}

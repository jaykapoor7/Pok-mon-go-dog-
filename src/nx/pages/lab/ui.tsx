"use client";

import Link from "next/link";
import { useId, useMemo, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight, FlaskConical, X } from "lucide-react";
import { pct } from "@/research/analysis";
import { KINDS, type Kind } from "@/research/kinds";
import type { Finding } from "@/research/findings";
import { LAB_HOME } from "../../nav";
import { Shell } from "../../Shell";
import { Proof } from "./Proof";
import { useLab } from "./data";

/* The parts every research section is made of: its heading, a figure with its range, a block with a way to its method,
   and a table that sorts and shows six rows until asked for more. */

/** Says what sort of number something is. Every figure, chart and column of numbers carries one. */
export const Tag = ({ kind }: { kind: Kind }) => <span className={`lb-tag is-${kind}`}>{KINDS[kind].tag}</span>;
export function Page({ title, lead, kinds, filters, children }: { title: string; lead?: ReactNode; kinds?: boolean; /** Its figures follow the area and dates. */ filters?: boolean; children: ReactNode }) {
  return (
    <Shell ws="research" crumb={["Research workspace", title]}>
      <header className="lb-top"><div>
      <div className="lb-head"><h1 className="nx-h1">{title}</h1><span className="lb-sim">Simulated data</span></div>
      {lead ? <p className="lb-lead">{lead}</p> : null}
      {kinds ? <details className="lb-kinds-k"><summary>How to read the labels</summary><dl>{(Object.keys(KINDS) as Kind[]).map((k) => <div key={k}><dt><Tag kind={k} /></dt><dd>{KINDS[k].means}</dd></div>)}</dl></details> : null}
      </div>{filters ? <Filters /> : null}</header>
      {children}
    </Shell>
  );
}

function Filters() {
  const l = useLab();
  return (
    <div className="lb-filters" role="group" aria-label="Filters">
      <label><span>Area</span><select value={l.area ?? ""} onChange={(e) => l.setArea(e.target.value || null)}><option value="">All {l.d.areas.length} areas</option>{l.d.areas.map((a) => <option key={a.code} value={a.code}>{a.code}</option>)}</select></label>
      <label><span>From</span><input type="date" value={l.from} min={l.d.from} max={l.d.asOf} onChange={(e) => { if (e.target.value) l.setDates(e.target.value, l.to); }} /></label>
      <label><span>To</span><input type="date" value={l.to} min={l.d.from} max={l.d.asOf} onChange={(e) => { if (e.target.value) l.setDates(l.from, e.target.value); }} /></label>
      {l.filtered ? <button type="button" className="lb-clear" onClick={l.reset}><X size={14} aria-hidden />Clear filters</button> : null}
    </div>
  );
}

/** A link to how something was worked out. */
export function Method({ id, children = "Method and limits" }: { id: string; children?: ReactNode }) {
  return <Link href={`${LAB_HOME}/methods?model=${id}`} className="lb-method"><FlaskConical size={14} aria-hidden />{children}</Link>;
}
export function Block({ title, kind, note, method, methodLabel, action, id, children }: { title: string; kind?: Kind | readonly Kind[]; note?: ReactNode; method?: string; methodLabel?: string; action?: ReactNode; id?: string; children: ReactNode }) {
  const h = useId();
  return (
    <section className="lb-block" aria-labelledby={h} id={id}>
      <div className="lb-block-h"><h2 id={h}>{title}</h2>{kind ? <span className="lb-tags">{[kind].flat().map((k) => <Tag key={k} kind={k as Kind} />)}</span> : null}{action}{method ? <Method id={method}>{methodLabel}</Method> : null}</div>
      {note ? <p className="lb-note">{note}</p> : null}
      {children}
    </section>
  );
}

/** What the figures mean: the finding, why, how sure it is, and what could be done. */
export function Findings({ items, note }: { items: Finding[]; note?: ReactNode }) {
  if (!items.length) return null;
  return (
    <Block title="What this shows" note={note}>
      <ol className="lb-finds">{items.map((f) => <li key={f.id}><div><h3>{f.say}</h3><p>{f.why}</p></div><Proof p={f.proof} /><dl><div><dt>How sure</dt><dd>{f.sure}</dd></div><div><dt>What to do</dt><dd>{f.act}</dd></div></dl></li>)}</ol>
    </Block>
  );
}

/** How much of something is known: a share of what was due, or an estimate with its interval and a target. */
export type Gauge = { at: number; low?: number; high?: number; mark?: number };
export type Figure = { label: string; kind: Kind; value: ReactNode; range?: ReactNode; gauge?: Gauge; sub?: ReactNode };
const Bar = ({ g }: { g: Gauge }) => { const x = (v: number) => pct(v, 1); return <span className="lb-gauge" aria-hidden>{g.low !== undefined && g.high !== undefined ? <><i className="is-range" style={{ left: x(g.low), width: x(g.high - g.low) }} /><i className="is-dot" style={{ left: x(g.at) }} /></> : <i style={{ width: x(g.at) }} />}{g.mark !== undefined ? <u style={{ left: x(g.mark) }} /> : null}</span>; };
export function Figures({ items }: { items: Figure[] }) {
  return <dl className="lb-figs">{items.map((f) => <div key={f.label}><dt>{f.label}<Tag kind={f.kind} /></dt><dd><div><b className="num">{f.value}</b>{f.range ? <span className="num">{f.range}</span> : null}</div>{f.gauge ? <Bar g={f.gauge} /> : null}{f.sub ? <small>{f.sub}</small> : null}</dd></div>)}</dl>;
}

export function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void }) {
  return <div className="lb-choice" role="group" aria-label={label}>{options.map(([v, t]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>{t}</button>)}</div>;
}

export function External({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" className="lb-ext">{children}<ArrowUpRight size={12} aria-hidden /><span className="lb-hide">, opens in a new tab</span></a>;
}

export type Column<T> = {
  key: string; label: string; num?: boolean; kind?: Kind; cell: (r: T) => ReactNode;
  /** What to sort by. Null sorts last either way: unknown is not small. */
  sort?: (r: T) => number | string | null;
};
export function DataTable<T>({ caption, columns, rows, id, cap = 6, start, onPick, picked }: { caption: string; columns: Column<T>[]; rows: T[]; id: (r: T) => string; cap?: number; start?: { key: string; down: boolean }; onPick?: (r: T) => void; picked?: string | null }) {
  const [all, setAll] = useState(false), [by, setBy] = useState(start ?? null);
  const sorted = useMemo(() => {
    const f = by && columns.find((c) => c.key === by.key)?.sort;
    if (!f) return rows;
    return [...rows].sort((a, b) => {
      const x = f(a), y = f(b);
      if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
      const d = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
      return by.down ? -d : d;
    });
  }, [rows, by, columns]);
  const shown = all ? sorted : sorted.slice(0, cap);
  return (
    <>
      <div className="lb-scroll" tabIndex={0} role="region" aria-label={caption}>
        <table className="lb-table">
          <caption className="lb-hide">{caption}</caption>
          <thead><tr>{columns.map((c) => { const on = by?.key === c.key; return (
            <th key={c.key} scope="col" className={c.num ? "is-num" : undefined} aria-sort={on ? (by.down ? "descending" : "ascending") : undefined}>
              {c.sort ? <button type="button" onClick={() => setBy(on ? { key: c.key, down: !by.down } : { key: c.key, down: !!c.num })}>{c.label}{on ? by.down ? <ArrowDown size={12} aria-hidden /> : <ArrowUp size={12} aria-hidden /> : null}</button> : c.label}{c.kind ? <Tag kind={c.kind} /> : null}
            </th>); })}</tr></thead>
          <tbody>{shown.map((r) => <tr key={id(r)} className={picked === id(r) ? "is-on" : undefined}>{columns.map((c, i) => {
            const body = i === 0 && onPick ? <button type="button" className="lb-pick" aria-pressed={picked === id(r)} onClick={() => onPick(r)}>{c.cell(r)}</button> : c.cell(r);
            return i === 0 ? <th key={c.key} scope="row">{body}</th> : <td key={c.key} className={c.num ? "is-num num" : undefined}>{body}</td>;
          })}</tr>)}</tbody>
        </table>
      </div>
      {rows.length > cap ? <button type="button" className="lb-more" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${rows.length}`}</button> : null}
    </>
  );
}
/** A value that is not known. Said in words, never as zero or a dash. */
export const Unknown = ({ children = "Not known" }: { children?: ReactNode }) => <span className="lb-unknown">{children}</span>;

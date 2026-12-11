"use client";

/* A table of rows: sorted by a click on a column, filtered by a word, shown a page at a time. */

import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { num, show } from "./data";
import { COL_TYPES, COL_WORD, isNumeric, type Cell, type ColType, type Column } from "./model";
import { Select, count } from "./ui";

const natural = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

export function DataTable({ columns, rows, label, onType, pageSize = 50, tools = true }: {
  columns: Column[]; rows: Cell[][]; label: string; pageSize?: number; tools?: boolean;
  /** When given, each column's type can be changed. */
  onType?: (key: string, type: ColType) => void;
}) {
  const [sort, setSort] = useState<{ i: number; dir: 1 | -1 } | null>(null);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  useEffect(() => { setPage(0); }, [q, sort, rows]);
  useEffect(() => { setSort(null); }, [columns.length]);

  const view = useMemo(() => {
    const want = q.trim().toLowerCase();
    let out = want ? rows.filter((r) => r.some((c) => c != null && String(c).toLowerCase().includes(want))) : rows;
    if (sort && columns[sort.i]) {
      const { i, dir } = sort, numeric = isNumeric(columns[i].type);
      out = [...out].sort((a, b) => {
        const x = a[i], y = b[i];
        const ex = x == null || x === "", ey = y == null || y === "";
        if (ex || ey) return ex === ey ? 0 : ex ? 1 : -1;
        if (numeric) { const nx = num(x), ny = num(y); if (nx != null && ny != null) return (nx - ny) * dir; }
        return natural.compare(String(x), String(y)) * dir;
      });
    }
    return out;
  }, [rows, q, sort, columns]);

  const pages = Math.max(1, Math.ceil(view.length / pageSize));
  const p = Math.min(page, pages - 1);
  const slice = view.slice(p * pageSize, (p + 1) * pageSize);
  const click = (i: number) => setSort((s) => (!s || s.i !== i ? { i, dir: 1 } : s.dir === 1 ? { i, dir: -1 } : null));

  return (
    <div className="st-table">
      {tools ? (
        <div className="st-table-bar">
          <label className="st-search"><Search size={15} aria-hidden /><span className="sy-vh">Filter rows of {label}</span><input type="search" value={q} placeholder="Filter rows" onChange={(e) => setQ(e.target.value)} /></label>
          <p aria-live="polite">{q.trim() ? `${count(view.length, "row")} of ${rows.length.toLocaleString("en-GB")}` : count(rows.length, "row")}{sort && columns[sort.i] ? `, sorted by ${columns[sort.i].label.toLowerCase()}` : ""}</p>
        </div>
      ) : null}
      <div className="st-table-scroll" tabIndex={0} role="region" aria-label={`${label}, table`}>
        <table>
          <thead>
            <tr>
              {columns.map((c, i) => (
                <th key={c.key} scope="col" className={isNumeric(c.type) ? "is-num" : ""} aria-sort={sort?.i === i ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
                  <button type="button" onClick={() => click(i)} title={`Sort by ${c.label}`}>
                    <span>{c.label}</span>{sort?.i === i ? (sort.dir === 1 ? <ArrowUp size={13} aria-hidden /> : <ArrowDown size={13} aria-hidden />) : null}
                  </button>
                  {onType ? <Select small value={c.type} label={`Type of ${c.label}`} onChange={(v) => onType(c.key, v as ColType)} options={COL_TYPES.map((t) => ({ value: t, label: COL_WORD[t] }))} /> : <em>{c.unit ?? COL_WORD[c.type]}</em>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slice.map((r, k) => (
              <tr key={p * pageSize + k}>{columns.map((c, i) => { const s = show(r[i] ?? null, c.type); return <td key={c.key} className={isNumeric(c.type) ? "is-num" : ""}>{s === "" ? <i aria-label="empty">–</i> : s}</td>; })}</tr>
            ))}
          </tbody>
        </table>
        {!slice.length ? <p className="st-table-none">{rows.length ? "No row matches that filter." : "This table has no rows."}</p> : null}
      </div>
      {pages > 1 ? (
        <div className="st-table-foot">
          <button type="button" className="st-btn is-quiet is-icon is-sm" aria-label="Previous page" disabled={p === 0} onClick={() => setPage(p - 1)}><ChevronLeft size={16} aria-hidden /></button>
          <span>Rows {(p * pageSize + 1).toLocaleString("en-GB")} to {Math.min(view.length, (p + 1) * pageSize).toLocaleString("en-GB")}</span>
          <button type="button" className="st-btn is-quiet is-icon is-sm" aria-label="Next page" disabled={p >= pages - 1} onClick={() => setPage(p + 1)}><ChevronRight size={16} aria-hidden /></button>
        </div>
      ) : null}
    </div>
  );
}

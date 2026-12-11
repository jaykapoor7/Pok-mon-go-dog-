"use client";

/* A dataset piece: the rows, sortable and searchable, beside the schema
   with one summary line per column. */

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight } from "lucide-react";
import { Seg, int, one, when } from "./fig";
import type { GallerySample, SampleColumn, SampleRow } from "./samples";

const TYPE_WORD: Record<SampleColumn["type"], string> = { text: "Text", number: "Number", date: "Date", lat: "Latitude", lon: "Longitude", category: "Category" };
const numeric = (t: SampleColumn["type"]) => t === "number" || t === "lat" || t === "lon";

function summarise(col: SampleColumn, rows: SampleRow[]): string {
  const vals = rows.map((r) => r[col.key]).filter((v) => v !== "" && v != null);
  const missing = rows.length - vals.length;
  const gap = missing ? `, ${int(missing)} empty` : "";
  if (numeric(col.type)) {
    const ns = vals as number[];
    let lo = Infinity, hi = -Infinity, sum = 0;
    for (const v of ns) { if (v < lo) lo = v; if (v > hi) hi = v; sum += v; }
    const f = (v: number) => (col.type === "number" ? (Number.isInteger(lo) && Number.isInteger(hi) ? int(v) : one(v)) : v.toFixed(3));
    return col.type === "number" ? `${f(lo)} to ${f(hi)}, mean ${one(sum / ns.length)}${gap}` : `${f(lo)} to ${f(hi)}`;
  }
  if (col.type === "date") { const s = (vals as string[]).slice().sort(); return `${when(s[0])} to ${when(s[s.length - 1])} 2026`; }
  const distinct = new Set(vals).size;
  if (col.type === "category") { const list = [...new Set(vals as string[])]; return distinct <= 4 ? list.join(", ") : `${distinct} values`; }
  return `${int(distinct)} distinct`;
}

const cell = (v: string | number, col: SampleColumn) => (v === "" ? "" : col.type === "date" ? String(v).replace("T", " ") : typeof v === "number" ? (col.type === "number" ? v.toLocaleString("en-GB") : v.toFixed(5)) : v);

export function TableFig({ sample, pageSize = 12 }: { sample: GallerySample; pageSize?: number }) {
  const rows = useMemo(() => sample.rows(), [sample]);
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [pane, setPane] = useState<"rows" | "schema">("rows");

  const schema = useMemo(() => sample.columns.map((c) => ({ c, s: summarise(c, rows) })), [sample, rows]);
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let out = needle ? rows.filter((r) => sample.columns.some((c) => String(r[c.key]).toLowerCase().includes(needle))) : rows;
    if (sort) {
      const { key, dir } = sort;
      out = out.slice().sort((a, b) => { const x = a[key], y = b[key]; if (x === "" || y === "") return x === y ? 0 : x === "" ? 1 : -1; return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * dir; });
    }
    return out;
  }, [rows, q, sort, sample.columns]);
  const pages = Math.max(1, Math.ceil(shown.length / pageSize));
  const p = Math.min(page, pages - 1);
  const slice = shown.slice(p * pageSize, p * pageSize + pageSize);
  const onSort = (key: string) => { setPage(0); setSort((s) => (s?.key !== key ? { key, dir: 1 } : s.dir === 1 ? { key, dir: -1 } : null)); };

  return (
    <div className="gl-table" data-pane={pane}>
      <div className="gl-table-bar">
        <label className="gl-search"><span className="gl-sr">Search {sample.name}</span><input type="search" value={q} placeholder="Search rows" onChange={(e) => { setQ(e.target.value); setPage(0); }} /></label>
        <div className="gl-table-pane"><Seg label="Show" value={pane} options={[["rows", "Rows"], ["schema", "Schema"]]} onChange={setPane} /></div>
        <p className="gl-count" aria-live="polite">{q.trim() ? `${int(shown.length)} of ${int(rows.length)} rows` : `${int(rows.length)} rows, ${sample.columns.length} columns`}</p>
      </div>
      <div className="gl-table-body">
        <div className="gl-schema">
          <p className="gl-schema-h">Schema</p>
          <ul>
            {schema.map(({ c, s }) => (
              <li key={c.key}>
                <p><code>{c.key}</code><span className="gl-type" data-t={c.type}>{TYPE_WORD[c.type]}</span></p>
                <p className="gl-schema-s">{s}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="gl-rows">
          <div className="gl-scroll" role="region" aria-label={`${sample.name}: rows`} tabIndex={0}>
            <table>
              <thead>
                <tr>
                  {sample.columns.map((c) => (
                    <th key={c.key} scope="col" className={numeric(c.type) ? "is-num" : ""} aria-sort={sort?.key === c.key ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
                      <button type="button" onClick={() => onSort(c.key)}>{c.label}{sort?.key === c.key ? (sort.dir === 1 ? <ArrowUp size={12} aria-hidden /> : <ArrowDown size={12} aria-hidden />) : null}</button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {slice.map((r, i) => (
                  <tr key={`${p}-${i}`}>
                    {sample.columns.map((c) => <td key={c.key} className={numeric(c.type) ? "is-num" : ""}>{cell(r[c.key], c)}</td>)}
                  </tr>
                ))}
                {!slice.length ? <tr><td colSpan={sample.columns.length} className="gl-none">No row contains that text.</td></tr> : null}
              </tbody>
            </table>
          </div>
          <div className="gl-pager">
            <button type="button" onClick={() => setPage(p - 1)} disabled={p === 0} aria-label="Previous page"><ChevronLeft size={16} aria-hidden /></button>
            <span>Page {int(p + 1)} of {int(pages)}</span>
            <button type="button" onClick={() => setPage(p + 1)} disabled={p >= pages - 1} aria-label="Next page"><ChevronRight size={16} aria-hidden /></button>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

/* SQL over the project's datasets. Each dataset is a table; a result can be kept as a dataset, charted, or pinned. */

import { useEffect, useMemo, useRef, useState } from "react";
import { BarChart3, Database, Pin, Play, Save, Table2, Trash2 } from "lucide-react";
import { Chart } from "./Chart";
import { DataTable } from "./DataTable";
import { fromObjects } from "./data";
import { COL_WORD, freeName, now, uid, type ChartSpec, type Loaded, type SavedQuery } from "./model";
import { MAX_RESULT_ROWS, loadEngine, runSql, sqlName, tableNames } from "./sql";
import { ChartControls, firstChart } from "./Tiles";
import { Btn, Empty, Note, count } from "./ui";
import type { Studio } from "./useStudio";

export type SqlDraft = { sql: string | null; queryId: string | null };

type Result = { sql: string; ds: Loaded; total: number; ms: number };

export function SqlPanel({ studio, draft, setDraft, go }: { studio: Studio; draft: SqlDraft; setDraft: (d: SqlDraft) => void; go: (s: "datasets") => void }) {
  const { project, datasets } = studio;
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [tab, setTab] = useState<"table" | "chart">("table");
  const [chart, setChart] = useState<Omit<ChartSpec, "source"> | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const [naming, setNaming] = useState<string | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { void loadEngine().catch(() => { /* reported when a query runs */ }); }, []);
  const names = useMemo(() => tableNames(datasets.map((d) => d.meta)), [datasets]);
  const first = datasets[0] ? names.get(datasets[0].meta.id) : null;
  const sql = draft.sql ?? (first ? `SELECT *\nFROM ${first}\nLIMIT 100` : "");
  if (!project) return null;
  const saved = project.queries.find((q) => q.id === draft.queryId) ?? null;
  const dirty = !saved || saved.sql !== sql;

  const run = async () => {
    setRunning(true); setSaid(null); setNaming(null);
    const r = await runSql(sql, datasets);
    setRunning(false);
    if (!r.ok) { setError(r.message); setResult(null); return; }
    setError(null);
    const ds = fromObjects(saved?.name ?? "Query result", { kind: "sql", sql }, r.rows);
    setResult({ sql, ds, total: r.total, ms: r.ms });
    setChart(null);
  };

  /** Saves the editor's text as a query and returns it. */
  const save = (): SavedQuery => {
    if (saved && !dirty) return saved;
    const q: SavedQuery = saved ? { ...saved, sql, updatedAt: now() } : { id: uid("qry"), name: freeName("Query 1", project.queries.map((x) => x.name)).replace(/^Query 1 (\d+)$/, "Query $1"), sql, updatedAt: now() };
    studio.update((p) => ({ ...p, queries: saved ? p.queries.map((x) => (x.id === q.id ? q : x)) : [...p.queries, q] }));
    setDraft({ sql, queryId: q.id });
    return q;
  };
  const insert = (text: string) => {
    const el = area.current;
    const at = el ? [el.selectionStart, el.selectionEnd] : [sql.length, sql.length];
    const next = sql.slice(0, at[0]) + text + sql.slice(at[1]);
    setDraft({ ...draft, sql: next });
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(at[0] + text.length, at[0] + text.length); });
  };
  const keep = async (name: string) => {
    if (!result) return;
    const meta = await studio.addDataset({ meta: { ...result.ds.meta, id: uid("ds"), name: name.trim() || "Query result", createdAt: now(), note: "The result of a query, kept as it was when it ran." }, rows: result.ds.rows }, { layer: false });
    setNaming(null);
    if (meta) setSaid(`Saved as the dataset “${meta.name}”.`);
  };
  const c = chart ?? (result ? firstChart(result.ds) : null);
  const stale = result && result.sql !== sql;

  return (
    <div className="st-page st-sql">
      <aside className="st-side" aria-label="Tables and saved queries">
        <h2 className="st-h">Tables</h2>
        {datasets.length ? (
          <ul className="st-schema">
            {datasets.map((d) => {
              const t = names.get(d.meta.id)!;
              return (
                <li key={d.meta.id}>
                  <details open={datasets.length <= 2}>
                    <summary><Database size={13} aria-hidden /><code>{t}</code><span>{count(d.rows.length, "row")}</span></summary>
                    <ul>
                      <li><button type="button" onClick={() => insert(t)} title={`Insert ${t}`}><code>{t}</code><span>table</span></button></li>
                      {d.meta.columns.map((col) => <li key={col.key}><button type="button" onClick={() => insert(sqlName(col.key))} title={`Insert ${col.key}`}><code>{sqlName(col.key)}</code><span>{COL_WORD[col.type].toLowerCase()}</span></button></li>)}
                    </ul>
                  </details>
                </li>
              );
            })}
          </ul>
        ) : <p className="st-fine">Each dataset becomes a table. This project has none yet.</p>}
        {project.queries.length ? (
          <>
            <h3 className="st-h is-sm">Saved queries</h3>
            <ul className="st-list is-queries" data-t="saved-queries">
              {project.queries.map((q) => (
                <li key={q.id}>
                  <button type="button" aria-current={q.id === draft.queryId ? "true" : undefined} onClick={() => { setDraft({ sql: q.sql, queryId: q.id }); setResult(null); setError(null); }}><b>{q.name}</b><span>{q.sql.replace(/\s+/g, " ").slice(0, 60)}</span></button>
                  <button type="button" className="st-btn is-quiet is-icon is-sm" aria-label={`Delete the saved query ${q.name}`} onClick={() => { studio.update((p) => ({ ...p, queries: p.queries.filter((x) => x.id !== q.id) })); if (draft.queryId === q.id) setDraft({ sql, queryId: null }); }}><Trash2 size={14} aria-hidden /></button>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </aside>

      <div className="st-main">
        {!datasets.length ? (
          <Empty mark={<Database size={26} />} title="SQL needs a dataset" actions={<Btn tone="ink" onClick={() => go("datasets")}>Go to Datasets</Btn>}>Add a CSV or a sample. Each dataset becomes a table you can SELECT from and join.</Empty>
        ) : (
          <>
            <div className="st-editor">
              <label htmlFor="st-sql" className="st-h is-sm">{saved ? saved.name : "Query"}{saved && dirty ? <em> · edited</em> : null}</label>
              <textarea id="st-sql" ref={area} className="st-input is-code" rows={7} spellCheck={false} autoCapitalize="off" autoCorrect="off" value={sql} data-t="sql"
                onChange={(e) => setDraft({ ...draft, sql: e.target.value })}
                onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); void run(); } }} />
              <div className="st-acts">
                <Btn tone="ink" icon={<Play size={15} aria-hidden />} onClick={() => void run()} disabled={running || !sql.trim()} data-t="run-sql">{running ? "Running" : "Run"}</Btn>
                <Btn icon={<Save size={15} aria-hidden />} onClick={() => { const q = save(); setSaid(`Saved as “${q.name}”.`); }} disabled={!sql.trim() || !dirty} data-t="save-query">{saved ? "Save changes" : "Save query"}</Btn>
                {saved ? <Btn tone="quiet" onClick={() => { setDraft({ sql: null, queryId: null }); setResult(null); setError(null); }}>New query</Btn> : null}
                <span className="st-fine st-keys">SELECT only. Ctrl or ⌘ and Enter runs it.</span>
              </div>
            </div>

            {error ? <Note tone="warn">{error}</Note> : null}
            {said ? <Note tone="ok" onClose={() => setSaid(null)}>{said}</Note> : null}

            {result ? (
              <section className="st-result" aria-label="Query result" data-t="sql-result">
                <header>
                  <p className="st-result-n" role="status">{count(result.total, "row")} · {count(result.ds.meta.columns.length, "column")} · {result.ms < 1 ? "under 1" : Math.round(result.ms)} ms{result.total > MAX_RESULT_ROWS ? `. The first ${MAX_RESULT_ROWS.toLocaleString("en-GB")} are kept.` : ""}{stale ? ". The query has changed since this ran." : ""}</p>
                  <div className="st-acts">
                    <div className="st-seg" role="group" aria-label="Show the result as">
                      <button type="button" aria-pressed={tab === "table"} onClick={() => setTab("table")}><Table2 size={14} aria-hidden />Table</button>
                      <button type="button" aria-pressed={tab === "chart"} onClick={() => setTab("chart")} data-t="chart-this"><BarChart3 size={14} aria-hidden />Chart this</button>
                    </div>
                    <Btn small onClick={() => setNaming(saved?.name ?? "Query result")} disabled={!result.ds.rows.length} data-t="save-dataset">Save as dataset</Btn>
                    <Btn small icon={<Pin size={14} aria-hidden />} disabled={!result.ds.rows.length || !!stale} data-t="pin-sql"
                      onClick={() => { const q = save(); const where = tab === "chart" && c ? studio.pin(q.name, { kind: "chart", chart: { ...c, source: { kind: "query", id: q.id } } }) : studio.pin(q.name, { kind: "table", source: { kind: "query", id: q.id } }, undefined, true); setSaid(`Pinned the ${tab} to ${where}. The query was saved as “${q.name}” so the tile can run it again.`); }}>Pin {tab}</Btn>
                  </div>
                </header>
                {naming != null ? (
                  <form className="st-inline" onSubmit={(e) => { e.preventDefault(); void keep(naming); }}>
                    <label htmlFor="st-keep">Dataset name</label>
                    <input id="st-keep" className="st-input" value={naming} maxLength={60} autoFocus onChange={(e) => setNaming(e.target.value)} data-t="dataset-name" />
                    <Btn type="submit" tone="ink" small data-t="confirm-dataset">Save</Btn><Btn small tone="quiet" onClick={() => setNaming(null)}>Cancel</Btn>
                  </form>
                ) : null}
                {!result.ds.rows.length ? <p className="st-fine">The query ran and returned no rows.</p>
                  : tab === "table" ? <DataTable columns={result.ds.meta.columns} rows={result.ds.rows} label="Query result" pageSize={25} />
                  : c ? <div className="st-chartwrap"><ChartControls ds={result.ds} value={c} onChange={setChart} /><Chart ds={result.ds} x={c.x} y={c.y} agg={c.agg} kind={c.kind} /></div> : null}
              </section>
            ) : !error ? <p className="st-fine">Run the query to see its rows. Results can be saved as a dataset, charted, or pinned to a dashboard.</p> : null}
          </>
        )}
      </div>
    </div>
  );
}

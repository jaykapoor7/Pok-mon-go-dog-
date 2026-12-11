"use client";

/* ════════════════════════════════════════════════════════════════════
   The Studio, shown working on the page that introduces it. Nothing here
   is a picture: the map is two layers built by layers.ts from a sample,
   the table is a query run by the SQL engine, and the result is a model
   from the registry run on its own example input.
   ════════════════════════════════════════════════════════════════════ */

import { useEffect, useMemo, useRef, useState } from "react";
import { Cpu, Database, FolderOpen, LayoutDashboard, Layers, Map as MapIcon, Table2 } from "lucide-react";
import { MODELS, runModel } from "@/lib/models/registry";
import { Mark } from "../Mark";
import { Chart } from "./Chart";
import { DataTable } from "./DataTable";
import { fromObjects, sampleById, samples } from "./data";
import { build, newLayer, type Built } from "./layers";
import { SvgMap } from "./MapView";
import { LAYER_WORD, type Loaded } from "./model";
import { ResultView } from "./ResultView";
import { runSql, tableNames } from "./sql";
import "./studio.css";

const pickSample = (ids: string[]) => ids.map(sampleById).find((s) => !!s) ?? samples()[0] ?? null;

/** True once the element has come near the viewport; the engine and the rows are not loaded before that. */
function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current || seen) return;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) setSeen(true); }, { rootMargin: "300px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [seen]);
  return [ref, seen] as const;
}

/* ── the map screen, small ───────────────────────────────────────────── */
export function StudioPreview() {
  const [state, setState] = useState<{ ds: Loaded; built: Built[] } | null>(null);
  useEffect(() => {
    let gone = false;
    const s = pickSample(["service-requests", "coldchain"]);
    if (!s) return;
    const ds = s.make();
    const bins = newLayer(ds, "grid", []);
    const points = bins ? newLayer(ds, "points", [bins]) : null;
    if (!bins || !points) return;
    const layers = [{ ...points, name: "Requests", size: 3.2, opacity: 0.9 }, { ...bins, name: "Requests per cell", color: "#007c78", size: 1, opacity: 0.8 }];
    void Promise.all(layers.map((l) => build(l, ds))).then((built) => { if (!gone) setState({ ds, built }); });
    return () => { gone = true; };
  }, []);
  const rail = [FolderOpen, Table2, MapIcon, Database, Cpu, LayoutDashboard];
  const top = state?.built[0], under = state?.built[1];
  return (
    <figure className="st st-pv" aria-label="Junewell Studio showing a sample dataset as two map layers. Sample data.">
      <div className="st-pv-top" aria-hidden><Mark size={18} /><b>Studio</b><span>{state ? state.ds.meta.name.replace(/\s*\(sample\)$/i, "") : "Opening"}</span><em>Sample data</em></div>
      <div className="st-pv-body">
        <div className="st-pv-rail" aria-hidden>{rail.map((I, i) => <i key={i} className={i === 2 ? "is-on" : ""}><I size={15} strokeWidth={1.75} /></i>)}</div>
        <div className="st-pv-map">
          {state ? <SvgMap built={state.built} label="Map preview" width={900} height={640} /> : null}
          {state && top && under ? (
            <>
              <div className="st-pv-card st-pv-layers" aria-hidden>
                <p><Layers size={13} />Layers</p>
                {state.built.map((b) => <div key={b.layer.id}><i className={b.layer.kind === "grid" ? "is-cell" : ""} style={{ background: b.layer.color }} /><span><b>{b.layer.name}</b>{LAYER_WORD[b.layer.kind]} · {b.drawn.toLocaleString("en-GB")} rows</span></div>)}
              </div>
              <div className="st-pv-card st-pv-legend" aria-hidden>
                <p>{under.legend.title}</p>
                <ul>{under.legend.entries.map((e) => <li key={e.label}><i className="is-cell" style={{ background: e.color }} />{e.label}</li>)}</ul>
                <p>{top.legend.title}</p>
                <ul>{top.legend.entries.slice(0, 5).map((e) => <li key={e.label}><i style={{ background: e.color }} />{e.label}</li>)}</ul>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </figure>
  );
}

/* ── a query, run ────────────────────────────────────────────────────── */
export function SqlExample() {
  const [ref, seen] = useSeen<HTMLDivElement>();
  const [out, setOut] = useState<{ sql: string; ds: Loaded; ms: number } | { error: string } | null>(null);
  useEffect(() => {
    if (!seen) return;
    let gone = false;
    const s = pickSample(["cold-chain-logs", "coldchain"]);
    if (!s) return;
    const ds = s.make();
    const t = tableNames([ds.meta]).get(ds.meta.id)!;
    const has = (k: string) => ds.meta.columns.some((c) => c.key === k);
    const sql = has("temp_c") && has("in_range")
      ? `SELECT site,\n       COUNT(*) AS readings,\n       ROUND(AVG(temp_c), 2) AS mean_temp_c,\n       SUM(CASE WHEN in_range = 'No' THEN 1 ELSE 0 END) AS out_of_range\nFROM ${t}\nGROUP BY site\nORDER BY out_of_range DESC`
      : `SELECT ${ds.meta.columns[2]?.key ?? "*"}, COUNT(*) AS n\nFROM ${t}\nGROUP BY ${ds.meta.columns[2]?.key ?? "1"}\nORDER BY n DESC`;
    void runSql(sql, [ds]).then((r) => { if (!gone) setOut(r.ok ? { sql, ds: fromObjects("Result", { kind: "sql", sql }, r.rows), ms: r.ms } : { error: r.message }); });
    return () => { gone = true; };
  }, [seen]);
  const ok = out && "ds" in out ? out : null;
  const chartY = ok?.ds.meta.columns.find((c) => c.key === "out_of_range") ?? ok?.ds.meta.columns.find((c) => c.type === "number");
  return (
    <div ref={ref} className="st st-pv-sql">
      <div className="st-pv-card">
        <p className="st-pv-cap"><Database size={13} aria-hidden />Query<em>Sample data</em></p>
        <pre tabIndex={0} aria-label="The query"><code>{ok?.sql ?? "SELECT …"}</code></pre>
      </div>
      {ok ? (
        <>
          <div className="st-pv-card is-flush"><DataTable columns={ok.ds.meta.columns} rows={ok.ds.rows} label="Query result" tools={false} pageSize={8} /></div>
          {chartY ? <div className="st-pv-card"><Chart ds={ok.ds} x={ok.ds.meta.columns[0].key} y={chartY.key} agg="sum" kind="bar" height={220} /></div> : null}
        </>
      ) : <div className="st-pv-card"><p className="st-pv-wait" role="status">{out && "error" in out ? out.error : "The query runs when this section comes into view."}</p></div>}
    </div>
  );
}

/* ── a model from the registry, run on its own example ───────────────── */
export function ModelExample() {
  const run = useMemo(() => {
    const runnable = MODELS.filter((m) => m.run && m.example != null);
    const spec = runnable.find((m) => !m.domains.some((d) => /animal/i.test(d))) ?? runnable[0];
    if (!spec) return null;
    try { const r = runModel(spec, spec.example); return r.ok ? { spec, output: r.output as unknown, version: r.version } : null; } catch { return null; }
  }, []);
  if (!run) return null;
  return (
    <div className="st st-pv-model">
      <div className="st-pv-card">
        <h3 className="st-pv-cap"><Cpu size={13} aria-hidden />{run.spec.name}<em>Example input</em></h3>
        <p className="st-pv-q">{run.spec.question}</p>
        <ResultView output={run.output} spec={run.spec} />
        <p className="st-pv-foot">Version {run.version} · {run.spec.method.name}</p>
      </div>
    </div>
  );
}

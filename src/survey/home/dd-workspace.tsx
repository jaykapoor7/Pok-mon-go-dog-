"use client";

/* ════════════════════════════════════════════════════════════════════
   Institutional software: the workspace, working. A sample of herd
   health visits is drawn by the Studio's own layer engine; the layers
   turn on and off, the species filter redraws the map and the chart,
   and a question to Kaju runs a real SQL query on the same rows, changes
   the map and drafts a field round that waits for a person to approve.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BarChart3, ClipboardList, Layers, Sparkles } from "lucide-react";
import { Chart } from "../studio/Chart";
import { sampleById } from "../studio/data";
import { build, newLayer, type Built } from "../studio/layers";
import { SvgMap } from "../studio/MapView";
import type { Layer, Loaded } from "../studio/model";
import { runSql, tableNames } from "../studio/sql";
import "../studio/studio.css";

const SPECIES = ["All", "Cattle", "Buffalo", "Goat", "Sheep"];
const ASK = [
  { id: "follow", q: "Where are follow-ups due?" },
  { id: "ill", q: "Which species had the most illness reported?" },
];
type Answer = { id: string; text: string; rows: Record<string, unknown>[]; cols: string[]; plan?: string };

export function Workspace({ near }: { near: boolean }) {
  const [ds, setDs] = useState<Loaded | null>(null);
  const [layers, setLayers] = useState<Layer[]>([]);
  const [built, setBuilt] = useState<Built[]>([]);
  const [species, setSpecies] = useState("All");
  const [panel, setPanel] = useState<"chart" | "kaju" | "form">("chart");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [asking, setAsking] = useState<string | null>(null);

  useEffect(() => {
    if (!near || ds) return;
    const s = sampleById("livestock");
    if (!s) return;
    const d = s.make();
    const bins = newLayer(d, "grid", []);
    const pts = bins ? newLayer(d, "points", [bins]) : null;
    if (!bins || !pts) return;
    setDs(d);
    setLayers([
      { ...pts, name: "Visits, by outcome", field: "outcome", size: 3.4, opacity: 0.95 },
      { ...bins, name: "Animals examined", field: "animals_examined", agg: "sum", color: "#007c78", opacity: 0.75 },
    ]);
  }, [near, ds]);

  /* The filter the map shows: the species chosen, or Kaju's filter while its answer is open. */
  const focus = answer?.id === "follow" ? { column: "outcome", op: "is" as const, value: "Follow-up due" } : null;
  useEffect(() => {
    if (!ds || !layers.length) return;
    let gone = false;
    const sp = species === "All" ? null : { column: "species", op: "is" as const, value: species };
    const ls = layers.map((l, i) => ({ ...l, filter: i === 0 ? focus ?? sp : sp }));
    void Promise.all(ls.map((l) => build(l, ds))).then((b) => { if (!gone) setBuilt(b); });
    return () => { gone = true; };
  }, [ds, layers, species, focus?.value]); // eslint-disable-line react-hooks/exhaustive-deps

  const shown = useMemo(() => {
    if (!ds || species === "All") return ds;
    const i = ds.meta.columns.findIndex((c) => c.key === "species");
    return { ...ds, rows: ds.rows.filter((r) => r[i] === species) };
  }, [ds, species]);

  const ask = async (id: string) => {
    if (!ds) return;
    setAsking(id); setPanel("kaju");
    const t = tableNames([ds.meta]).get(ds.meta.id)!;
    const sql = id === "follow"
      ? `SELECT block, COUNT(*) AS follow_ups FROM ${t} WHERE outcome = 'Follow-up due' GROUP BY block ORDER BY follow_ups DESC`
      : `SELECT species, COUNT(*) AS illness_reports FROM ${t} WHERE reason = 'Illness reported' GROUP BY species ORDER BY illness_reports DESC`;
    const r = await runSql(sql, [ds]);
    setAsking(null);
    if (!r.ok) { setAnswer({ id, text: r.message, rows: [], cols: [] }); return; }
    if (id === "follow") {
      const top = r.rows.slice(0, 3).map((x) => String(x.block));
      const total = r.rows.reduce((a, x) => a + Number(x.follow_ups), 0);
      setSpecies("All");
      setAnswer({ id, cols: r.columns, rows: r.rows, text: `${total} visits have a follow-up due, across ${r.rows.length} blocks. The map now shows only those visits.`, plan: `One field round covering ${top.slice(0, -1).join(", ")} and ${top.at(-1)}, where most follow-ups are due.` });
    } else {
      const top = r.rows[0];
      setSpecies(String(top?.species ?? "All"));
      setAnswer({ id, cols: r.columns, rows: r.rows, text: `${top?.species} had the most illness reported, ${top?.illness_reports} visits. The map is filtered to ${String(top?.species).toLowerCase()}.` });
    }
  };
  const clear = () => { setAnswer(null); setSpecies("All"); setPanel("chart"); };

  const visible = built.map((b, i) => ({ ...b, layer: { ...b.layer, visible: layers[i]?.visible ?? true } }));
  const pts = built[0];

  return (
    <div className="dd-ws st">
      <div className="dd-ws-top">
        <b>Herd health, district survey</b>
        <span className="dd-tag">Sample data</span>
        <div className="dd-ws-tabs" role="group" aria-label="Side panel">
          <button type="button" aria-pressed={panel === "chart"} onClick={() => setPanel("chart")}><BarChart3 size={15} aria-hidden />Chart</button>
          <button type="button" aria-pressed={panel === "kaju"} onClick={() => setPanel("kaju")}><Sparkles size={15} aria-hidden />Kaju</button>
          <button type="button" aria-pressed={panel === "form"} onClick={() => setPanel("form")}><ClipboardList size={15} aria-hidden />Field form</button>
        </div>
      </div>

      <div className="dd-ws-body">
        <div className="dd-ws-map">
          {built.length ? <SvgMap built={visible} label="Herd visits on the map" width={900} height={600} /> : <div className="dd-wait">Drawing the map.</div>}

          <div className="dd-ws-layers">
            <p><Layers size={14} aria-hidden />Layers</p>
            {layers.map((l, i) => (
              <label key={l.id}>
                <input type="checkbox" checked={l.visible} onChange={() => setLayers((ls) => ls.map((x, j) => (j === i ? { ...x, visible: !x.visible } : x)))} />
                <span><b>{l.name}</b>{built[i] ? (i === 0 ? `${built[i].drawn.toLocaleString("en-GB")} visits` : "Sum per cell") : ""}</span>
              </label>
            ))}
            <p className="dd-ws-sub">Species</p>
            <div className="dd-chips" role="group" aria-label="Filter by species">
              {SPECIES.map((s) => <button key={s} type="button" aria-pressed={species === s} onClick={() => setSpecies(s)}>{s}</button>)}
            </div>
            {pts ? <ul className="dd-ws-key">{pts.legend.entries.slice(0, 4).map((e) => <li key={e.label}><i style={{ background: e.color }} />{e.label}</li>)}</ul> : null}
          </div>

          <div className="dd-ws-side">
            {panel === "chart" ? (
              shown ? <div className="dd-ws-chart"><p>Visits by reason{species === "All" ? "" : `, ${species.toLowerCase()}`}</p><Chart ds={shown} x="reason" y={null} agg="count" kind="bar" height={190} /></div> : null
            ) : panel === "kaju" ? (
              <div className="dd-ws-kaju" aria-live="polite">
                {asking ? <p className="dd-wait">Querying the visits.</p> : answer ? (
                  <>
                    <p>{answer.text}</p>
                    {answer.rows.length ? (
                      <table><thead><tr>{answer.cols.map((c) => <th key={c}>{c.replace(/_/g, " ")}</th>)}</tr></thead><tbody>{answer.rows.slice(0, 4).map((r, i) => <tr key={i}>{answer.cols.map((c) => <td key={c}>{String(r[c])}</td>)}</tr>)}</tbody></table>
                    ) : null}
                    {answer.plan ? (
                      <div className="dd-plan">
                        <p><b>Draft plan</b><span>Needs approval</span></p>
                        <p>{answer.plan}</p>
                        <Link href="/platforms/chakra" className="sy-link">How approvals work in Chakra</Link>
                      </div>
                    ) : null}
                    <button type="button" className="dd-clear" onClick={clear}>Clear</button>
                  </>
                ) : <p className="dd-wait">Ask a question below. Kaju answers from the rows in this project.</p>}
              </div>
            ) : (
              <div className="dd-ws-form" aria-label="Field form preview">
                <p><b>Herd visit</b><span>Form preview</span></p>
                <ol>
                  {["Herd", "Species", "Reason for visit", "Outcome", "Animals examined", "Location", "Photo"].map((f) => <li key={f}><span>{f}</span><i aria-hidden /></li>)}
                </ol>
                <p className="dd-ws-note">Forms like this are built in Chakra.</p>
              </div>
            )}
          </div>

          <div className="dd-ws-ask">
            <Sparkles size={16} aria-hidden />
            <span>Ask Kaju</span>
            {ASK.map((a) => <button key={a.id} type="button" aria-pressed={answer?.id === a.id} disabled={!ds || !!asking} onClick={() => void ask(a.id)}>{a.q}</button>)}
          </div>
        </div>
      </div>
    </div>
  );
}

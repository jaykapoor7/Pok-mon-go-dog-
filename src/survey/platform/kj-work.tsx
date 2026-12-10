"use client";

/* Kaju at work, as one bench that changes four times.

   The same question stays at the top. Step by step the bench fills in:
   the sources Kaju may read under the asker's permissions; the records
   it retrieves, drawn as a map layer and a chart with the gaps left as
   gaps; the plan, layer and note it drafts; and the confirmation a
   person gives before anything is saved. The four pictures share one
   layout, so moving between steps reads as one picture changing.

   The example is the first deployment (animal health) and every figure
   is demonstration data. The areas, counts and coverage are held in the
   arrays below and everything on screen is counted from them. */

import { useState, type CSSProperties } from "react";
import { Check, Lock, RotateCcw, X } from "lucide-react";
import { KajuFace } from "@/kaju/Kaju";
import { FxWindow } from "../fx/parts";
import { Spine } from "../fx/Spine";
import { StageMark } from "../PlatformBits";
import { platform } from "../platforms";

/* twelve areas of one ward: records held, and recorded vaccination coverage. null means never surveyed. */
const REC: (number | null)[] = [5, 4, 6, null, 3, 4, 5, 3, 3, 3, null, 2];
const COV: (number | null)[] = [62, 48, 71, null, 55, 22, 67, 58, 31, 74, null, 18];
const CELLS = REC.map((n, k) => { const i = k % 4, j = Math.floor(k / 4); return { k, n, cov: COV[k], x: 50 + i * 88 + (j & 1 ? 44 : 0), y: 30 + j * 54 }; });
const KNOWN = CELLS.filter((c) => c.n !== null), GAPS = CELLS.length - KNOWN.length;
const TOTAL = KNOWN.reduce((s, c) => s + (c.n as number), 0);
const DUE = [...KNOWN].sort((a, b) => (a.cov as number) - (b.cov as number)).slice(0, 3);
const MEAN = Math.round(KNOWN.reduce((s, c) => s + (c.cov as number), 0) / KNOWN.length);
const level = (v: number) => (v < 35 ? 1 : v < 60 ? 2 : 3);

const SOURCES: { name: string; read: string | null }[] = [
  { name: "Animals on record", read: `${TOTAL} read` },
  { name: "Vaccination records", read: "21 read" },
  { name: "Field visits", read: "14 read" },
  { name: "Hospital patient records", read: null },
  { name: "Another operator's claims", read: null },
];
const DRAFTS: [string, string][] = [["Map layer", "Vaccination due, by area"], ["Visit list", `${DUE.length} areas, in order of need`], ["Note", "To the field team, with the reasons"]];
const iv = (n: number) => ({ ["--i" as string]: n }) as CSSProperties;

function Bench({ phase }: { phase: 0 | 1 | 2 | 3 }) {
  const [done, setDone] = useState<null | "saved" | "gone">(null);
  const read = phase >= 1, drafted = phase >= 2, hand = phase === 3;
  return (
    <FxWindow title="Kaju, working on a question" className="kj-wb-win">
      <div className="kj-wb" data-phase={phase} data-done={done ?? undefined}>
        <p className="kj-wb-ask"><span aria-hidden><KajuFace size={26} /></span><b>Where is a vaccination round due?</b><em>Asked by a coordinator</em></p>

        <div className="kj-wb-grid">
          <div className="kj-wb-src">
            <p className="kj-wb-k">{read ? "What it read" : "What it may read"}</p>
            <ul>
              {SOURCES.map((s, n) => (
                <li key={s.name} className={s.read ? (read ? "is-read" : "is-open") : "is-shut"} style={iv(n)}>
                  {s.read ? <Check size={12} strokeWidth={3} aria-hidden /> : <Lock size={12} aria-hidden />}
                  <span>{s.name}</span>
                  <em>{s.read ? (read ? s.read : "Open to this role") : "Not open to this role"}</em>
                </li>
              ))}
            </ul>
          </div>

          <div className="kj-wb-view">
            <p className="kj-wb-k">{drafted ? "Layer drafted: vaccination due" : read ? "Recorded coverage, by area" : "The ward, by area"}</p>
            <svg viewBox="0 0 400 170" role="img" aria-label={read ? `${KNOWN.length} areas shaded by recorded vaccination coverage. ${DUE.length} are ringed as lowest. ${GAPS} areas are hatched as never surveyed.` : `${CELLS.length} areas, not yet read.`}>
              <defs><pattern id={`kj-wb-h${phase}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="6" stroke="#11243f" strokeWidth="1.4" opacity="0.4" /></pattern></defs>
              {drafted ? <path className="kj-wb-route" pathLength={1} d={`M${DUE.map((c) => `${c.x} ${c.y}`).join(" L")}`} /> : null}
              {CELLS.map((c) => (
                <g key={c.k} style={iv(c.k)}>
                  <ellipse className={`kj-wb-c${read && c.cov !== null ? ` is-${level(c.cov)}` : ""}`} cx={c.x} cy={c.y} rx="40" ry="24" />
                  {read && c.cov === null ? <ellipse cx={c.x} cy={c.y} rx="40" ry="24" fill={`url(#kj-wb-h${phase})`} /> : null}
                  {read && c.cov !== null ? <text x={c.x} y={c.y + 4.5}>{c.cov}%</text> : null}
                </g>
              ))}
              {read ? DUE.map((c, n) => <g key={c.k} style={iv(n)}><ellipse className="kj-wb-flag" cx={c.x} cy={c.y} rx="43" ry="27" />{drafted ? <g className="kj-wb-no"><circle cx={c.x + 30} cy={c.y - 19} r="9.5" /><text x={c.x + 30} y={c.y - 15}>{n + 1}</text></g> : null}</g>) : null}
            </svg>
            <ol className="kj-wb-bars" aria-label="The three areas with the lowest recorded coverage">
              {DUE.map((c, n) => <li key={c.k} style={iv(n)}><span>Area {c.k + 1}</span><i><b style={{ width: read ? `${c.cov}%` : 0 }} /><u style={{ left: `${MEAN}%` }} /></i><em>{read ? `${c.cov}%` : ""}</em></li>)}
            </ol>
            <p className="kj-wb-say">{read
              ? <><b>{DUE.length} areas</b> have the lowest recorded coverage, against a ward mean of {MEAN}%. <b>{GAPS} areas</b> were never surveyed and carry no figure.</>
              : <>Nothing read yet. Kaju lists what this role may open before it starts.</>}</p>
          </div>
        </div>

        <div className="kj-wb-out">
          <p className="kj-wb-k">Prepared for a person</p>
          <ul>
            {DRAFTS.map(([k, v], n) => (
              <li key={k} className={drafted ? (done === "gone" ? "is-gone" : "is-on") : "is-wait"} style={iv(n)}>
                <b>{k}</b><span>{drafted ? v : "Not prepared yet"}</span>
                {drafted ? <em className={done === "saved" ? "is-saved" : undefined}>{done === "saved" ? "Saved" : done === "gone" ? "Discarded" : "Draft"}</em> : null}
              </li>
            ))}
          </ul>
          <div className={`kj-wb-act${hand ? " is-on" : ""}`} aria-hidden={hand ? undefined : true}>
            <p role={hand ? "status" : undefined}>{!hand ? "Waiting for a person." : done === "saved" ? <><b>Saved, confirmed by you.</b> Kaju&rsquo;s steps are kept with the record.</> : done === "gone" ? <><b>Discarded.</b> Nothing was changed.</> : <><b>Nothing is saved.</b> A coordinator confirms, edits or discards.</>}</p>
            {hand ? (done
              ? <span><button type="button" onClick={() => setDone(null)}><RotateCcw size={13} aria-hidden />Start again</button></span>
              : <span><button type="button" className="is-go" onClick={() => setDone("saved")}><Check size={14} strokeWidth={2.6} aria-hidden />Confirm</button><button type="button" onClick={() => setDone("gone")}><X size={14} aria-hidden />Discard</button></span>) : null}
          </div>
        </div>
      </div>
    </FxWindow>
  );
}

export function KjWork() {
  const apps = platform("kaju").apps;
  const mark = (name: string) => { const s = apps.find((a) => a.name === name)?.stage; return s ? <p className="kj-stage"><StageMark stage={s} />{name}</p> : null; };
  return (
    <Spine label="What Kaju does, in four capabilities" steps={[
      { name: "Understand", title: "Reads authorised data, with your permissions", body: "Kaju works through the session of the person asking. What that person may not open, Kaju cannot read, and the sources it may use are listed before it starts.", visual: <Bench phase={0} />, more: mark("Kaju Workspace") },
      { name: "Retrieve and reason", title: "Shows the records and evidence it used", body: "Records are retrieved, counted and drawn as a layer and a chart. The answer names what it read, and what it could not count stays marked as unknown.", visual: <Bench phase={1} />, more: mark("Tool Integrations") },
      { name: "Prepare", title: "Drafts the plan, the layer and the note", body: "The finding becomes work a person can use: a map layer, an ordered list and a note with its reasons. Each one is a draft and says so.", visual: <Bench phase={2} />, more: mark("Execution History") },
      { name: "Hand to a person", title: "Nothing consequential happens without confirmation", body: "Every change waits as a preview. A person confirms it, edits it or discards it, and the record keeps who decided. Try it.", visual: <Bench phase={3} />, more: mark("Human Approval") },
    ]} />
  );
}

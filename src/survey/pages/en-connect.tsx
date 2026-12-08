"use client";

/* Your systems, connected. Four kinds of source on the left join one
   record in Sangam; Drishti, Chakra and Kaju on the right all read that
   same record. Pointing at a source (or pressing it) traces where its
   data shows up: its line lights, Sangam names the things it adds, and
   the views, work and questions it feeds stay bright while the rest
   dim. Pressing pins the trace; pressing again lets go. */

import { useRef, useState, type CSSProperties } from "react";
import { Database, FileSpreadsheet, FileText, Smartphone } from "lucide-react";
import { Glyph } from "../PlatformBits";
import type { PlatformId } from "../platforms";
import { useInView } from "../fx/useInView";

type Src = "sheets" | "field" | "docs" | "db";
const SOURCES: { id: Src; name: string; line: string; adds: string[]; Icon: typeof Database }[] = [
  { id: "sheets", name: "Spreadsheets", line: "Site lists, asset registers, rate cards", adds: ["Sites", "Assets", "Rates"], Icon: FileSpreadsheet },
  { id: "field", name: "Field apps", line: "Inspections, photographs, locations", adds: ["Inspections", "Evidence", "Places"], Icon: Smartphone },
  { id: "docs", name: "Documents", line: "Contracts, permits, reports", adds: ["Contracts", "Approvals"], Icon: FileText },
  { id: "db", name: "Existing databases", line: "Maintenance, ticketing and finance systems", adds: ["Work orders", "Vendors", "Assets"], Icon: Database },
];
const THINGS = ["Sites", "Assets", "Work orders", "Inspections", "Evidence", "Vendors", "Contracts", "Approvals", "Places", "Rates"];
const READERS: { pf: PlatformId; name: string; verb: string; items: [string, Src[]][] }[] = [
  { pf: "drishti", name: "Drishti", verb: "See", items: [["Sites and assets on one map", ["sheets", "db"]], ["Inspection coverage, area by area", ["field"]], ["Open work by site, over time", ["db", "field"]]] },
  { pf: "chakra", name: "Chakra", verb: "Run", items: [["Work orders with required evidence", ["db", "field"]], ["Vendor work checked against contract", ["docs", "sheets", "field"]], ["Approvals with a name and a reason", ["docs"]]] },
  { pf: "kaju", name: "Kaju", verb: "Ask", items: [["Which inspections are overdue?", ["field", "db"]], ["Draft the monthly vendor review", ["docs", "db"]], ["What changed at this site this week?", ["sheets", "field", "db"]]] },
];
const SY = (k: number) => 12.5 + k * 25, RY = (k: number) => 16.67 + k * 33.33;

export function EnConnect() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, "0px 0px -25% 0px");
  const [hover, setHover] = useState<Src | null>(null);
  const [pin, setPin] = useState<Src | null>(null);
  const on = hover ?? pin;
  const src = SOURCES.find((s) => s.id === on);
  const lit = (ids: Src[]) => !on || ids.includes(on);
  return (
    <div ref={root} className={`en-cn${seen ? " is-in" : ""}${on ? " is-tracing" : ""}`}>
      <div className="en-cn-grid">
        <ul className="en-cn-src" aria-label="Source systems">
          {SOURCES.map((s, k) => (
            <li key={s.id}>
              <button type="button" aria-pressed={pin === s.id} className={on === s.id ? "is-on" : undefined} style={{ "--i": k } as CSSProperties}
                onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(s.id)} onBlur={() => setHover(null)} onClick={() => setPin(pin === s.id ? null : s.id)}>
                <s.Icon size={18} aria-hidden /><span><b>{s.name}</b><small>{s.line}</small></span>
              </button>
            </li>
          ))}
        </ul>
        <svg className="en-cn-wire" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden focusable="false">
          {SOURCES.map((s, k) => <g key={s.id} className={on === s.id ? "is-on" : undefined} style={{ "--i": k } as CSSProperties}><path pathLength={1} d={`M0 ${SY(k)} C55 ${SY(k)} 45 50 100 50`} /><path className="is-pulse" pathLength={1} d={`M0 ${SY(k)} C55 ${SY(k)} 45 50 100 50`} /></g>)}
        </svg>
        <div className="en-cn-hub" data-pf="sangam">
          <Glyph id="sangam" size={34} />
          <b>Sangam</b>
          <span>One governed record</span>
          <ul aria-label={src ? `What ${src.name.toLowerCase()} add to the record` : "What the record holds"}>{THINGS.map((t) => <li key={t} className={!src || src.adds.includes(t) ? "is-on" : undefined}>{t}</li>)}</ul>
        </div>
        <svg className="en-cn-wire is-out" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden focusable="false">
          {READERS.map((r, k) => <g key={r.pf} className={on && r.items.some(([, ids]) => ids.includes(on)) ? "is-on" : undefined} style={{ "--i": k + 4 } as CSSProperties}><path pathLength={1} d={`M0 50 C55 50 45 ${RY(k)} 100 ${RY(k)}`} /><path className="is-pulse" pathLength={1} d={`M0 50 C55 50 45 ${RY(k)} 100 ${RY(k)}`} /></g>)}
        </svg>
        <ul className="en-cn-read" aria-label="What reads the record">
          {READERS.map((r, k) => (
            <li key={r.pf} data-pf={r.pf} style={{ "--i": k } as CSSProperties}>
              <p><Glyph id={r.pf} size={20} /><b>{r.name}</b><span>{r.verb}</span></p>
              <ul>{r.items.map(([t, ids]) => <li key={t} className={lit(ids) ? "is-on" : undefined}>{t}</li>)}</ul>
            </li>
          ))}
        </ul>
      </div>
      <p className="en-cn-say" aria-live="polite">{src ? <><b>{src.name}</b> add {src.adds.join(", ").toLowerCase().replace(/, ([^,]*)$/, " and $1")} to the record. The highlighted views, work and questions read them.</> : <>Point at a source to trace where its data shows up.</>}</p>
    </div>
  );
}

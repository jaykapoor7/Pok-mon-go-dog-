"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { attention, completeness, monthly, pct, totals } from "@/research/analysis";
import { findings } from "@/research/findings";
import { QUESTIONS } from "@/research/questions";
import { useKaju } from "../../kaju/state";
import { LAB_HOME } from "../../nav";
import { Briefing } from "./Briefing";
import { AreaTable } from "./AreaTable";
import { Columns, Key } from "./charts";
import { Block, Choice, Figures, Method, More, Page, Views } from "./ui";
import { monthName, num, useLab } from "./data";

type Series = "vaccinations" | "bites" | "sterilised";
const SERIES: Record<Series, string> = { vaccinations: "Vaccinations", bites: "Bites", sterilised: "Sterilisations" };

export function Overview() {
  const l = useLab(), k = useKaju(), t = useMemo(() => totals(l.rows), [l.rows]);
  const [series, setSeries] = useState<Series>("vaccinations"), [all, setAll] = useState(false);
  const due = useMemo(() => attention(l.rows, l.d), [l.rows, l.d]), full = useMemo(() => completeness(l.d, l.filter), [l.d, l.filter]), months = useMemo(() => monthly(l.d, l.filter), [l.d, l.filter]);
  const found = useMemo(() => findings("overview", { d: l.d, rows: l.all, filter: { areas: null, from: l.from, to: l.to } }), [l.d, l.all, l.from, l.to]);
  const missing = t.returnsDue - t.returnsIn, tested = t.confirmed + t.negative;
  return (
    <Page kinds filters title="Overview" lead={<>A vaccination programme across {l.d.areas.length} invented areas of Coimbatore. They are not municipal wards. <Link href={`${LAB_HOME}/data?view=provenance`}>Where the data comes from</Link></>}>
      <Views label="Overview" items={[
        { id: "map", label: "Map", node: <>
      <Figures items={[
        t.usable ? { label: "Estimated dogs", kind: "estimate", method: "population-mark-resight", value: num(t.estimate), range: `${num(t.estLower)} to ${num(t.estUpper)}`, gauge: { at: t.usable / t.areas }, sub: `${t.usable} of ${t.areas} area${t.areas === 1 ? "" : "s"} surveyed well enough` } : { label: "Estimated dogs", kind: "estimate", method: "population-mark-resight", value: "Not known", sub: "No usable sighting survey here." },
        t.coverage ? { label: "Vaccination coverage", kind: "estimate", method: "vaccination-coverage", value: pct(t.coverage.share), range: `${pct(t.coverage.lower)} to ${pct(t.coverage.upper)}`, gauge: { at: t.coverage.share, low: t.coverage.lower, high: t.coverage.upper, mark: l.d.target }, sub: `Target ${pct(l.d.target)}` } : { label: "Vaccination coverage", kind: "estimate", method: "vaccination-coverage", value: "Not known", sub: "No valid denominator without a survey." },
        { label: "Bites recorded", kind: "record", value: num(t.bites), gauge: { at: t.returnsDue ? t.returnsIn / t.returnsDue : 0 }, sub: missing ? `A minimum: ${missing} of ${t.returnsDue} returns missing` : "Every monthly return arrived" },
        { label: "Rabies confirmed", kind: "record", value: num(t.confirmed), gauge: { at: tested / Math.max(1, tested + t.suspected) }, sub: `${tested} tested, ${t.suspected} never tested` },
      ]} />
      <Briefing items={found} />
        </> },
        { id: "todo", label: "To do", node: <Block title="Needs attention" kind={["record", "estimate"]} method="attention" methodLabel="Rules" note="Choose one to see that area everywhere.">
          {due.length ? <><ul className="lb-list">{(all ? due : due.slice(0, 6)).map((a) => <li key={a.area + a.rule}><button type="button" onClick={() => l.setArea(a.area)} aria-label={`${a.area}: ${a.rule}. Show this area`}><b>{a.area}</b><span><strong>{a.rule}</strong><small>{a.reason}</small></span></button></li>)}</ul>
            {due.length > 6 ? <button type="button" className="lb-more" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${due.length}`}</button> : null}</> : <p className="lb-note">None of the rules applies to this area in these dates.</p>}
        </Block> },
        { id: "areas", label: "Areas", node: <Block title="Area by area" note="Choose an area to filter every page by it."><AreaTable /></Block> },
        { id: "months", label: "By month", node: <><Block title="By month" kind="record" action={<Choice label="Show" value={series} onChange={setSeries} options={(Object.keys(SERIES) as Series[]).map((s) => [s, SERIES[s]] as const)} />}>
        <Columns label={`${SERIES[series]} by month`} classes={["c-main"]} legend={series === "bites" ? <><Key className="c-main">All returns in</Key><Key className="c-main is-partial">Some returns missing, so a minimum</Key></> : undefined}
          bars={months.map((m) => { const some = series === "bites" && m.received < m.due; return { label: monthName(m.month), parts: [m[series]], partial: some, read: `${monthName(m.month)}: ${num(m[series])} ${SERIES[series].toLowerCase()}${some ? `, ${m.due - m.received} of ${m.due} returns missing` : ""}` }; })}
          table={{ head: ["Month", "Vaccinations", "Bites", "Sterilisations", "Returns in"], rows: months.map((m) => [monthName(m.month), num(m.vaccinations), num(m.bites), num(m.sterilised), `${m.received} of ${m.due}`]) }} />
      </Block>
          <More title="How complete the records are" kind="record"><ul className="lb-meters">{full.map((c) => <li key={c.label}><span>{c.label}</span><b className="num">{c.of ? pct(c.have / c.of) : "None due"}</b><i aria-hidden><i style={{ width: c.of ? pct(c.have / c.of, 1) : 0 }} /></i><small>{num(c.have)} of {num(c.of)}. {c.why}</small></li>)}</ul><Method id="completeness">Rules</Method></More></> },
        { id: "ask", label: "Ask", node: <Block title="Ask Kaju" note="Answers come from this dataset by written rules. No language model is used here.">
          <div className="lb-asks">{QUESTIONS.slice(0, 6).map((q) => <button key={q} type="button" disabled={k.busy} onClick={() => { k.setOpen(true); void k.ask(q); }}>{q}</button>)}</div>
        </Block> },
      ]} />
    </Page>
  );
}

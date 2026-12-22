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
import { Block, Choice, Figures, Method, Page } from "./ui";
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
    <Page kinds filters title="Overview" lead={<>A vaccination programme across {l.d.areas.length} invented areas laid on a map of Coimbatore. They are not municipal wards. <Link href={`${LAB_HOME}/data#provenance`}>Where the data comes from</Link></>}>
      <Briefing items={found} />
      <Figures items={[
        t.usable ? { label: "Estimated dogs", kind: "estimate", value: num(t.estimate), range: `${num(t.estLower)} to ${num(t.estUpper)}`, gauge: { at: t.usable / t.areas }, sub: `In ${t.usable} of ${t.areas} area${t.areas === 1 ? "" : "s"} with a usable survey. The range is sampling error only.` } : { label: "Estimated dogs", kind: "estimate", value: "Not known", sub: "No usable sighting survey here." },
        t.coverage ? { label: "Vaccination coverage", kind: "estimate", value: pct(t.coverage.share), range: `${pct(t.coverage.lower)} to ${pct(t.coverage.upper)}`, gauge: { at: t.coverage.share, low: t.coverage.lower, high: t.coverage.upper, mark: l.d.target }, sub: `Same areas, weighted by their dogs. Target ${pct(l.d.target)}.` } : { label: "Vaccination coverage", kind: "estimate", value: "Not known", sub: "No valid denominator without a survey." },
        { label: "Bites recorded", kind: "record", value: num(t.bites), gauge: { at: t.returnsDue ? t.returnsIn / t.returnsDue : 0 }, sub: missing ? `${missing} of ${t.returnsDue} monthly returns are missing, so this is a minimum.` : "Every monthly return arrived." },
        { label: "Rabies confirmed by laboratory", kind: "record", value: num(t.confirmed), gauge: { at: tested / Math.max(1, tested + t.suspected) }, sub: `${tested} suspect animals tested, ${t.suspected} not tested.` },
      ]} />
      <div className="lb-tools"><Method id="population-mark-resight">How dogs are estimated</Method><Method id="vaccination-coverage">How coverage is worked out</Method><Link href={`${LAB_HOME}/methods#validation`} className="lb-method">How far each method can be trusted</Link><Method id="absent">What is not modelled</Method></div>

      <div className="lb-two">
        <Block title="Needs attention" kind={["record", "estimate"]} method="attention" methodLabel="Rules">
          {due.length ? <><ul className="lb-list">{(all ? due : due.slice(0, 6)).map((a) => <li key={a.area + a.rule}><button type="button" onClick={() => l.setArea(a.area)} aria-label={`${a.area}: ${a.rule}. Show this area`}><b>{a.area}</b><span><strong>{a.rule}</strong><small>{a.reason}</small></span></button></li>)}</ul>
            {due.length > 6 ? <button type="button" className="lb-more" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${due.length}`}</button> : null}</> : <p className="lb-note">None of the rules applies to this area in these dates.</p>}
        </Block>
        <Block title="How complete the records are" kind="record" method="completeness" methodLabel="Rules">
          <ul className="lb-meters">{full.map((c) => <li key={c.label}><span>{c.label}</span><b className="num">{c.of ? pct(c.have / c.of) : "None due"}</b><i aria-hidden><i style={{ width: c.of ? pct(c.have / c.of, 1) : 0 }} /></i><small>{num(c.have)} of {num(c.of)}. {c.why}</small></li>)}</ul>
        </Block>
      </div>

      <Block title="By month" kind="record" action={<Choice label="Show" value={series} onChange={setSeries} options={(Object.keys(SERIES) as Series[]).map((s) => [s, SERIES[s]] as const)} />}>
        <Columns label={`${SERIES[series]} by month`} classes={["c-main"]} legend={series === "bites" ? <><Key className="c-main">All returns in</Key><Key className="c-main is-partial">Some returns missing, so a minimum</Key></> : undefined}
          bars={months.map((m) => { const some = series === "bites" && m.received < m.due; return { label: monthName(m.month), parts: [m[series]], partial: some, read: `${monthName(m.month)}: ${num(m[series])} ${SERIES[series].toLowerCase()}${some ? `, ${m.due - m.received} of ${m.due} returns missing` : ""}` }; })}
          table={{ head: ["Month", "Vaccinations", "Bites", "Sterilisations", "Returns in"], rows: months.map((m) => [monthName(m.month), num(m.vaccinations), num(m.bites), num(m.sterilised), `${m.received} of ${m.due}`]) }} />
      </Block>

      <Block title="Areas" note="Choose an area to filter every section by it. Click a heading to sort."><AreaTable /></Block>

      <Block title="Ask Kaju" note="Answers come from this dataset by written rules, with the method and limits. No language model is used here.">
        <div className="lb-asks">{QUESTIONS.slice(0, 6).map((q) => <button key={q} type="button" disabled={k.busy} onClick={() => { k.setOpen(true); void k.ask(q); }}>{q}</button>)}</div>
      </Block>
    </Page>
  );
}

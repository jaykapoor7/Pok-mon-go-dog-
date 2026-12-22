"use client";

import { useMemo } from "react";
import { applied, biteForecast, biteHotspots, monthly, pct, spearman, totals } from "@/research/analysis";
import { findings } from "@/research/findings";
import { areaAt } from "@/research/ingest";
import { Columns, Forecast, GridPlan, Key, Matrix, Scatter } from "./charts";
import { Block, DataTable, Figures, Findings, Method, More, Page, Views } from "./ui";
import { monthName, num, useLab } from "./data";

export function Surveillance() {
  const l = useLab(), t = useMemo(() => totals(l.rows), [l.rows]), months = useMemo(() => monthly(l.d, l.filter), [l.d, l.filter]);
  const hot = useMemo(() => biteHotspots(l.d, l.filter), [l.d, l.filter]), fc = useMemo(() => biteForecast(l.d, l.filter), [l.d, l.filter]);
  const matrix = useMemo(() => { const got = new Map(applied(l.d, l.filter).returns.map((r) => [r.area + r.month, r.received])); return l.rows.map((r) => ({ id: r.code, cells: months.map((m) => got.get(r.code + m.month) ?? null) })); }, [l.d, l.filter, l.rows, months]);
  const both = l.all.filter((r) => r.coverage && !r.survey!.unstable && r.biteRate !== null), rho = spearman(both.map((r) => r.coverage!.share), both.map((r) => r.biteRate!));
  const tested = t.confirmed + t.negative, suspects = tested + t.suspected, b = fc.result?.backtest, worse = b && b.naiveMae !== null && b.mae >= b.naiveMae;
  const next = useMemo(() => { const last = fc.months.at(-1); return (fc.result?.forecast ?? []).map((p, i) => { const d = new Date(`${last}-01T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + i + 1); return { label: monthName(d.toISOString().slice(0, 7)), mean: p.mean, lower: p.lower, upper: p.upper }; }); }, [fc]);
  const spots = hot.cells.filter((c) => c.band === "hot");
  const found = useMemo(() => findings("surveillance", { d: l.d, rows: l.all, filter: { areas: null, from: l.from, to: l.to } }), [l.d, l.all, l.from, l.to]);
  return (
    <Page kinds filters title="Surveillance" lead="What was reported, what was tested, and where silence may hide something.">
      <Views label="Surveillance" items={[
        { id: "summary", label: "Summary", node: <>
          <Figures items={[
        { label: "Bites recorded", kind: "record", value: num(t.bites), sub: "A minimum where returns are missing" },
        { label: "Monthly returns received", kind: "record", value: t.returnsDue ? pct(t.returnsIn / t.returnsDue) : "None due", sub: `${t.returnsIn} of ${t.returnsDue}` },
        { label: "Suspect animals tested", kind: "record", value: suspects ? pct(tested / suspects) : "None reported", sub: `${tested} of ${suspects}` },
        { label: "Confirmed", kind: "record", value: num(t.confirmed), sub: tested ? `Of ${tested} tested, not of all suspects` : "None tested" },
      ]} />
          <Findings items={found} note={l.area ? "Findings compare areas, so they always read all of them." : undefined} />
        </> },
        { id: "bites", label: "Bites", node: <>
          <Block title="Bites by month" kind="record">
        <Columns label="Bites recorded by month" classes={["c-main"]} legend={<><Key className="c-main">All returns in</Key><Key className="c-main is-partial">Some returns missing, so a minimum</Key></>}
          bars={months.map((m) => ({ label: monthName(m.month), parts: [m.bites], partial: m.received < m.due, read: `${monthName(m.month)}: ${m.bites} bites${m.received < m.due ? `, ${m.due - m.received} of ${m.due} returns missing` : ", all returns in"}` }))}
          table={{ head: ["Month", "Bites", "Returns in", "Returns due"], rows: months.map((m) => [monthName(m.month), m.bites, m.received, m.due]) }} />
      </Block>
          <More title="Which returns arrived" kind="record"><p className="lb-note">A hatched month is unknown. It is not a month without bites. <Method id="completeness">Rules</Method></p>
        <div className="lb-legend"><Key className="is-in">Received</Key><Key className="is-hatch">Missing</Key></div>
        <Matrix label="Monthly bite returns by area" months={months.map((m) => ({ id: m.month, label: monthName(m.month) }))} rows={matrix} /></More>
        </> },
        { id: "hotspots", label: "Hotspots", node: <>
          <Block title="Where bites concentrate" kind={["record", "estimate"]} method="hotspot-getis-ord" note={`${spots.length} of ${hot.cells.length} squares hold more bites than chance would give. These are counts, not rates, and a square with missing returns can look quiet when it is not.`}>
        <GridPlan label="Bites recorded in each 1 km square" cols={hot.cols} rows={hot.rows} legend={<><Key className="is-hot">More than chance</Key><Key className="is-cell">Within chance</Key></>}
          cells={hot.cells.map((c) => ({ col: c.col, row: c.row, text: String(c.value), className: c.band === "hot" ? "is-hot" : c.band === "cold" ? "is-cold" : "", title: `${areaAt(l.d, (c.col + .5) * 1000, (c.row + .5) * 1000)}: ${c.value} bites, z ${c.z.toFixed(1)}. ${c.band === "hot" ? "More than chance would give." : c.band === "cold" ? "Fewer than chance would give." : "Within what chance would give."}` }))}
          table={{ head: ["Square, in area", "Bites", "z"], rows: (spots.length ? spots : hot.cells.slice(0, 6)).map((c) => [`${c.col + 1} east, ${c.row + 1} north, ${areaAt(l.d, (c.col + .5) * 1000, (c.row + .5) * 1000)}`, c.value, c.z.toFixed(1)]) }} />
      </Block>
          <More title="Is low coverage linked to more bites?" kind="estimate"><p className="lb-note">{`No causal claim. Across ${both.length} areas with a usable survey the rank correlation is ${rho.toFixed(2)}. No effect of vaccination on bites was built into this data, so any pattern here is chance.`}</p>
        <Scatter label="Coverage beside bite rate, by area" xLabel="Coverage after Round 2" yLabel="Bites a year per 1,000 estimated dogs" points={both.map((r) => ({ id: r.code, x: r.coverage!.share, y: r.biteRate! }))}
          table={{ head: ["Area", "Coverage", "Bites a year per 1,000 dogs"], rows: both.map((r) => [r.code, pct(r.coverage!.share), r.biteRate!]) }} /></More>
        </> },
        { id: "tests", label: "Tests", node: <>
          <Block title="Suspect animals by month" kind="record">
        <Columns label="Suspect animals by month" classes={["c-confirmed", "c-suspected", "c-negative"]} height={160} legend={<><Key className="c-confirmed">Laboratory confirmed</Key><Key className="c-suspected">Suspected, not tested</Key><Key className="c-negative">Tested negative</Key></>}
          bars={months.map((m) => ({ label: monthName(m.month), parts: [m.confirmed, m.suspected, m.negative], read: `${monthName(m.month)}: ${m.confirmed} confirmed, ${m.suspected} suspected and not tested, ${m.negative} negative` }))}
          table={{ head: ["Month", "Confirmed", "Suspected, not tested", "Negative"], rows: months.map((m) => [monthName(m.month), m.confirmed, m.suspected, m.negative]) }} />
      </Block>
          <More title="Areas with the most untested animals" kind="record"><DataTable caption="Suspect animals by area" rows={l.rows.filter((r) => r.suspected + r.confirmed + r.negative)} id={(r) => r.code} start={{ key: "s", down: true }} columns={[
          { key: "a", label: "Area", cell: (r) => r.code, sort: (r) => r.code }, { key: "s", label: "Not tested", num: true, cell: (r) => r.suspected, sort: (r) => r.suspected },
          { key: "c", label: "Confirmed", num: true, cell: (r) => r.confirmed, sort: (r) => r.confirmed }, { key: "n", label: "Negative", num: true, cell: (r) => r.negative, sort: (r) => r.negative },
          { key: "p", label: "Share tested", num: true, cell: (r) => pct((r.confirmed + r.negative) / (r.suspected + r.confirmed + r.negative)), sort: (r) => (r.confirmed + r.negative) / (r.suspected + r.confirmed + r.negative) },
        ]} /></More>
        </> },
        { id: "forecast", label: "Forecast", node: <Block id="forecast" title="Bite forecast" kind={["record", "estimate"]} method="holt-winters" note={b ? `${worse ? "Do not plan on this." : "Use with care."} Tested on ${b.origins} earlier points, its average error was ${b.mae.toFixed(1)} bites a month, against ${b.naiveMae?.toFixed(1)} from simply repeating the last month${worse ? ". It does no better than that." : "."}` : undefined}>
        {fc.result && next.length ? <Forecast label="Bites a month, recorded and forecast" past={fc.months.map((m, i) => ({ label: monthName(m), value: fc.series[i] }))} next={next}
          table={{ head: ["Month", "Expected", "Low", "High"], rows: next.map((p) => [p.label, p.mean.toFixed(0), Math.max(0, p.lower).toFixed(0), p.upper.toFixed(0)]) }} /> : <p className="lb-note">Too few months in this selection to forecast. {fc.reason}</p>}
      </Block> },
      ]} />
    </Page>
  );
}

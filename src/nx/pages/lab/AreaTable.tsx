"use client";

import { pct, type AreaRow } from "@/research/analysis";
import { DataTable, Unknown, type Column } from "./ui";
import { num, useLab } from "./data";

const range = (a: string, b: string) => <small className="lb-range">{a} to {b}</small>;
const COLUMNS: Column<AreaRow>[] = [
  { key: "code", label: "Area", cell: (r) => r.code, sort: (r) => r.code },
  { key: "dogs", label: "Estimated dogs", num: true, kind: "estimate", cell: (r) => (r.population ? <>{num(r.population.estimate)}{range(num(r.population.lower), num(r.population.upper))}</> : <Unknown>No survey</Unknown>), sort: (r) => r.population?.estimate ?? null },
  { key: "density", label: "Per km²", num: true, kind: "estimate", cell: (r) => (r.density ? num(r.density.estimate) : <Unknown />), sort: (r) => r.density?.estimate ?? null },
  { key: "reg", label: "Registered", num: true, kind: "record", cell: (r) => num(r.registered), sort: (r) => r.registered },
  { key: "cov", label: "Coverage", num: true, kind: "estimate", cell: (r) => (r.coverage ? <>{pct(r.coverage.share)}{r.survey!.unstable ? <small className="lb-range">Small survey</small> : range(pct(r.coverage.lower), pct(r.coverage.upper))}</> : <Unknown>No valid denominator</Unknown>), sort: (r) => r.coverage?.share ?? null },
  { key: "bites", label: "Bites", num: true, kind: "record", cell: (r) => num(r.bites), sort: (r) => r.bites },
  { key: "ret", label: "Returns in", num: true, kind: "record", cell: (r) => `${r.returnsIn} of ${r.returnsDue}`, sort: (r) => (r.returnsDue ? r.returnsIn / r.returnsDue : null) },
  { key: "conf", label: "Confirmed", num: true, kind: "record", cell: (r) => num(r.confirmed), sort: (r) => r.confirmed },
];
export function AreaTable() {
  const l = useLab();
  return <DataTable caption="Simulated areas" columns={COLUMNS} rows={l.all} id={(r) => r.code} cap={8} picked={l.area} onPick={(r) => l.setArea(l.area === r.code ? null : r.code)} />;
}

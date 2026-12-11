/* What a pin draws: its recipe, run again on the current rows. A pin made
   on one dataset and read on another says what it is missing instead of
   drawing something wrong. */

import { applyFilters, int, type Dataset, type Filters } from "../explorer/data";
import { clean } from "./schema";
import { coverageSpec, deriveCoverage, planSpec, runCoverage, runPlan, versionOf } from "./fit";
import { MiniBars, MiniCoverage, MiniLine, MiniMap, MiniPlan, VerdictKey } from "./minis";
import type { EntityDef, PinSpec } from "./state";

const pct = (v: number) => `${Math.round(v * 100)}%`;

/** The filters, said in a line: "Ward 05 · Last 12 months · Vaccination: Not vaccinated". */
export function filterLine(ds: Dataset, f: Filters, opts: { area?: boolean } = {}): string {
  const parts: string[] = [];
  if (f.area && opts.area !== false) parts.push(f.area);
  if (f.range && ds.months.length > 1) {
    const a = ds.months[f.range[0]], b = ds.months[f.range[1]];
    const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const lab = (o: number) => `${M[o % 12]} ${Math.floor(o / 12)}`;
    parts.push(a === b ? lab(a) : `${lab(a)} to ${lab(b)}`);
  }
  for (const [k, v] of Object.entries(f.cats)) if (v) parts.push(`${ds.fields.find((x) => x.key === k)?.label ?? k}: ${v}`);
  return parts.length ? parts.join(" · ") : `All ${ds.records}`;
}

export function PinBody({ pin, ds, e, big = false }: { pin: PinSpec; ds: Dataset; e: EntityDef; big?: boolean }) {
  const f = clean(pin.f, ds);
  const missing = (what: string) => <p className="ws-mini-note">This needs {what}, which this dataset does not have.</p>;
  switch (pin.k) {
    case "map": {
      const m = ds.measures.find((x) => x.id === pin.m);
      if (!m) return missing("the measure it was made with");
      return <MiniMap ds={ds} rows={applyFilters(ds, f, { area: true })} m={m} sel={f.area} />;
    }
    case "chart": {
      const m = ds.measures.find((x) => x.id === pin.m);
      if (!m) return missing("the measure it was made with");
      if (pin.by !== "_a" && !ds.fields.some((x) => x.key === pin.by) && !(ds.groups ?? []).some((g) => g.key === pin.by)) return missing(`the column ${pin.by}`);
      if (pin.by === "_a" && !ds.areas.length) return missing("a place column");
      return <MiniBars ds={ds} rows={applyFilters(ds, f, { area: pin.by === "_a" })} m={m} by={pin.by} n={big ? 8 : 6} order={(ds.groups ?? []).find((g) => g.key === pin.by)?.order} />;
    }
    case "time": {
      const m = ds.measures.find((x) => x.id === pin.m);
      if (!m) return missing("the measure it was made with");
      return <MiniLine ds={ds} rows={applyFilters(ds, f, { time: true })} m={m} range={f.range} />;
    }
    case "rows": {
      const rows = applyFilters(ds, f);
      const count = ds.measures.find((x) => x.kind === "count") ?? ds.measures[0];
      return (
        <div className="ws-pin-rows">
          <p className="ws-big"><b>{int(rows.length)}</b> <span>of {int(ds.rows.length)} {ds.records}</span></p>
          {ds.areas.length ? <MiniMap ds={ds} rows={applyFilters(ds, f, { area: true })} m={count} sel={f.area} labels={false} /> : null}
        </div>
      );
    }
    case "coverage": {
      const d = deriveCoverage(ds, e, applyFilters(ds, f, { area: true }));
      if (!d) return missing("a place column and a vaccination status column");
      const r = runCoverage(d);
      if (!r.ok) return <p className="ws-mini-note">{r.reason}</p>;
      return (
        <div className="ws-pin-model">
          <p className="ws-pin-sum"><b>{r.output.reached} of {r.output.rows.length}</b> {ds.nouns} reached {pct(r.output.target)}. Overall {pct(r.output.pooled.coverage)} ({pct(r.output.pooled.lower)} to {pct(r.output.pooled.upper)}).</p>
          <MiniCoverage out={r.output} rows={big ? undefined : 8} />
          <VerdictKey out={r.output} />
          <p className="ws-pin-ver">{coverageSpec().name} {versionOf(coverageSpec())}</p>
        </div>
      );
    }
    case "plan": {
      const d = deriveCoverage(ds, e, applyFilters(ds, f, { area: true }));
      if (!d) return missing("a place column and a vaccination status column");
      const c = runCoverage(d);
      if (!c.ok) return <p className="ws-mini-note">{c.reason}</p>;
      const p = runPlan(c.output, pin.p);
      if (!p.ok) return <p className="ws-mini-note">{p.reason}</p>;
      return (
        <div className="ws-pin-model">
          <p className="ws-pin-sum"><b>{p.output.used} team-days</b> to {p.output.tasks.length} {ds.nouns}; {p.output.reaching} of {p.output.rows.length} would reach {pct(p.output.target)}. {int(pin.p.pop)} in each {ds.noun}, your estimate.</p>
          <MiniPlan out={p.output} noun={ds.noun} rows={big ? undefined : 6} many={`${e.name.toLowerCase()}s`} />
          <p className="ws-pin-ver">{planSpec().name} {versionOf(planSpec())} · draft, not sent</p>
        </div>
      );
    }
  }
}

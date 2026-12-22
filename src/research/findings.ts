import { biteForecast, biteHotspots, pct, planFor, sightingsToSettle, spearman, totals, type AreaRow, type Filter, type PlanInput } from "./analysis";
import checks from "./evaluation.json";
import { areaAt } from "./ingest";
import type { FieldData } from "./types";

/* What the figures mean. Each finding is worked out from the same analysis as the charts, and is left out when the records do
   not support it: what stands out, why, how sure that is, and what a programme could do next. Findings compare areas, so they
   always read every area, whatever area is chosen. */

export type Finding = { id: string; say: string; why: string; sure: string; act: string };
export type Topic = "overview" | "population" | "vaccination" | "surveillance";
type Input = { d: FieldData; rows: AreaRow[]; filter: Filter };

const n = (v: number) => Math.round(v).toLocaleString("en-GB");
const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const codes = (rs: AreaRow[]) => list(rs.map((r) => r.code));
const plural = (v: number, one: string, many = `${one}s`) => `${n(v)} ${v === 1 ? one : many}`;
const good = (r: AreaRow) => !!r.population && !r.survey!.unstable;
/** Place in a ranking, 1 for the largest. */
const place = (rs: AreaRow[], r: AreaRow, g: (r: AreaRow) => number) => 1 + rs.filter((x) => g(x) > g(r)).length;
const middle = (v: number[]) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** The area where separate kinds of evidence point the same way. */
function converging({ d, rows, filter }: Input): Finding | null {
  const hot = biteHotspots(d, filter).cells.filter((c) => c.band === "hot").map((c) => areaAt(d, (c.col + 0.5) * 1000, (c.row + 0.5) * 1000)), rated = rows.filter((r) => good(r) && r.biteRate !== null);
  const scored = rows.map((r) => {
    const squares = hot.filter((a) => a === r.code).length, signs: string[] = [];
    if (good(r) && r.coverage!.verdict === "not-reached") signs.push(`coverage is below ${pct(d.target)} across its whole interval (${pct(r.coverage!.lower)} to ${pct(r.coverage!.upper)})`);
    if (squares) signs.push(`it holds ${squares === hot.length ? `all ${hot.length}` : `${squares} of the ${hot.length}`} squares with more recorded bites than chance would give`);
    if (r.suspected >= 3 && r.suspected > r.confirmed + r.negative) signs.push(`${r.suspected} of its ${r.suspected + r.confirmed + r.negative} suspect animals were never tested`);
    return { r, squares, signs };
  }).sort((a, b) => b.signs.length - a.signs.length || b.r.bites - a.r.bites), top = scored[0];
  if (!top || top.signs.length < 2) return null;
  const { r, squares, signs } = top, rate = rated.includes(r) ? place(rated, r, (x) => x.biteRate!) : null, need = good(r) ? r.coverage!.toTarget : null;
  return { id: "converging", say: `${r.code} is where the evidence points the same way.`, why: `In ${r.code}, ${list(signs)}.`,
    sure: [squares ? "The squares count bites, so more dogs or people could explain them." : "", rate ? `Allowing for its number of dogs, ${r.code} still ranks ${rate} of the ${rated.length} areas whose bite rates can be compared.` : "Its bite rate cannot be compared without a usable survey."].filter(Boolean).join(" "),
    act: `Look at ${r.code} first.${need ? ` About ${n(need)} more dogs vaccinated would bring its estimate to ${pct(d.target)}.` : ""}${r.suspected ? " Sample the next suspect animal there: the untested ones are past recovery." : ""}` };
}
/** Areas the round missed that are still reporting. */
function missed({ d, rows }: Input): Finding | null {
  const out = rows.filter((r) => !r.roundMarked); if (!out.length) return null;
  const bites = out.reduce((s, r) => s + r.bites, 0), suspects = out.reduce((s, r) => s + r.suspected + r.confirmed + r.negative, 0), round = d.rounds.at(-1)!.label;
  return { id: "missed", say: `${round} missed ${plural(out.length, "area")} that still report${out.length === 1 ? "s" : ""} bites.`, why: `${codes(out)} had no vaccinations and no survey, yet sent in ${plural(bites, "bite")} and ${plural(suspects, "suspect animal")}.`,
    sure: "The bites are counted. The number of dogs there, and what share are protected, is not known, so no plan here can include them.", act: `Make a short visit to ${codes(out)}: vaccinate, then survey a few days later. Until then their need cannot be ranked against the others.` };
}
function verdicts({ d, rows }: Input): Finding | null {
  const t = totals(rows); if (!t.coverage) return null;
  const open = rows.filter((r) => good(r) && r.coverage!.verdict === "uncertain").map((r) => ({ r, need: sightingsToSettle(r, d.target) })), can = open.filter((x) => x.need !== null).sort((a, b) => a.need! / a.r.survey!.seen - b.need! / b.r.survey!.seen), cannot = open.filter((x) => x.need === null).map((x) => x.r);
  return { id: "verdicts", say: t.reached ? `${plural(t.reached, "area is", "areas are")} shown to have reached ${pct(d.target)}.` : `No area is shown to have reached ${pct(d.target)}.`,
    why: `Of ${t.usable} areas with a usable survey, ${t.notReached} ${t.notReached === 1 ? "is" : "are"} shown to be below it and ${t.uncertain} could be on either side. The average, weighted by dogs, is ${pct(t.coverage.share)} (${pct(t.coverage.lower)} to ${pct(t.coverage.upper)}).`,
    sure: `A clear verdict is rarely wrong: ${checks.usual.verdictsWrong}% of the time in ${checks.runs} simulated programmes. Leaving an area open is the honest answer when the survey was small.`,
    act: can.length ? `After the next round, a longer survey could settle ${plural(can.length, "open area")}: for example ${list(can.slice(0, 2).map((x) => `${x.r.code} at about ${n(x.need!)} dogs seen instead of ${n(x.r.survey!.seen)}`))}.${cannot.length ? ` In ${codes(cannot)} the answer is too near ${pct(d.target)} for any survey to settle, so vaccinate instead of measuring again.` : ""}` : cannot.length ? `In ${codes(cannot)} the answer is too near ${pct(d.target)} for a survey to settle. Vaccinate instead of measuring again.` : "Survey the areas that have none next." };
}
function register({ rows }: Input): Finding | null {
  const us = rows.filter(good); if (us.length < 5) return null;
  const rho = spearman(us.map((r) => r.registered), us.map((r) => r.population!.estimate)), low = [...us].sort((a, b) => a.registerShare! - b.registerShare!)[0], high = [...us].sort((a, b) => b.registerShare! - a.registerShare!)[0];
  return { id: "register", say: rho < 0.7 ? "The register does not show where the dogs are." : "The register roughly follows where the dogs are.",
    why: `${low.code} has ${n(low.registered)} animals registered against about ${n(low.population!.estimate)} dogs (${pct(low.registerShare!)}). ${high.code} has ${n(high.registered)} against about ${n(high.population!.estimate)} (${pct(high.registerShare!)}). Ranking the ${us.length} usable areas by register and by estimate gives a correlation of only ${rho.toFixed(2)}, where 1 is the same order.`,
    sure: "The register is counted. The estimates carry the ranges below, and the difference between these two areas is far larger than those ranges.", act: `Plan doses and staff from the estimates, not the register. Do not read ${low.code}'s short register as few dogs.` };
}
function low(): Finding {
  return { id: "low", say: "These estimates are more likely to be low than high.", why: "A dog that is easy to approach is both vaccinated and noticed more often. That makes the marked share look larger and the total smaller, in every area at once.",
    sure: `In ${checks.runs} simulated programmes the total came out ${Math.abs(checks.usual.populationError)}% low on average, and its 95% range held the true number ${checks.usual.populationHeld}% of the time. If dogs differ twice as much, it is ${Math.abs(checks.double.populationError)}% low and the range holds it only ${checks.double.populationHeld}% of the time.`,
    act: "Repeat the survey on a second day in a few areas. One pass cannot show how far dogs differ; two can begin to. Order vaccine for the upper end of the range." };
}
function largest({ d, rows }: Input): Finding | null {
  const us = rows.filter((r) => good(r) && (r.coverage!.toTarget ?? 0) > 0).sort((a, b) => b.coverage!.toTarget! - a.coverage!.toTarget!), all = us.reduce((s, r) => s + r.coverage!.toTarget!, 0); if (us.length < 2) return null;
  const top = us.slice(0, 2), of = top.reduce((s, r) => s + r.coverage!.toTarget!, 0);
  return { id: "largest", say: `${codes(top)} hold ${pct(of / all)} of the known shortfall.`, why: `About ${n(all)} more dogs would bring every usable area's estimate to ${pct(d.target)}. ${list(top.map((r) => `${r.code} needs about ${n(r.coverage!.toTarget!)}`))}.`,
    sure: "Worked out from the estimates, so it shares their error and is probably a little low. Areas without a usable survey are not in it.", act: `Spreading teams evenly would leave ${top[0].code} short. Give it days in proportion to its gap; Scenarios shows what a set number of days can do.` };
}
function silence({ rows }: Input): Finding | null {
  const got = rows.filter((r) => r.returnsIn), rate = (r: AreaRow) => r.bites / r.returnsIn; if (got.length < 5) return null;
  const r = [...got].sort((a, b) => place(got, b, (x) => x.bites) - place(got, b, rate) - (place(got, a, (x) => x.bites) - place(got, a, rate)))[0], was = place(got, r, (x) => x.bites), now = place(got, r, rate); if (was - now < 3) return null;
  return { id: "silence", say: `${r.code} looks quiet because its returns are missing.`, why: `It ranks ${was} of ${got.length} for recorded bites, but only ${r.returnsIn} of ${r.returnsDue} monthly returns arrived. For each return received it averages ${rate(r).toFixed(1)} bites, which ranks ${now}.`,
    sure: "This assumes the missing months were like the ones that arrived. If returns went missing in busy months, the true figure is higher.", act: `Ask ${r.code} for the ${plural(r.returnsDue - r.returnsIn, "missing return")} before treating it as low risk.` };
}
function untested({ rows }: Input): Finding | null {
  const t = totals(rows), all = t.suspected + t.confirmed + t.negative; if (!t.suspected) return null;
  const by = [...rows].sort((a, b) => b.suspected - a.suspected), half: AreaRow[] = []; let k = 0; for (const r of by) { if (k * 2 >= t.suspected) break; half.push(r); k += r.suspected; }
  return { id: "untested", say: `Between ${n(t.confirmed)} and ${n(t.confirmed + t.suspected)} of ${n(all)} suspect animals were rabid. The records cannot say more.`, why: `${n(t.confirmed)} tested positive and ${n(t.negative)} negative. The other ${n(t.suspected)} were never tested, and ${plural(half.length, "area holds", "areas hold")} half of them: ${codes(half)}.`,
    sure: "The two ends are certain, given accurate tests. Applying the positive share of tested animals to the rest would be a guess, because the most suspicious animals tend to be tested.", act: `Those animals can no longer be tested. Give ${codes(half.slice(0, 3))} sampling kits and a route to a laboratory first, so the next range is narrower.` };
}
function ratesOf({ d, rows, filter }: Input): Finding | null {
  const rated = rows.filter((r) => good(r) && r.biteRate !== null).sort((a, b) => b.biteRate! - a.biteRate!); if (rated.length < 5) return null;
  const mid = middle(rated.map((r) => r.biteRate!)), top = rated.filter((r) => r.biteRate! >= mid * 1.5), hot = new Set(biteHotspots(d, filter).cells.filter((c) => c.band === "hot").map((c) => areaAt(d, (c.col + 0.5) * 1000, (c.row + 0.5) * 1000))); if (!top.length) return null;
  const hidden = top.filter((r) => !hot.has(r.code));
  return { id: "rates", say: `${codes(top)} ${top.length === 1 ? "has" : "have"} high bite rates, not only high counts.`, why: `${list(top.map((r) => `${r.code} records about ${n(r.biteRate!)}`))} bites a year for each 1,000 estimated dogs. The middle area records ${n(mid)}.${hidden.length ? ` The square map alone would miss ${codes(hidden)}.` : ""}`,
    sure: "The number of dogs is an estimate, so each rate is too. People, not dogs, report bites, and this data holds no human population to compare against.", act: `Ask what differs in ${codes(top)}: feeding places, waste, schools or how bites are reported. The data shows where, not why.` };
}
function forecast({ d, filter }: Input): Finding | null {
  const b = biteForecast(d, filter).result?.backtest; if (!b || b.naiveMae === null || b.mae < b.naiveMae) return null;
  return { id: "forecast", say: "Do not plan on the bite forecast.", why: `Tested on earlier months it was wrong by ${b.mae.toFixed(1)} bites a month on average. Repeating the last month was wrong by ${b.naiveMae.toFixed(1)}.`, sure: `The same holds more widely: across ${checks.runs} simulated programmes it beat repeating the last month ${checks.forecastBeatsNaive}% of the time.`, act: "Use the last few months as they are. A useful forecast needs at least two full years, so that seasons can be seen." };
}

const TOPICS: Record<Topic, ((x: Input) => Finding | null)[]> = {
  overview: [converging, missed, verdicts, silence], population: [register, low], vaccination: [verdicts, largest, missed], surveillance: [untested, silence, ratesOf, forecast],
};
export const findings = (topic: Topic, x: Input): Finding[] => TOPICS[topic].map((f) => f(x)).filter((f) => f !== null);

/** What the chosen plan means, for the assumptions on screen. */
export function planFindings(rows: AreaRow[], p: PlanInput): Finding[] {
  const r = planFor(rows, p); if ("error" in r) return [];
  const best = r.strategies[0], budget = p.teams * p.days, all = r.usable.length, days = Array.from({ length: 60 }, (_, i) => i + 1).find((q) => { const x = planFor(rows, { ...p, days: q }); return !("error" in x) && x.strategies[0].reaching === all; });
  const enough = best.reaching === all, need = days ? days * p.teams : null;
  return [
    { id: "limit", say: enough ? "Knowledge limits this plan, not team-days." : `Team-days limit this plan, and so does what was never surveyed.`, why: `${best.reaching} of ${all} plannable areas would reach ${pct(p.target)} with ${plural(budget, "team-day")}.${need ? ` ${need <= budget ? `As few as ${n(need)} would be enough` : `About ${n(need)} would bring in all ${all}`}.` : ""} The other ${r.excluded.length} areas cannot be planned at any budget.`,
      sure: "It rests on the assumed dogs in each area and dogs vaccinated a day. Change either above to see what gives.", act: need && need <= budget ? `Spend the ${plural(budget - need, "spare team-day")} surveying ${list(r.excluded.map((x) => x.code))}.` : `Set aside some days for surveys in ${list(r.excluded.map((x) => x.code))}, even at the cost of one finished area.` },
    { id: "margin", say: "Aim above the target, not at it.", why: `The plan stops at the exact number of dogs the estimate asks for. If there are more dogs than estimated, the area falls short.`,
      sure: `In ${checks.runs} simulated programmes with the starting assumptions, ${checks.usual.planKept}% of the areas planned to reach 70% truly did. Planning them to 75% raised that to ${checks.usual.planSpareKept}%.`, act: `Set the target to ${pct(Math.min(0.95, p.target + 0.05))} above and see what it costs in team-days.` },
  ];
}

/* ════════════════════════════════════════════════════════════════════
   Kaju, as this page can honestly show it: fixed rules, in the browser.

   A question is read for what it asks (a count, a ranking of areas, a
   change over time, coverage, or a plan) and for what it narrows to (a
   place, a category, a time window). Each step it takes is a call to the
   same functions the rest of the workspace uses, and is listed with the
   dataset or model it used. The answer is one line, and the thing it
   made (a chart, a filtered view, a model run, a draft plan) can be
   pinned. A question outside these rules gets a plain reply saying what
   it can answer. In the product Kaju uses a language model with the
   same tools, and nothing it drafts is sent without a person's approval.
   ════════════════════════════════════════════════════════════════════ */

import { MIN_N, applyFilters, distinct, fmt, groupBy, int, measure, rangeLabel, type Dataset, type Filters, type Measure, type Row } from "../explorer/data";
import { coverageSpec, deriveCoverage, fits, planSpec, runCoverage, runPlan, versionOf } from "./fit";
import type { EntityDef, PinSpec, PlanParams } from "./state";
import { title as dsTitle } from "./state";

export type KStep = { text: string; src: string };
export type KRun = { q: string; ok: boolean; steps: KStep[]; answer: string; pin?: PinSpec };
export type KCtx = { ds: Dataset; e: EntityDef; plan: PlanParams };

export const CAN_ANSWER = "I can answer questions about counts, areas, time and coverage in this dataset.";

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const has = (q: string, re: RegExp) => re.test(q);
const lowerFirst = (s: string) => (/^[A-Z][a-z]/.test(s) && !/^(Ward|Block|Site|Cell)\b/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
const pct = (v: number) => `${Math.round(v * 100)}%`;

function norm(q: string) {
  return q.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9%.,'\s-]/g, " ").replace(/\s+/g, " ").trim();
}

/* ── what the question narrows to ──────────────────────────────────────── */

function areaIn(q: string, ds: Dataset): string | null {
  for (const a of ds.areas) {
    const m = /^(.*?)[\s_-]*0*(\d+)$/.exec(a.id);
    const re = m && m[1] ? new RegExp(`\\b${esc(m[1].toLowerCase())}\\s*0*${m[2]}\\b`) : new RegExp(`(^|\\s)${esc(a.id.toLowerCase())}(\\s|$|[?.,])`);
    if (re.test(q)) return a.id;
  }
  return null;
}

function catsIn(q: string, ds: Dataset): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of ds.filters) {
    const vals = distinct(ds.rows, k).sort((a, b) => b.length - a.length);
    const hit = vals.find((v) => new RegExp(`(^|[\\s,])${esc(v.toLowerCase())}($|[\\s?.,])`).test(q));
    if (hit) out[k] = hit;
  }
  return out;
}

const WORDN: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, nine: 9, twelve: 12, eighteen: 18, "twenty-four": 24 };
function rangeIn(q: string, ds: Dataset): { range: [number, number]; said: string } | null {
  const N = ds.months.length;
  if (N < 2) return null;
  const last = /\b(?:last|past|recent)\s+(\d+|[a-z-]+)\s+months?\b/.exec(q);
  if (last) {
    const k = Number(last[1]) || WORDN[last[1]] || 0;
    if (k >= 1 && k < N) return { range: [N - k, N - 1], said: `last ${k} ${plural(k, "month", "months")}` };
  }
  if (/\blast year\b|\bpast year\b|\blast 12 months\b/.test(q) && N > 12) return { range: [N - 12, N - 1], said: "last 12 months" };
  const y = /\b(?:in|during|for|of)\s+(19\d\d|20\d\d)\b/.exec(q) ?? /\b(20\d\d)\b/.exec(q);
  if (y) {
    const idx = ds.months.map((o, i) => (Math.floor(o / 12) === Number(y[1]) ? i : -1)).filter((i) => i >= 0);
    if (idx.length) return { range: [idx[0], idx[idx.length - 1]], said: y[1] };
  }
  return null;
}

function measureIn(q: string, ds: Dataset): Measure | null {
  for (const m of ds.measures) {
    if (m.kind === "count") continue;
    const words = m.label.toLowerCase().split(/[\s-]+/).filter((w) => w.length >= 5 && !["share", "records", "visits", "number"].includes(w));
    if (words.some((w) => q.includes(w.slice(0, 6)))) return m;
    const fl = m.field ? ds.fields.find((f) => f.key === m.field)?.label.toLowerCase() : undefined;
    if (fl && fl.length >= 3 && new RegExp(`\\b${esc(fl)}`).test(q)) return m;
  }
  return null;
}

function groupIn(q: string, ds: Dataset): { key: string; label: string; many: string } | null {
  for (const k of ds.filters) {
    const label = ds.fields.find((f) => f.key === k)?.label ?? k;
    if (new RegExp(`\\b(by|which|what|each|per)\\s+${esc(label.toLowerCase())}`).test(q)) return { key: k, label, many: "groups" };
  }
  if (ds.areaField && ds.areas.length) return { key: "_a", label: ds.noun[0].toUpperCase() + ds.noun.slice(1), many: ds.nouns };
  const k = ds.filters[0];
  if (!k) return null;
  const label = ds.fields.find((f) => f.key === k)?.label ?? k;
  return { key: k, label, many: "groups" };
}

/* ── words the rules can read ─────────────────────────────────────────── */

const STOP = new Set(("a an the of in on at for to by with and or but is are was were be been has have had do does did there their this that these those it its " +
  "they them we you i me my our your show tell give list find get see please can could would will each every all any both per over under above below than then " +
  "from into across between during since until about how many much what which where when who whose why number total count counts amount more most less least " +
  "few fewer fewest high higher highest low lower lowest top bottom best worst big bigger biggest small smaller smallest large larger largest rank ranking ranked " +
  "compare compared change changed changing changes trend trends time times month months monthly year years yearly week weeks day days last past recent recently " +
  "next new now today steady rise rose rising fall fell falling grow grew growing increase increased increasing decrease decreased decreasing reach reached " +
  "reaching target threshold coverage plan plans team teams send allocate deploy go going round should share rate percent percentage value overall average mean " +
  "so far yet still not no yes only just seen recorded logged got need needs needed done made happen happened went take taken been one two three four five six " +
  "nine twelve eighteen lot lots whole entire jan feb mar apr may jun jul aug sep sept oct nov dec january february march april june july august september october " +
  "november december row rows record records entry entries item items").split(" "));
const SAMPLE_WORDS: Record<string, string> = {
  canine: "dog dogs animal animals stray strays",
  livestock: "herd herds animal animals livestock farm farms",
  coldchain: "vaccine vaccines dose doses fridge fridges facility facilities temperature temperatures",
};
const stem = (w: string) => w.replace(/'s$/, "").replace(/ies$/, "y").replace(/([^s])s$/, "$1");
const words = (s: string) => s.toLowerCase().split(/[^a-z0-9%]+/).filter(Boolean);

/** Every word this dataset gives a meaning to: its columns, its values, its places and its measures. */
function vocabulary(ds: Dataset, e: EntityDef): Set<string> {
  const v = new Set<string>();
  const add = (s: string) => { for (const w of words(s)) v.add(stem(w)); };
  add(`${ds.records} ${ds.noun} ${ds.nouns} ${e.name} ${SAMPLE_WORDS[ds.id] ?? ""}`);
  for (const f of ds.fields) {
    add(`${f.label} ${f.key} ${f.unit ?? ""}`);
    if (f.type === "category" || f.type === "area") { const vals = distinct(ds.rows, f.key); if (vals.length <= 60) for (const x of vals) add(x); }
  }
  for (const a of ds.areas) add(a.id);
  for (const m of ds.measures) add(`${m.label} ${m.unit}`);
  return v;
}
function unknownWord(q: string, ds: Dataset, e: EntityDef): string | null {
  const v = vocabulary(ds, e);
  for (const w of words(q)) {
    if (w.length < 3 || /\d/.test(w) || STOP.has(w) || STOP.has(stem(w)) || v.has(stem(w))) continue;
    return w;
  }
  return null;
}
const pluralise = (w: string) => (/[^aeiou]y$/.test(w) ? `${w.slice(0, -1)}ies` : /(s|x|ch|sh)$/.test(w) ? `${w}es` : `${w}s`);

/* ── the rules ────────────────────────────────────────────────────────── */

const ASC = /\b(lowest|least|fewest|bottom|worst|smallest|weakest)\b/;
const RANK = /\b(highest|lowest|most|least|fewest|top|bottom|best|worst|biggest|smallest|largest|rank|ranking|compare|weakest|strongest)\b/;

export function ask(raw: string, { ds, e, plan }: KCtx): KRun {
  const q = norm(raw);
  const name = dsTitle(ds);
  const steps: KStep[] = [{ text: "Read 1 dataset", src: name }];
  const honest = (answer = CAN_ANSWER): KRun => ({ q: raw, ok: false, steps, answer });
  if (!q) return honest();

  const area = areaIn(q, ds);
  const cats = catsIn(q, ds);
  const when = rangeIn(q, ds);
  const odd = unknownWord(q, ds, e);
  if (odd) return honest(`I could not match "${odd}" to a column or a value in this dataset. ${CAN_ANSWER}`);
  const lettered = ds.areas.some((a) => /[\s_-][A-Za-z]{1,2}$/.test(a.id));
  const named = new RegExp(`\\b${esc(ds.noun)}\\s*0*(\\d+)\\b`).exec(q) ?? (lettered ? new RegExp(`\\b${esc(ds.noun)}\\s+([a-z]{1,2})(?=$|[\\s?.,])`).exec(q) : null);
  if (named && !area && ds.areas.length) return honest(`There is no ${ds.noun} ${named[1].toUpperCase()} in this dataset. It has ${ds.areas.length} ${ds.nouns}, from ${ds.areas[0].id} to ${ds.areas[ds.areas.length - 1].id}.`);
  const f: Filters = { cats, range: when?.range ?? null, area };
  const said = [area, when?.said, ...Object.entries(cats).map(([k, v]) => `${ds.fields.find((x) => x.key === k)?.label ?? k}: ${v}`)].filter(Boolean) as string[];
  const filtered = (skipArea = false) => {
    const rows = applyFilters(ds, f, { area: skipArea });
    const parts = skipArea ? said.filter((s) => s !== area) : said;
    if (parts.length) steps.push({ text: `Filtered to ${int(rows.length)} ${ds.records}`, src: parts.join(" · ") });
    return rows;
  };
  const one = e.name.toLowerCase();
  const many = /s$/.test(one) ? one : pluralise(one);

  const wantsPlan = has(q, /\b(plan|teams?|where should|send|allocate|next round|deploy)\b/);
  const wantsCoverage = has(q, /\b(coverage|reached?|reach|target|threshold|70 ?%?)\b/);

  /* coverage and plans: the models, fed from the rows */
  if (wantsPlan || wantsCoverage) {
    const fit = fits(ds, e).find((x) => x.spec.id === (wantsPlan ? planSpec().id : coverageSpec().id));
    const rows = filtered(true);
    const d = deriveCoverage(ds, e, rows);
    if (!d || fit?.state !== "ready") {
      steps.push({ text: "Checked the model's inputs against the columns", src: `${coverageSpec().name} ${versionOf(coverageSpec())}` });
      return honest(`This dataset cannot feed ${wantsPlan ? "a plan" : "a coverage estimate"}. ${fit?.line ?? ""}`.trim());
    }
    steps.push({ text: `Counted ${many} seen and marked`, src: `${d.input.areas.length} ${ds.nouns} · ${int(d.seen)} ${many}` });
    const cov = runCoverage(d);
    steps.push({ text: `Ran ${coverageSpec().name}`, src: `${coverageSpec().name} ${versionOf(coverageSpec())}` });
    if (!cov.ok) return honest(`The model did not run: ${cov.reason}`);
    const o = cov.output;
    const T = pct(o.target);
    if (!wantsPlan) {
      if (area) {
        const r = o.rows.find((x) => x.area === area);
        if (r) return { q: raw, ok: true, steps, pin: { k: "coverage", f: { ...f, area: null }, t: `Coverage by ${ds.noun}` }, answer: `${area}: ${pct(r.coverage)} (${pct(r.lower)} to ${pct(r.upper)}), ${r.verdict === "reached" ? `has reached ${T}` : r.verdict === "not-reached" ? `has not reached ${T}` : `too close to call against ${T}`}. Chance it has reached ${T}: ${pct(r.chance)}.` };
      }
      const unc = o.rows.filter((r) => r.verdict === "uncertain").length, not = o.rows.filter((r) => r.verdict === "not-reached").length;
      return {
        q: raw, ok: true, steps, pin: { k: "coverage", f: { ...f, area: null }, t: `Coverage by ${ds.noun}${when ? `, ${when.said}` : ""}` },
        answer: `${o.reached} of ${o.rows.length} ${ds.nouns} ${plural(o.reached, "has", "have")} reached ${T}. ${unc} ${plural(unc, "is", "are")} too close to call and ${not} ${plural(not, "has", "have")} not. Overall ${pct(o.pooled.coverage)} (${pct(o.pooled.lower)} to ${pct(o.pooled.upper)}).`,
      };
    }
    const teams = Number(/\b(\d{1,2})\s+teams?\b/.exec(q)?.[1]) || WORDN[/\b([a-z]+)\s+teams?\b/.exec(q)?.[1] ?? ""] || plan.teams;
    const days = Number(/\b(\d{1,3})\s+days?\b/.exec(q)?.[1]) || WORDN[/\b([a-z]+)\s+days?\b/.exec(q)?.[1] ?? ""] || plan.days;
    const p: PlanParams = { ...plan, teams: Math.min(50, teams), days: Math.min(60, days) };
    const pr = runPlan(o, p);
    steps.push({ text: `Ran ${planSpec().name}`, src: `${planSpec().name} ${versionOf(planSpec())} · ${p.teams} ${plural(p.teams, "team", "teams")}, ${p.days} ${plural(p.days, "day", "days")}` });
    if (!pr.ok) return honest(`The plan did not run: ${pr.reason}`);
    const out = pr.output;
    steps.push({ text: `Drafted a plan for ${p.teams} ${plural(p.teams, "team", "teams")}`, src: `${out.tasks.length} ${plural(out.tasks.length, ds.noun, ds.nouns)} · ${out.used} team-days` });
    return {
      q: raw, ok: true, steps, pin: { k: "plan", f: { ...f, area: null }, p, t: `Draft plan, ${p.teams} ${plural(p.teams, "team", "teams")} for ${p.days} ${plural(p.days, "day", "days")}` },
      answer: `Send ${p.teams} ${plural(p.teams, "team", "teams")} to ${out.tasks.length} ${plural(out.tasks.length, ds.noun, ds.nouns)} for ${out.used} team-days: ${out.reaching} of ${out.rows.length} would reach ${pct(out.target)}, if each ${ds.noun} has ${int(p.pop)} ${many}. A draft for your approval.`,
    };
  }

  const m = measureIn(q, ds);
  const countM = ds.measures.find((x) => x.kind === "count") ?? ds.measures[0];
  const catOnField = (mm: Measure | null) => !!(mm && mm.field && cats[mm.field]);

  /* change over time */
  if (has(q, /\b(over time|by month|monthly|trend|changed?|changing|each month|per month|rising|falling|grow|grew|growing|increase[ds]?|decrease[ds]?|since)\b/)) {
    if (ds.months.length < 2) return honest("This dataset has no dates I can read, so I cannot say how it changed. Choose a date column under Entities.");
    const mm = m && !catOnField(m) ? m : countM;
    const rows = filtered();
    const buckets: Row[][] = ds.months.map(() => []);
    for (const r of rows) { const i = r._m - ds.months[0]; if (i >= 0 && i < buckets.length) buckets[i].push(r); }
    const lo = f.range?.[0] ?? 0, hi = f.range?.[1] ?? ds.months.length - 1;
    const idx = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
    const series = idx.map((i) => ({ i, ...measure(buckets[i], mm) })).filter((p) => p.v != null);
    steps.push({ text: `Measured ${mm.kind === "count" ? ds.records : mm.label.toLowerCase()} by month`, src: `${idx.length} months · ${rangeLabel(ds.months[lo], ds.months[hi])}` });
    if (series.length < 4) return honest(`Too few ${ds.records} in each month to say how ${mm.label.toLowerCase()} changed. Widen the question.`);
    const k = Math.min(3, Math.floor(series.length / 2));
    const a = series.slice(0, k), b = series.slice(-k);
    const avg = (s: typeof series) => s.reduce((t, p) => t + (p.v as number), 0) / s.length;
    const va = avg(a), vb = avg(b);
    const wa = rangeLabel(ds.months[a[0].i], ds.months[a[a.length - 1].i]), wb = rangeLabel(ds.months[b[0].i], ds.months[b[b.length - 1].i]);
    const d = vb - va, flat = Math.abs(d) < (mm.kind === "share" ? 2 : Math.max(1, Math.abs(va) * 0.05));
    const v = (x: number) => (mm.kind === "count" ? `${int(x)} a month` : mm.kind === "sum" ? `${int(x)} ${mm.unit} a month` : fmt(x, mm));
    const subject = mm.kind === "count" ? ds.records[0].toUpperCase() + ds.records.slice(1) : mm.label;
    return {
      q: raw, ok: true, steps, pin: { k: "time", m: mm.id, f: { ...f, range: null }, t: `${subject} by month${said.length ? `, ${said.filter((s) => s !== when?.said).join(", ")}` : ""}`.replace(/, $/, "") },
      answer: flat ? `${subject} held steady: ${v(va)} in ${wa}, ${v(vb)} in ${wb}.` : `${subject} ${d > 0 ? "rose" : "fell"} from ${v(va)} in ${wa} to ${v(vb)} in ${wb}.`,
    };
  }

  /* ranking places or categories */
  const threshold = /\b(below|under|less than|above|over|more than|at least)\s+(\d{1,3})\s*%/.exec(q);
  const groupWord = ds.areas.length && new RegExp(`\\b${esc(ds.noun)}`).test(q) || ds.filters.some((k) => new RegExp(`\\b${esc((ds.fields.find((x) => x.key === k)?.label ?? k).toLowerCase())}`).test(q));
  const ranks = has(q, RANK) || !!threshold || (has(q, /^(which|where)\b/) && !!groupWord);
  if (ranks) {
    const g = groupIn(q, ds);
    if (!g) return honest("This dataset has no place or category to compare. Choose one under Entities.");
    let mm = m && !catOnField(m) ? m : null;
    if (!mm) mm = threshold ? ds.measures.find((x) => x.kind === "share") ?? countM : has(q, /\b(most|fewest|least)\b/) || Object.keys(cats).length ? countM : ds.measures.find((x) => x.id === ds.defaultMeasure) ?? countM;
    const rows = filtered(g.key === "_a");
    const keys = g.key === "_a" ? ds.areas.map((a) => a.id) : undefined;
    const all = groupBy(rows, g.key, mm, keys);
    const shown = all.filter((x) => x.v != null && x.n > 0);
    const thin = all.length - shown.length;
    steps.push({ text: `Compared ${mm.kind === "count" ? ds.records : mm.label.toLowerCase()} by ${g.label.toLowerCase()}`, src: `${shown.length} ${g.many}${thin ? ` · ${thin} with too few ${ds.records}` : ""}` });
    if (!shown.length) return honest(`Too few ${ds.records} in each ${g.label.toLowerCase()} to compare. Widen the question.`);
    const asc = has(q, ASC) || (threshold ? /below|under|less/.test(threshold[1]) : false);
    shown.sort((p, r) => (asc ? (p.v as number) - (r.v as number) : (r.v as number) - (p.v as number)));
    const pin: PinSpec = { k: "chart", m: mm.id, by: g.key, f: { ...f, area: g.key === "_a" ? null : f.area }, t: `${mm.kind === "count" ? ds.records[0].toUpperCase() + ds.records.slice(1) : mm.label} by ${g.label.toLowerCase()}${said.length ? `, ${said.filter((s) => s !== area || g.key !== "_a").join(", ")}` : ""}`.replace(/, $/, "") };
    const val = (x: { v: number | null; n: number }) => (mm!.kind === "share" ? `${fmt(x.v, mm!)} of ${int(x.n)} ${ds.records}` : mm!.kind === "count" ? `${int(x.v as number)}` : fmt(x.v, mm!));
    if (threshold && mm.kind === "share") {
      const t = Number(threshold[2]);
      const below = /below|under|less/.test(threshold[1]);
      const hit = shown.filter((x) => (below ? (x.v as number) < t : (x.v as number) >= t));
      const list = hit.slice(0, 3).map((x) => x.key).join(", ");
      return { q: raw, ok: true, steps, pin, answer: hit.length ? `${hit.length} of ${shown.length} ${g.many} ${below ? "are below" : "are at or above"} ${t}% ${lowerFirst(mm.label)}: ${list}${hit.length > 3 ? ` and ${hit.length - 3} more` : ""}.` : `None of the ${shown.length} ${g.many} ${below ? "is below" : "is at or above"} ${t}% ${lowerFirst(mm.label)}.` };
    }
    const top = shown[0], end = shown[shown.length - 1];
    const word = mm.kind === "count" || mm.kind === "sum" ? (asc ? "fewest" : "most") : asc ? "lowest" : "highest";
    const other = mm.kind === "count" || mm.kind === "sum" ? (asc ? "most" : "fewest") : asc ? "highest" : "lowest";
    const what = mm.kind === "count" ? ds.records : lowerFirst(mm.label);
    return { q: raw, ok: true, steps, pin, answer: `${top.key} has the ${word} ${what}: ${val(top)}.${shown.length > 1 ? ` The ${other} is ${end.key}, at ${val(end)}.` : ""}` };
  }

  /* counting */
  if (has(q, /\b(how many|count|number of|total|how much)\b/)) {
    const rows = filtered();
    if (m && m.kind === "share" && !catOnField(m)) {
      const hit = rows.filter((r) => m.match!.includes(String(r[m.field!]))).length;
      steps.push({ text: `Counted ${ds.records} by ${ds.fields.find((x) => x.key === m.field)?.label.toLowerCase() ?? m.field}`, src: m.match!.join(" or ") });
      return { q: raw, ok: true, steps, pin: { k: "map", m: m.id, f, t: `${m.label}${said.length ? `, ${said.join(", ")}` : ""}` }, answer: `${int(hit)} of ${int(rows.length)} ${ds.records}${said.length ? ` (${said.join(", ")})` : ""} are ${m.match!.length === 1 ? m.match![0].toLowerCase() : m.label.replace(/ share$/i, "").toLowerCase()}${rows.length >= MIN_N ? `: ${Math.round((100 * hit) / Math.max(1, rows.length))}%` : ""}.` };
    }
    if (m && m.kind === "sum") {
      const s = measure(rows, m);
      steps.push({ text: `Added up ${m.label.toLowerCase()}`, src: `${int(rows.length)} ${ds.records}` });
      return { q: raw, ok: true, steps, pin: { k: "map", m: m.id, f, t: `${m.label}${said.length ? `, ${said.join(", ")}` : ""}` }, answer: `${int(s.v ?? 0)} ${m.unit} across ${int(rows.length)} ${ds.records}${said.length ? ` (${said.join(", ")})` : ""}.` };
    }
    let ents = rows.length;
    if (e.id) { const s = new Set<string>(); for (const r of rows) { const v = r[e.id]; if (v != null && v !== "") s.add(String(v)); } ents = s.size; }
    steps.push({ text: `Counted ${ds.records}${e.id ? ` and distinct ${many}` : ""}`, src: e.id ? `by ${ds.fields.find((x) => x.key === e.id)?.label ?? e.id}` : `${int(rows.length)} ${ds.records}` });
    const scope = said.length ? ` in ${said.map((x) => (/^last /.test(x) ? `the ${x}` : x)).join(", ")}` : "";
    return { q: raw, ok: true, steps, pin: { k: "rows", f, t: `${ds.records[0].toUpperCase() + ds.records.slice(1)}${said.length ? `, ${said.join(", ")}` : ""}` }, answer: e.id && ents !== rows.length ? `${int(rows.length)} ${ds.records}${scope}, about ${int(ents)} distinct ${plural(ents, one, many)}.` : `${int(rows.length)} ${plural(rows.length, ds.records.replace(/s$/, ""), ds.records)}${scope}.` };
  }

  /* one measure, for whatever the question narrowed to */
  if (m) {
    const rows = filtered();
    const v = measure(rows, m);
    steps.push({ text: `Measured ${m.label.toLowerCase()}`, src: `${int(rows.length)} ${ds.records}` });
    if (v.v == null) return honest(`Too few ${ds.records} to show ${m.label.toLowerCase()} for this. Widen the question.`);
    return { q: raw, ok: true, steps, pin: { k: "map", m: m.id, f, t: `${m.label}${said.length ? `, ${said.join(", ")}` : ""}` }, answer: `${m.label}${said.length ? `, ${said.join(", ")}` : ""}: ${fmt(v.v, m)}${m.kind === "sum" ? ` ${m.unit}` : ""}${m.kind === "share" || m.kind === "mean" ? ` across ${int(rows.length)} ${ds.records}` : ""}.` };
  }

  return honest();
}

/** Three or four questions this dataset can answer, built from its own columns. */
export function suggestions(ds: Dataset, e: EntityDef): string[] {
  const out: string[] = [];
  const m0 = ds.measures.find((x) => x.id === ds.defaultMeasure) ?? ds.measures[0];
  const good = (mm: Measure) => /vacc|steril|healthy|in range/i.test(mm.label + (mm.match ?? []).join(" "));
  const rankQ = (mm: Measure) => (mm.kind === "count" ? `Which ${ds.nouns} have the most ${ds.records}?` : mm.kind === "sum" ? `Which ${ds.nouns} have the most ${lowerFirst(mm.label)}?` : `Which ${ds.nouns} have the ${good(mm) ? "lowest" : "highest"} ${lowerFirst(mm.label)}?`);
  if (ds.areas.length) out.push(rankQ(m0));
  if (ds.months.length > 1) out.push(m0.kind === "count" ? `How have ${ds.records} changed over time?` : `How has the ${lowerFirst(m0.label)} changed over time?`);
  const cover = fits(ds, e).find((x) => x.spec.id === coverageSpec().id)?.state === "ready";
  if (cover) { out.push(`Has each ${ds.noun} reached 70% coverage?`, "Where should 3 teams go next?"); return out.slice(0, 4); }
  if (ds.months.length > 12) out.push(`How many ${ds.records} in the last 12 months?`);
  const m1 = ds.measures.find((x) => x.id !== m0.id && x.kind !== "count");
  if (ds.areas.length && m1) out.push(rankQ(m1));
  else if (ds.areas.length) out.push(`How many ${ds.records} in ${ds.areas[0].id}?`);
  if (!out.length) out.push(`How many ${ds.records} are there?`);
  return out.slice(0, 4);
}


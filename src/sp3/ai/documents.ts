import type { ToolCtx, ToolOut } from "./tools";
import type { Attachment, ComposedDoc, ComposedSection } from "./types";

/* Kaju at work on a document a person attached.
   reconcile_register: rows read from the document are compared with the organisation's own register by fixed rules,
     with the person's own access. A model may read a messy page into rows; it never decides what agrees.
   compose_report: a written PDF report from figures the tools returned. A proposal: built only on Confirm. */

export const DOC_TOOL_DEFS = [
  { name: "reconcile_register", description: "Compare rows read from an attached document (a municipal register, a clinic sheet, a contractor's list) with this organisation's animal register and care log, by tag number. Pass every row of the document, including repeated ones, exactly as written. Returns how many agree and a list of findings: tags not on the register, tags repeated in the document, dates that differ, procedures the register does not hold, statuses never updated, and procedures on the register in the period that the document leaves out. Report the findings as returned.",
    input_schema: { type: "object", properties: {
      document: { type: "string", description: "The attached file's name." },
      procedure: { type: "string", enum: ["sterilisation", "vaccination"], description: "What the document's date records. Default sterilisation." },
      period_from: { type: "string", description: "YYYY-MM-DD, if the document states a period." }, period_to: { type: "string", description: "YYYY-MM-DD" },
      rows: { type: "array", maxItems: 300, items: { type: "object", properties: { tag: { type: "string" }, date: { type: "string", description: "The procedure date as written." } }, required: ["tag"] } },
    }, required: ["rows"] } },
  { name: "compose_report", description: "Prepare a written report as a downloadable PDF for a reader outside the team: a municipal office, a funder, a programme partner. Use for monthly ABC/ARV, vaccination, sterilisation, programme and reconciliation reports. Every figure, tag, date and name in it must come from tool results in this conversation or from the attached document, and say which. The file is built only when the person confirms.",
    input_schema: { type: "object", properties: {
      title: { type: "string" }, kind: { type: "string", description: "Printed above the title, e.g. 'Monthly ABC and ARV report'." },
      addressed_to: { type: "string" }, period: { type: "string" },
      sections: { type: "array", maxItems: 8, items: { type: "object", properties: {
        heading: { type: "string" },
        figures: { type: "array", maxItems: 6, items: { type: "object", properties: { label: { type: "string" }, value: { type: "string" } }, required: ["label", "value"] } },
        paragraphs: { type: "array", maxItems: 6, items: { type: "string" } },
        table: { type: "object", properties: { columns: { type: "array", maxItems: 8, items: { type: "string" } }, rows: { type: "array", maxItems: 120, items: { type: "array", items: { type: "string" } } } }, required: ["columns", "rows"] },
      } } },
      notes: { type: "array", maxItems: 6, items: { type: "string" }, description: "Method and limits." },
    }, required: ["title", "sections"] } },
] as const;
export type DocToolName = (typeof DOC_TOOL_DEFS)[number]["name"];
export const isDocTool = (name: string): name is DocToolName => DOC_TOOL_DEFS.some((t) => t.name === name);

const str = (v: unknown, max: number) => (typeof v === "string" || typeof v === "number" ? String(v).replace(/\s+/g, " ").trim().slice(0, max) : "");
const list = (v: unknown, max: number): unknown[] => (Array.isArray(v) ? v.slice(0, max) : []);
const record = (v: unknown): Record<string, unknown> => (v !== null && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const fail = (summary: string): ToolOut => ({ data: { error: summary }, summary, citations: [], ok: false });

/** A date as written on Indian paperwork (03-10-2026, 3/10/26, 2026-10-03) as YYYY-MM-DD; null when it is not a real date. */
export function isoDate(v: unknown): string | null {
  const s = str(v, 40);
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s), dmy = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})$/.exec(s);
  const [y, m, d] = iso ? [+iso[1], +iso[2], +iso[3]] : dmy ? [+dmy[3] < 100 ? 2000 + +dmy[3] : +dmy[3], +dmy[2], +dmy[1]] : [0, 0, 0];
  const t = new Date(Date.UTC(y, m - 1, d));
  return y >= 2000 && y <= 2100 && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? t.toISOString().slice(0, 10) : null;
}
export const normTag = (v: unknown) => str(v, 40).toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export type DocRow = { tag: string; date: string | null };
export type Procedure = "sterilisation" | "vaccination";
export type Animal = { id: string; code: string | null; name: string | null; sterilisation_status: string | null; vaccination_status: string | null; medical_events: { kind: string; event_date: string | null }[] | null };
/** One thing that does not agree. `tag` is always the animal's tag as normalised. */
export type Finding =
  | { kind: "not_on_register"; tag: string }
  | { kind: "repeated_in_document"; tag: string; times: number }
  | { kind: "date_differs"; tag: string; document: string; register: string }
  | { kind: "not_recorded"; tag: string; document: string }
  | { kind: "status_not_updated"; tag: string; status: string }
  | { kind: "missing_from_document"; tag: string; register: string };
export type Reconciliation = { document: string | null; procedure: Procedure; rows: number; tags: number; agrees: number; findings: Finding[] };

const dates = (a: Animal, kind: Procedure) => (a.medical_events ?? []).flatMap((e) => (e.kind === kind && e.event_date ? [e.event_date.slice(0, 10)] : [])).sort();
const DONE = { sterilisation: "sterilised", vaccination: "vaccinated" } as const;

/** One document row against its animal: nothing when they agree. */
function check(row: DocRow, a: Animal | undefined, procedure: Procedure): Finding | null {
  if (!a) return { kind: "not_on_register", tag: row.tag };
  if (!row.date) return null;
  const on = dates(a, procedure), status = (procedure === "sterilisation" ? a.sterilisation_status : a.vaccination_status) ?? "unknown";
  if (on.length === 0) return { kind: "not_recorded", tag: row.tag, document: row.date };
  if (!on.includes(row.date)) return { kind: "date_differs", tag: row.tag, document: row.date, register: on[on.length - 1] };
  return status === DONE[procedure] ? null : { kind: "status_not_updated", tag: row.tag, status };
}

/** The comparison itself, on rows already read: pure, so it is tested without a database. `inPeriod` are the animals
    with the procedure on the register in the document's period. */
export function compareRows(rows: DocRow[], animals: Animal[], inPeriod: Animal[], procedure: Procedure, document: string | null): Reconciliation {
  const counts = new Map<string, number>();
  for (const r of rows) if (r.tag) counts.set(r.tag, (counts.get(r.tag) ?? 0) + 1);
  const byTag = new Map(animals.map((a) => [normTag(a.code), a]));
  const first = [...counts.keys()].map((tag) => rows.find((r) => r.tag === tag) ?? { tag, date: null });
  const perRow = first.flatMap((r) => check(r, byTag.get(r.tag), procedure) ?? []);
  const repeated: Finding[] = [...counts].filter(([, n]) => n > 1).map(([tag, times]) => ({ kind: "repeated_in_document", tag, times }));
  const missing: Finding[] = inPeriod.filter((a) => !counts.has(normTag(a.code))).map((a) => ({ kind: "missing_from_document", tag: normTag(a.code), register: dates(a, procedure).pop() ?? "" }));
  return { document, procedure, rows: rows.length, tags: counts.size, agrees: counts.size - perRow.length, findings: [...perRow, ...repeated, ...missing] };
}

const WORDS: Record<Finding["kind"], string> = { not_on_register: "not on your register", repeated_in_document: "repeated in the document", date_differs: "with a different date", not_recorded: "not recorded on your register", status_not_updated: "recorded, but the status was never updated", missing_from_document: "on your register in the period but missing from the document" };
function detail(f: Finding): string {
  switch (f.kind) {
    case "date_differs": return `${f.tag} (document ${f.document}, register ${f.register})`;
    case "not_recorded": return `${f.tag} (${f.document})`;
    case "not_on_register": case "repeated_in_document": case "status_not_updated": case "missing_from_document": return f.tag;
  }
}
/** What a comparison found, in words: the same whether a model or the fixed rules ran it. */
export function sayReconciliation(r: Reconciliation): string {
  const kinds = Object.keys(WORDS) as Finding["kind"][];
  const lines = kinds.flatMap((kind) => { const of = r.findings.filter((f) => f.kind === kind); return of.length ? [`- **${of.length} ${WORDS[kind]}**: ${of.slice(0, 8).map(detail).join(", ")}${of.length > 8 ? ` and ${of.length - 8} more` : ""}`] : []; });
  return `I compared **${r.tags} tags** from ${r.document ? `**${r.document}**` : "the attached file"} with your register: **${r.agrees} agree**.${lines.length ? `\n${lines.join("\n")}` : " Nothing differs."}\n\nThe comparison is by tag number and ${r.procedure} date. Nothing was changed.`;
}

const SELECT = "id,code,name,sterilisation_status,vaccination_status,medical_events(kind,event_date)";
async function reconcileRegister(input: Record<string, unknown>, ctx: ToolCtx): Promise<ToolOut> {
  if (!ctx.orgId) return fail("Needs an organisation workspace");
  const rows: DocRow[] = list(input.rows, 300).map((r) => ({ tag: normTag(record(r).tag), date: isoDate(record(r).date) }));
  const tags = [...new Set(rows.flatMap((r) => (r.tag ? [r.tag] : [])))];
  if (tags.length === 0) return fail("No row carried a tag number, so nothing could be compared");
  const procedure: Procedure = input.procedure === "vaccination" ? "vaccination" : "sterilisation";
  const from = isoDate(input.period_from), to = isoDate(input.period_to);
  const dogs = ctx.db.from("dogs");
  const [found, period] = await Promise.all([
    dogs.select(SELECT).eq("ngo_id", ctx.orgId).in("code", tags).limit(600),
    from && to ? dogs.select(SELECT.replace("medical_events(", "medical_events!inner(")).eq("ngo_id", ctx.orgId).eq("medical_events.kind", procedure).gte("medical_events.event_date", from).lte("medical_events.event_date", to).limit(500) : null,
  ]);
  if (found.error || period?.error) return fail("The register could not be read. Nothing was compared");
  const animals = found.data as unknown as Animal[];
  const result = compareRows(rows, animals, (period?.data ?? []) as unknown as Animal[], procedure, str(input.document, 160) || null);
  const flagged = new Set(result.findings.map((f) => f.tag));
  return { data: result, summary: `Compared ${result.tags} tags: ${result.agrees} agree, ${result.findings.length} to look at`,
    citations: animals.filter((a) => flagged.has(normTag(a.code))).slice(0, 12).map((a) => ({ id: a.id, label: [a.code, a.name].filter(Boolean).join(" · "), href: `/ngo/animals/${a.id}`, kind: "animal" })) };
}

/** A report cut to shape: bounded strings, a few sections. Null when it has no title or no content. Used on the model's
    input and again on what the browser sends back to be built, so nothing unbounded reaches the PDF. */
export function cleanComposed(input: unknown): ComposedDoc | null {
  const i = record(input), title = str(i.title, 140);
  const sections: ComposedSection[] = list(i.sections, 8).map(record).map((s) => {
    const table = record(s.table), columns = list(table.columns, 8).map((c) => str(c, 60)).filter(Boolean);
    return { heading: str(s.heading, 120),
      figures: list(s.figures, 6).map(record).map((f) => ({ label: str(f.label, 60), value: str(f.value, 40) })).filter((f) => f.label && f.value),
      paragraphs: list(s.paragraphs, 6).map((p) => str(p, 1400)).filter(Boolean),
      table: columns.length ? { columns, rows: list(table.rows, 120).map((r) => columns.map((_, n) => str(list(r, 8)[n], 200))) } : null };
  }).filter((s) => s.heading || s.figures.length || s.paragraphs.length || s.table);
  if (!title || sections.length === 0) return null;
  return { title, eyebrow: str(i.kind ?? i.eyebrow, 80), addressedTo: str(i.addressed_to ?? i.addressedTo, 160), period: str(i.period, 80), sections, notes: list(i.notes, 6).map((n) => str(n, 400)).filter(Boolean) };
}
function composeReport(input: Record<string, unknown>, ctx: ToolCtx): ToolOut {
  const doc = ctx.orgId ? cleanComposed(input) : null;
  if (!doc) return fail(ctx.orgId ? "The report needs a title and at least one section with content" : "Needs an organisation workspace");
  return { data: { prepared: true, title: doc.title, sections: doc.sections.length }, summary: `Prepared “${doc.title}” as a PDF`, citations: [],
    proposals: [{ id: Math.random().toString(36).slice(2, 10), kind: "composed_report", why: "Report prepared from this conversation", title: doc.title, doc }] };
}

export async function runDocTool(name: DocToolName, input: Record<string, unknown>, ctx: ToolCtx): Promise<ToolOut> {
  switch (name) {
    case "reconcile_register": return reconcileRegister(input, ctx);
    case "compose_report": return composeReport(input, ctx);
  }
}

/* ── without a model ── */
const DATE = /\b(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[-/.]\d{1,2}[-/.](?:\d{4}|\d{2}))\b/;
/** Rows read by fixed rules from a tabular attachment: a line with a tag (KOR-101) and a date. */
export const rowsFromText = (text: string): DocRow[] => text.split(/\r?\n/).slice(0, 600).flatMap((line) => {
  const tag = /\b[A-Z]{2,5}-?\d{2,5}\b/.exec(line), date = isoDate(DATE.exec(line)?.[1]);
  return tag && date ? [{ tag: normTag(tag[0].replace(/^([A-Z]+)(\d)/, "$1-$2")), date }] : [];
});
/** A period a document states ("01-10-2026 to 15-11-2026"), when it states one. */
export function periodFromText(text: string): { from: string; to: string } | null {
  const m = new RegExp(`${DATE.source}\\s*(?:to|till|until|[-–—])\\s*${DATE.source}`, "i").exec(text.slice(0, 4000));
  const from = isoDate(m?.[1]), to = isoDate(m?.[2]);
  return from && to && from <= to ? { from, to } : null;
}
/** An attached register compared by fixed rules alone. Null when no attachment lists tags with dates. */
export async function reconcileAttachment(files: Attachment[], ctx: ToolCtx): Promise<ToolOut | null> {
  const sheet = files.find((f) => rowsFromText(f.text).length >= 2);
  if (!sheet) return null;
  const period = periodFromText(sheet.text);
  const out = await reconcileRegister({ document: sheet.name, rows: rowsFromText(sheet.text), period_from: period?.from, period_to: period?.to }, ctx);
  return out.ok === false ? out : { ...out, summary: sayReconciliation(out.data as Reconciliation) };
}

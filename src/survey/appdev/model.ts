/* ════════════════════════════════════════════════════════════════════
   An application definition for Chakra: a form, a workflow and the
   approvals in it, as plain data. The builder on
   /capabilities/application-development edits one of these, checks it
   with validate() and exports it with toDefinition().

   Pure functions only: no React, no storage, no network. The same
   checks would run wherever a definition is saved, which is why they
   live here and not in the page. In the product, forms are fixed
   templates today; this format is a preview of the builder in build.
   ════════════════════════════════════════════════════════════════════ */

export type FieldType = "text" | "number" | "choice" | "photo" | "location" | "date";
export const FIELD_TYPES: { id: FieldType; label: string }[] = [
  { id: "text", label: "Text" },
  { id: "number", label: "Number" },
  { id: "choice", label: "Choice" },
  { id: "photo", label: "Photo" },
  { id: "location", label: "Location" },
  { id: "date", label: "Date" },
];
export const TYPE_WORD = Object.fromEntries(FIELD_TYPES.map((t) => [t.id, t.label])) as Record<FieldType, string>;

export type AppField = { id: string; label: string; type: FieldType; required: boolean; options: string[] };

export type StepId = "collect" | "review" | "approve" | "report";
export const STEP_ORDER: StepId[] = ["collect", "review", "approve", "report"];
export const STEP_WORD: Record<StepId, string> = { collect: "Collect", review: "Review", approve: "Approve", report: "Report" };

export type Actor = "auto" | "field-worker" | "inspector" | "coordinator" | "veterinarian" | "programme-officer" | "auditor";
/** Who can act at a step. `approves`: the role may record an approval. */
export const ACTORS: { id: Actor; label: string; approves: boolean }[] = [
  { id: "auto", label: "Automatic, by rules", approves: false },
  { id: "field-worker", label: "Field worker", approves: false },
  { id: "inspector", label: "Inspector", approves: false },
  { id: "coordinator", label: "Coordinator", approves: true },
  { id: "veterinarian", label: "Veterinarian", approves: true },
  { id: "programme-officer", label: "Programme officer", approves: true },
  { id: "auditor", label: "Auditor", approves: true },
];
export const ACTOR_WORD = Object.fromEntries(ACTORS.map((a) => [a.id, a.label])) as Record<Actor, string>;
export const canApprove = (a: Actor) => ACTORS.find((x) => x.id === a)?.approves ?? false;

export type AppStep = { id: StepId; on: boolean; actor: Actor; approval: boolean };

/** The report types Chakra produces today are fixed; a definition picks one. */
export type ReportKind = "monthly-summary" | "claim-package" | "record-extract";
export const REPORTS: { id: ReportKind; label: string }[] = [
  { id: "monthly-summary", label: "Monthly summary" },
  { id: "claim-package", label: "Claim package" },
  { id: "record-extract", label: "Record extract" },
];
export const REPORT_WORD = Object.fromEntries(REPORTS.map((r) => [r.id, r.label])) as Record<ReportKind, string>;

export type TemplateId = "field-survey" | "inspection" | "verification";
export type AppDef = { name: string; template: TemplateId; fields: AppField[]; steps: AppStep[]; report: ReportKind };

export const MAX_FIELDS = 16;
export const SAMPLE_POINT = "Ward 12, sample point";
export const SAMPLE_PHOTO = "sample";

type Seed = { label: string; type: FieldType; required?: boolean; options?: string[]; sample: string };
type Template = { id: TemplateId; label: string; line: string; name: string; fields: Seed[]; steps: [Actor, boolean, Actor, boolean, Actor, boolean, Actor, boolean]; off?: StepId[]; report: ReportKind };

/* [collect actor, -, review actor, review approval, approve actor, -, report actor, report approval] */
export const TEMPLATES: Template[] = [
  {
    id: "field-survey", label: "Field survey", line: "Visit sites, record what is there, roll it up each month.", name: "Site survey",
    fields: [
      { label: "Site", type: "text", required: true, sample: "Site 04" },
      { label: "Visit date", type: "date", required: true, sample: "2026-12-08" },
      { label: "Location", type: "location", required: true, sample: SAMPLE_POINT },
      { label: "Condition", type: "choice", required: true, options: ["Good", "Needs attention", "Unsafe"], sample: "Needs attention" },
      { label: "Count observed", type: "number", sample: "12" },
      { label: "Photo", type: "photo", sample: SAMPLE_PHOTO },
      { label: "Notes", type: "text", sample: "Gate locked on arrival." },
    ],
    steps: ["field-worker", false, "coordinator", false, "programme-officer", true, "auto", false], off: ["approve"], report: "monthly-summary",
  },
  {
    id: "inspection", label: "Inspection with approval", line: "An inspector records, a coordinator checks, a vet signs off.", name: "Premises inspection",
    fields: [
      { label: "Premises", type: "text", required: true, sample: "Block C, dairy" },
      { label: "Inspection date", type: "date", required: true, sample: "2026-12-07" },
      { label: "Location", type: "location", required: true, sample: SAMPLE_POINT },
      { label: "Animals present", type: "number", required: true, sample: "24" },
      { label: "Outcome", type: "choice", required: true, options: ["Pass", "Pass with conditions", "Fail"], sample: "Pass with conditions" },
      { label: "Photo of premises", type: "photo", required: true, sample: SAMPLE_PHOTO },
      { label: "Conditions set", type: "text", sample: "Clean water troughs within 7 days." },
    ],
    steps: ["inspector", false, "coordinator", false, "veterinarian", true, "auto", false], report: "record-extract",
  },
  {
    id: "verification", label: "Verification claim", line: "Work claimed against a contract, checked by rules, approved by an officer.", name: "Work claim",
    fields: [
      { label: "Claim reference", type: "text", required: true, sample: "CLM-0924" },
      { label: "Work done", type: "choice", required: true, options: ["Vaccination", "Treatment", "Inspection"], sample: "Vaccination" },
      { label: "Units claimed", type: "number", required: true, sample: "18" },
      { label: "Date of work", type: "date", required: true, sample: "2026-12-05" },
      { label: "Evidence photo", type: "photo", required: true, sample: SAMPLE_PHOTO },
      { label: "Location", type: "location", required: true, sample: SAMPLE_POINT },
      { label: "Sign-off reference", type: "text", required: true, sample: "SO-2291" },
    ],
    steps: ["field-worker", false, "auto", false, "programme-officer", true, "auto", false], report: "claim-package",
  },
];

let seq = 0;
export const newFieldId = () => `f${(seq += 1).toString(36)}`;

/** A template as a fresh definition, with sample answers for its form. */
export function fromTemplate(id: TemplateId): { def: AppDef; answers: Record<string, string> } {
  const t = TEMPLATES.find((x) => x.id === id) ?? TEMPLATES[0];
  const answers: Record<string, string> = {};
  const fields = t.fields.map((s) => {
    const f: AppField = { id: newFieldId(), label: s.label, type: s.type, required: !!s.required, options: s.options ?? [] };
    answers[f.id] = s.sample;
    return f;
  });
  const [ca, , ra, rv, aa, , pa, pv] = t.steps;
  const steps: AppStep[] = [
    { id: "collect", on: true, actor: ca, approval: false },
    { id: "review", on: !t.off?.includes("review"), actor: ra, approval: rv },
    { id: "approve", on: !t.off?.includes("approve"), actor: aa, approval: true },
    { id: "report", on: !t.off?.includes("report"), actor: pa, approval: pv },
  ];
  return { def: { name: t.name, template: t.id, fields, steps, report: t.report }, answers };
}

export type Issue = { severity: "error" | "warning"; message: string; target?: string };

/** Ids the builder gives its controls, so a check can take the reader to the control it is about. */
export const ctl = {
  name: "ab-name",
  label: (f: AppField) => `ab-f-${f.id}-label`,
  options: (f: AppField) => `ab-f-${f.id}-options`,
  actor: (s: StepId) => `ab-s-${s}-actor`,
  approval: (s: StepId) => `ab-s-${s}-approval`,
  add: "ab-add",
};

const norm = (s: string) => s.trim().toLowerCase();

/** Every check a definition must pass before it can be exported. Errors block; warnings travel with it. */
export function validate(def: AppDef): Issue[] {
  const out: Issue[] = [];
  if (!def.name.trim()) out.push({ severity: "error", message: "Give the application a name.", target: ctl.name });
  if (!def.fields.length) out.push({ severity: "error", message: "Add at least one field to the form.", target: ctl.add });

  const seen = new Map<string, AppField>();
  def.fields.forEach((f, i) => {
    const l = norm(f.label);
    if (!l) out.push({ severity: "error", message: `Field ${i + 1} needs a name.`, target: ctl.label(f) });
    else if (seen.has(l)) out.push({ severity: "error", message: `Two fields are called "${f.label.trim()}". Each field needs its own name.`, target: ctl.label(f) });
    else seen.set(l, f);
    if (f.type === "choice") {
      const opts = f.options.map((o) => o.trim()).filter(Boolean);
      if (opts.length < 2) out.push({ severity: "error", message: `"${f.label.trim() || `Field ${i + 1}`}" is a choice, so it needs at least two options.`, target: ctl.options(f) });
      else if (new Set(opts.map(norm)).size !== opts.length) out.push({ severity: "warning", message: `"${f.label.trim()}" lists the same option twice.`, target: ctl.options(f) });
    }
  });
  if (def.fields.length && !def.fields.some((f) => f.required)) out.push({ severity: "warning", message: "No field is required, so an empty record could be sent.", target: def.fields[0] ? ctl.label(def.fields[0]) : undefined });

  const on = def.steps.filter((s) => s.on);
  const collect = def.steps.find((s) => s.id === "collect")!;
  if (collect.actor === "auto") out.push({ severity: "error", message: "A person collects the record. Choose who does it.", target: ctl.actor("collect") });
  for (const s of on) {
    if (!s.approval) continue;
    if (!canApprove(s.actor)) out.push({ severity: "error", message: `${STEP_WORD[s.id]} needs a person's approval, so it needs an approver role.`, target: ctl.actor(s.id) });
    else if (s.actor === collect.actor) out.push({ severity: "error", message: `The ${ACTOR_WORD[s.actor].toLowerCase()} who collects a record cannot also approve it.`, target: ctl.actor(s.id) });
  }
  const approvals = on.filter((s) => s.approval);
  if (!approvals.length) out.push({ severity: "warning", message: "No step needs a person's approval, so records reach the report without a decision.", target: ctl.approval("review") });
  else if (!def.fields.some((f) => f.type === "photo" || f.type === "location")) out.push({ severity: "warning", message: "The form has no photo or location, so approvers decide on typed answers alone.", target: ctl.add });
  return out;
}

/** A field's key in the exported definition: its name in lower case, made unique. */
export function keysFor(fields: AppField[]): Record<string, string> {
  const used = new Set<string>();
  const out: Record<string, string> = {};
  for (const f of fields) {
    const base = norm(f.label).replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || "field";
    let k = base, n = 2;
    while (used.has(k)) k = `${base}_${n++}`;
    used.add(k);
    out[f.id] = k;
  }
  return out;
}

export const fileName = (def: AppDef) => `${norm(def.name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "application"}.app.json`;

/** The definition as it would be saved: stable keys, only the steps in use, and its checks. */
export function toDefinition(def: AppDef, issues = validate(def)) {
  const keys = keysFor(def.fields);
  return {
    format: "junewell.chakra.app",
    version: "0.1-preview",
    note: "A preview of the Chakra application builder, which is in build. This file describes an application; it does not run one.",
    name: def.name.trim(),
    template: def.template,
    form: {
      fields: def.fields.map((f) => ({
        key: keys[f.id], label: f.label.trim(), type: f.type, required: f.required,
        ...(f.type === "choice" ? { options: f.options.map((o) => o.trim()).filter(Boolean) } : {}),
        ...(f.type === "photo" ? { stays_on_device_until_sent: true } : {}),
      })),
    },
    workflow: def.steps.filter((s) => s.on).map((s) => ({ step: s.id, actor: s.actor, approval: s.approval, ...(s.id === "report" ? { report: def.report } : {}) })),
    checks: { errors: issues.filter((i) => i.severity === "error").length, warnings: issues.filter((i) => i.severity === "warning").map((i) => i.message) },
  };
}

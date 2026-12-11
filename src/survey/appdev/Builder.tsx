"use client";

/* ════════════════════════════════════════════════════════════════════
   The application builder: a preview of Chakra's builder, in build.

   One framed instrument, in the data explorer's look. Start from a
   template; change the form's fields (name, type, required, options,
   order) and the workflow's steps (who acts, and which steps need a
   person's approval). The phone shows the form as a field team would
   fill it in; the review queue shows the record it produces, live, and
   once sent it walks the workflow step by step. Every check in model.ts
   runs on every change, and a definition that passes can be exported as
   JSON. Nothing is sent or stored: it all happens in this page.
   ════════════════════════════════════════════════════════════════════ */

import { useEffect, useId, useMemo, useReducer, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AlertTriangle, ArrowDown, ArrowUp, Check, CircleAlert, Code2, Download, MapPin, Plus, RotateCcw, Trash2, Upload, X } from "lucide-react";
import { SV_FONTS } from "../fonts";
import {
  ACTORS, ACTOR_WORD, FIELD_TYPES, MAX_FIELDS, REPORTS, REPORT_WORD, SAMPLE_PHOTO, SAMPLE_POINT, STEP_WORD, TEMPLATES, TYPE_WORD,
  canApprove, ctl, fileName, fromTemplate, newFieldId, toDefinition, validate,
  type AppDef, type AppField, type AppStep, type FieldType, type ReportKind, type StepId, type TemplateId,
} from "./model";
import "../explorer/explorer.css";
import "./appdev.css";

/* ── state ─────────────────────────────────────────────────────────── */
type Entry = { step: StepId; text: string };
type Sent = { n: number; answers: Record<string, string>; at: number; log: Entry[] };
type State = { def: AppDef; answers: Record<string, string>; sent: Sent | null; returned: { n: number; text: string } | null; count: number };
type Act =
  | { t: "template"; id: TemplateId }
  | { t: "name"; v: string }
  | { t: "add" }
  | { t: "remove"; id: string }
  | { t: "field"; id: string; patch: Partial<AppField> }
  | { t: "move"; id: string; by: -1 | 1 }
  | { t: "step"; id: StepId; patch: Partial<AppStep> }
  | { t: "report"; v: ReportKind }
  | { t: "answer"; id: string; v: string }
  | { t: "send" }
  | { t: "act"; kind: "done" | "approve" | "return" }
  | { t: "fresh" };

const active = (def: AppDef) => def.steps.filter((s) => s.on);
const roleWord = (s: AppStep) => ACTOR_WORD[s.actor];
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** What a step's completion is called in the record's history. */
function doneText(def: AppDef, s: AppStep) {
  if (s.id === "collect") return `Collected by ${lower(roleWord(s))}`;
  if (s.id === "report") return s.actor === "auto" ? `Added to the ${lower(REPORT_WORD[def.report])}` : s.approval ? `Report approved by ${lower(roleWord(s))}` : `Report prepared by ${lower(roleWord(s))}`;
  if (s.actor === "auto") return "Checked by rules";
  if (s.id === "approve" || s.approval) return `${s.id === "approve" ? "Approved" : "Accepted"} by ${lower(roleWord(s))}`;
  return `Reviewed by ${lower(roleWord(s))}`;
}

/** Steps run by rules complete at once; the record stops at the first step a person must take. */
function settle(def: AppDef, sent: Sent): Sent {
  const steps = active(def);
  let at = sent.at;
  const log = [...sent.log];
  while (at < steps.length && steps[at].actor === "auto" && !steps[at].approval) { log.push({ step: steps[at].id, text: doneText(def, steps[at]) }); at += 1; }
  return { ...sent, at, log };
}

/* any change to the application clears a record already sent with the old one */
const changed = (s: State, def: AppDef): State => ({ ...s, def, sent: null });

function reduce(s: State, a: Act): State {
  switch (a.t) {
    case "template": { const t = fromTemplate(a.id); return { ...s, def: t.def, answers: t.answers, sent: null, returned: null }; }
    case "name": return changed(s, { ...s.def, name: a.v });
    case "add": {
      if (s.def.fields.length >= MAX_FIELDS) return s;
      const f: AppField = { id: newFieldId(), label: `New field ${s.def.fields.length + 1}`, type: "text", required: false, options: [] };
      return { ...changed(s, { ...s.def, fields: [...s.def.fields, f] }), answers: { ...s.answers, [f.id]: "" } };
    }
    case "remove": return changed(s, { ...s.def, fields: s.def.fields.filter((f) => f.id !== a.id) });
    case "field": {
      const fields = s.def.fields.map((f) => {
        if (f.id !== a.id) return f;
        const next = { ...f, ...a.patch };
        if (a.patch.type === "choice" && !next.options.length) next.options = ["Yes", "No"];
        return next;
      });
      /* a new type means the answer given for the old one no longer fits */
      const answers = a.patch.type ? { ...s.answers, [a.id]: "" } : s.answers;
      return { ...changed(s, { ...s.def, fields }), answers };
    }
    case "move": {
      const i = s.def.fields.findIndex((f) => f.id === a.id), j = i + a.by;
      if (i < 0 || j < 0 || j >= s.def.fields.length) return s;
      const fields = [...s.def.fields];
      [fields[i], fields[j]] = [fields[j], fields[i]];
      return changed(s, { ...s.def, fields });
    }
    case "step": return changed(s, { ...s.def, steps: s.def.steps.map((x) => (x.id === a.id ? { ...x, ...a.patch } : x)) });
    case "report": return changed(s, { ...s.def, report: a.v });
    case "answer": return { ...s, answers: { ...s.answers, [a.id]: a.v } };
    case "send": {
      /* a record sent back for correction keeps its number when it is sent again */
      const first = active(s.def)[0], n = s.returned?.n ?? s.count + 1;
      const sent = settle(s.def, { n, answers: { ...s.answers }, at: 1, log: [{ step: "collect", text: doneText(s.def, first) }] });
      return { ...s, sent, returned: null, count: Math.max(s.count, n) };
    }
    case "act": {
      if (!s.sent) return s;
      const steps = active(s.def), cur = steps[s.sent.at];
      if (!cur) return s;
      if (a.kind === "return") return { ...s, sent: null, returned: { n: s.sent.n, text: `The ${lower(roleWord(cur))} returned ${code(s.sent.n)} for correction. Check it and send it again.` } };
      return { ...s, sent: settle(s.def, { ...s.sent, at: s.sent.at + 1, log: [...s.sent.log, { step: cur.id, text: doneText(s.def, cur) }] }) };
    }
    case "fresh": return { ...s, sent: null, returned: null, answers: Object.fromEntries(s.def.fields.map((f) => [f.id, ""])) };
  }
}

const code = (n: number) => `REC-${String(n).padStart(4, "0")}`;
const SAMPLE_ART: Record<TemplateId, { src: string; pos: string }> = {
  "field-survey": { src: "/survey/art/plot-full-420.avif", pos: "52% 52%" },
  inspection: { src: "/survey/art/farm-full-420.avif", pos: "44% 58%" },
  verification: { src: "/survey/art/centre-full-420.avif", pos: "48% 40%" },
};
const fmtDate = (v: string) => { const d = new Date(`${v}T00:00:00`); return Number.isNaN(d.getTime()) ? v : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); };

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ── the builder ───────────────────────────────────────────────────── */
export default function Builder() {
  const [s, dispatch] = useReducer(reduce, null, () => { const t = fromTemplate("inspection"); return { def: t.def, answers: t.answers, sent: null, returned: null, count: 0 }; });
  const [panel, setPanel] = useState<"fields" | "workflow">("fields");
  const [view, setView] = useState<"form" | "queue">("form");
  const [json, setJson] = useState(false);
  const [said, setSaid] = useState("");
  const [missing, setMissing] = useState<Set<string>>(new Set());
  const urls = useRef<Set<string>>(new Set());
  const uid = useId();

  const issues = useMemo(() => validate(s.def), [s.def]);
  const errors = issues.filter((i) => i.severity === "error"), notes = issues.filter((i) => i.severity === "warning");
  const definition = useMemo(() => JSON.stringify(toDefinition(s.def, issues), null, 2), [s.def, issues]);
  const steps = active(s.def);

  useEffect(() => () => { urls.current.forEach((u) => URL.revokeObjectURL(u)); }, []);
  /* a required answer, once given, is no longer missing */
  useEffect(() => { setMissing((m) => (m.size ? new Set([...m].filter((id) => !(s.answers[id] ?? "").trim())) : m)); }, [s.answers]);

  const focus = (id?: string) => {
    if (!id) return;
    const isField = id.startsWith("ab-f-") || id === ctl.add || id === ctl.name;
    const isStep = id.startsWith("ab-s-");
    if (isField && id !== ctl.name) setPanel("fields");
    if (isStep) setPanel("workflow");
    window.requestAnimationFrame(() => document.getElementById(id)?.focus());
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    const gaps = s.def.fields.filter((f) => f.required && !(s.answers[f.id] ?? "").trim());
    if (gaps.length) {
      setMissing(new Set(gaps.map((f) => f.id)));
      setSaid(`${gaps.length} required ${gaps.length === 1 ? "field is" : "fields are"} empty.`);
      document.getElementById(`ab-in-${gaps[0].id}`)?.focus();
      return;
    }
    if (errors.length) { setSaid(`The application has ${errors.length} ${errors.length === 1 ? "problem" : "problems"} to fix before a record can be sent.`); return; }
    dispatch({ t: "send" });
    setView("queue");
    setSaid(`Record ${code(s.returned?.n ?? s.count + 1)} sent. It is now in the review queue.`);
  };

  const exportIt = () => {
    if (errors.length) { setSaid(`Fix ${errors.length} ${errors.length === 1 ? "problem" : "problems"} to export.`); return; }
    download(fileName(s.def), definition);
    setSaid(`Downloaded ${fileName(s.def)}.`);
  };

  const photoFrom = (id: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    urls.current.add(url);
    dispatch({ t: "answer", id, v: url });
  };

  const tpl = TEMPLATES.find((t) => t.id === s.def.template)!;
  const art = SAMPLE_ART[s.def.template];
  const photoSrc = (v: string) => (v === SAMPLE_PHOTO ? art.src : v);

  return (
    <section className={`xp ab ${SV_FONTS}`} aria-label="Application builder. A preview, on sample data">
      <header className="xp-bar-top">
        <span className="xp-mark" aria-hidden><i /><i /><i /></span>
        <p className="xp-name"><span className="xp-name-k">Chakra · App builder</span><span className="xp-name-d">{s.def.name.trim() || "Untitled application"}</span></p>
        <span className="xp-tags"><span className="xp-tag is-demo">Sample data</span><span className="xp-tag is-file">Preview, in build</span></span>
      </header>

      <div className="ab-top">
        <div className="ab-tpl" role="group" aria-label="Start from a template">
          <span className="xp-cap">Start from</span>
          <div className="ab-tpl-row">
            {TEMPLATES.map((t) => (
              <button key={t.id} type="button" aria-pressed={s.def.template === t.id} onClick={() => { dispatch({ t: "template", id: t.id }); setMissing(new Set()); setView("form"); setSaid(`${t.label} loaded.`); }}>
                <b>{t.label}</b><span>{t.line}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="ab-out">
          <button type="button" className="ab-btn is-line" aria-expanded={json} aria-controls={`${uid}-json`} onClick={() => setJson((v) => !v)}><Code2 size={15} aria-hidden />{json ? "Hide JSON" : "View JSON"}</button>
          <button type="button" className="ab-btn" onClick={exportIt} aria-disabled={errors.length > 0} aria-describedby={`${uid}-checks`}><Download size={15} aria-hidden />Export JSON</button>
        </div>
      </div>

      {json ? (
        <div id={`${uid}-json`} className="ab-json" role="region" aria-label="The application definition, as JSON" tabIndex={0}>
          <pre>{definition}</pre>
        </div>
      ) : <div id={`${uid}-json`} hidden />}

      <div className="ab-body">
        {/* ── editor ── */}
        <div className="ab-edit">
          <label className="ab-name" htmlFor={ctl.name}>
            <span className="xp-cap">Application name</span>
            <input id={ctl.name} type="text" value={s.def.name} maxLength={60} onChange={(e) => dispatch({ t: "name", v: e.target.value })} aria-invalid={!s.def.name.trim()} />
          </label>

          <div className="xp-seg ab-seg" role="group" aria-label="Edit the form or the workflow">
            <button type="button" aria-pressed={panel === "fields"} onClick={() => setPanel("fields")}>Form <i>{s.def.fields.length} fields</i></button>
            <button type="button" aria-pressed={panel === "workflow"} onClick={() => setPanel("workflow")}>Workflow <i>{steps.length} steps</i></button>
          </div>

          {panel === "fields" ? (
            <div className="ab-panel">
              <ol className="ab-fields" aria-label="Fields in the form">
                {s.def.fields.map((f, i) => (
                  <li key={f.id} className="ab-f">
                    <span className="ab-f-n" aria-hidden>{i + 1}</span>
                    <div className="ab-f-main">
                      <div className="ab-f-top">
                        <label className="xp-vh" htmlFor={ctl.label(f)}>Name of field {i + 1}</label>
                        <input id={ctl.label(f)} type="text" value={f.label} maxLength={48} onChange={(e) => dispatch({ t: "field", id: f.id, patch: { label: e.target.value } })} aria-invalid={issues.some((x) => x.target === ctl.label(f) && x.severity === "error")} />
                        <label className="xp-vh" htmlFor={`ab-f-${f.id}-type`}>Type of {f.label || `field ${i + 1}`}</label>
                        <select id={`ab-f-${f.id}-type`} value={f.type} onChange={(e) => dispatch({ t: "field", id: f.id, patch: { type: e.target.value as FieldType } })}>
                          {FIELD_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                        </select>
                      </div>
                      {f.type === "choice" ? (
                        <label className="ab-f-opts" htmlFor={ctl.options(f)}>
                          <span>Options, separated by commas</span>
                          <input id={ctl.options(f)} type="text" value={f.options.join(", ")} onChange={(e) => dispatch({ t: "field", id: f.id, patch: { options: e.target.value.split(",").map((o) => o.trimStart()) } })} aria-invalid={issues.some((x) => x.target === ctl.options(f) && x.severity === "error")} />
                        </label>
                      ) : null}
                      <div className="ab-f-bot">
                        <label className="ab-check"><input type="checkbox" checked={f.required} onChange={(e) => dispatch({ t: "field", id: f.id, patch: { required: e.target.checked } })} /><span>Required</span></label>
                        <span className="ab-f-acts">
                          <button type="button" className="ab-ic" aria-label={`Move ${f.label || `field ${i + 1}`} up`} disabled={i === 0} onClick={() => dispatch({ t: "move", id: f.id, by: -1 })}><ArrowUp size={15} aria-hidden /></button>
                          <button type="button" className="ab-ic" aria-label={`Move ${f.label || `field ${i + 1}`} down`} disabled={i === s.def.fields.length - 1} onClick={() => dispatch({ t: "move", id: f.id, by: 1 })}><ArrowDown size={15} aria-hidden /></button>
                          <button type="button" className="ab-ic is-del" aria-label={`Remove ${f.label || `field ${i + 1}`}`} onClick={() => { dispatch({ t: "remove", id: f.id }); setSaid(`${f.label || "Field"} removed.`); }}><Trash2 size={15} aria-hidden /></button>
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
              <button id={ctl.add} type="button" className="ab-add" onClick={() => { dispatch({ t: "add" }); setSaid("Field added at the end of the form."); window.requestAnimationFrame(() => { const all = document.querySelectorAll<HTMLInputElement>(".ab-fields .ab-f-top input"); all[all.length - 1]?.select(); }); }} disabled={s.def.fields.length >= MAX_FIELDS}>
                <Plus size={16} aria-hidden />{s.def.fields.length >= MAX_FIELDS ? `${MAX_FIELDS} fields is the most a form holds here` : "Add a field"}
              </button>
            </div>
          ) : (
            <div className="ab-panel">
              <p className="ab-flow" aria-label="The workflow, in order">
                {s.def.steps.map((x, k) => (
                  <span key={x.id} className={`${x.on ? "" : "is-off"}${x.on && x.approval ? " is-appr" : ""}`}>
                    {k ? <i aria-hidden>→</i> : null}{STEP_WORD[x.id]}{x.on && x.approval ? <Check size={11} strokeWidth={3} aria-label=", needs approval" /> : null}{x.on ? null : <span className="xp-vh"> (off)</span>}
                  </span>
                ))}
              </p>
              <ol className="ab-steps" aria-label="Steps of the workflow">
                {s.def.steps.map((x, k) => (
                  <li key={x.id} className={`ab-s${x.on ? "" : " is-off"}`}>
                    <div className="ab-s-h">
                      <span className="ab-f-n" aria-hidden>{k + 1}</span>
                      <b>{STEP_WORD[x.id]}</b>
                      {x.id === "collect" ? <span className="ab-s-fixed">Always first</span>
                        : <label className="ab-check"><input type="checkbox" checked={x.on} onChange={(e) => dispatch({ t: "step", id: x.id, patch: { on: e.target.checked } })} /><span>Include</span></label>}
                    </div>
                    {x.on ? (
                      <div className="ab-s-b">
                        <label className="ab-s-who" htmlFor={ctl.actor(x.id)}>
                          <span>Who acts</span>
                          <select id={ctl.actor(x.id)} value={x.actor} onChange={(e) => dispatch({ t: "step", id: x.id, patch: { actor: e.target.value as AppStep["actor"] } })} aria-invalid={issues.some((v) => v.target === ctl.actor(x.id) && v.severity === "error")}>
                            {ACTORS.filter((r) => x.id !== "collect" || r.id !== "auto").map((r) => <option key={r.id} value={r.id}>{r.label}{x.approval && !r.approves ? " (cannot approve)" : ""}</option>)}
                          </select>
                        </label>
                        {x.id === "collect" ? null : x.id === "approve"
                          ? <p className="ab-s-fixed is-appr"><Check size={12} strokeWidth={3} aria-hidden />Always needs a person&apos;s approval</p>
                          : <label className="ab-check"><input id={ctl.approval(x.id)} type="checkbox" checked={x.approval} onChange={(e) => dispatch({ t: "step", id: x.id, patch: { approval: e.target.checked } })} /><span>Needs a person&apos;s approval</span></label>}
                        {x.id === "report" ? (
                          <label className="ab-s-who" htmlFor={`${uid}-report`}>
                            <span>Report type</span>
                            <select id={`${uid}-report`} value={s.def.report} onChange={(e) => dispatch({ t: "report", v: e.target.value as ReportKind })}>
                              {REPORTS.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                            </select>
                          </label>
                        ) : null}
                        <p className="ab-s-say">{stepLine(s.def, x)}</p>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className="ab-checks" id={`${uid}-checks`}>
            <p className="ab-checks-h" aria-live="polite">
              {errors.length ? <><CircleAlert size={15} aria-hidden /><b>{errors.length} {errors.length === 1 ? "problem" : "problems"}</b> to fix before export</> : <><Check size={15} strokeWidth={2.6} aria-hidden /><b>All checks pass.</b> Ready to export</>}
              {notes.length ? <span>, {notes.length} {notes.length === 1 ? "note" : "notes"}</span> : null}
            </p>
            {issues.length ? (
              <ul>{issues.map((x, k) => (
                <li key={k} className={`is-${x.severity}`}>
                  <button type="button" onClick={() => focus(x.target)}>{x.severity === "error" ? <CircleAlert size={14} aria-hidden /> : <AlertTriangle size={14} aria-hidden />}<span><span className="xp-vh">{x.severity === "error" ? "Problem: " : "Note: "}</span>{x.message}</span></button>
                </li>
              ))}</ul>
            ) : null}
          </div>
        </div>

        {/* ── previews ── */}
        <div className="ab-prev">
          <div className="xp-seg ab-seg ab-prev-seg" role="group" aria-label="Preview">
            <button type="button" aria-pressed={view === "form"} onClick={() => setView("form")}>Phone form</button>
            <button type="button" aria-pressed={view === "queue"} onClick={() => setView("queue")}>Review queue{s.sent && !done(s) ? <i>1</i> : null}</button>
          </div>

          <div className={`ab-phone-wrap${view === "form" ? " is-on" : ""}`}>
            <p className="xp-cap ab-prev-cap">The form, on a field phone</p>
            <div className="ab-phone">
              <div className="ab-ph" role="region" aria-label={`Phone preview of the ${s.def.name || "application"} form`} tabIndex={0}>
                <div className="ab-ph-top">
                  <b>{s.def.name.trim() || "Untitled application"}</b>
                  <span>Step 1 of {steps.length}: collect</span>
                </div>
                <p className="ab-ph-off"><i aria-hidden />Offline. Saved on this phone, encrypted, sent when there is signal.</p>
                {s.returned ? <p className="ab-ph-back">{s.returned.text}</p> : null}
                <form className="ab-ph-form" onSubmit={send} noValidate>
                  {s.def.fields.length ? s.def.fields.map((f) => (
                    <FormField key={f.id} f={f} v={s.answers[f.id] ?? ""} missing={missing.has(f.id)} photo={photoSrc(s.answers[f.id] ?? "")} artPos={art.pos}
                      set={(v) => dispatch({ t: "answer", id: f.id, v })} file={(e) => photoFrom(f.id, e)} />
                  )) : <p className="ab-ph-empty">This form has no fields yet. Add one on the left.</p>}
                  <button type="submit" className="ab-ph-send">{steps[1] ? `Send for ${STEP_WORD[steps[1].id].toLowerCase()}` : "Send"}</button>
                </form>
              </div>
            </div>
          </div>

          <div className={`ab-queue-wrap${view === "queue" ? " is-on" : ""}`}>
            <p className="xp-cap ab-prev-cap">The record it produces, in the review queue</p>
            <Queue s={s} photoSrc={photoSrc} artPos={art.pos} onAct={(kind) => {
              const cur = s.sent ? steps[s.sent.at] : null;
              dispatch({ t: "act", kind });
              if (kind === "return") { setView("form"); setSaid(`Returned to the ${lower(ACTOR_WORD[steps[0].actor])}.`); }
              else if (cur) setSaid(`${doneText(s.def, cur)}.`);
            }} onFresh={() => { dispatch({ t: "fresh" }); setView("form"); setSaid("A new, empty record is open on the phone."); }} />
          </div>
        </div>
      </div>

      <p className="ab-foot"><span>{tpl.label} template, changed freely. Nothing here is sent or stored; a photo you choose stays in this page.</span></p>
      <p className="xp-vh" aria-live="polite">{said}</p>
    </section>
  );
}

const done = (s: State) => !!s.sent && s.sent.at >= active(s.def).length;

/** A plain line under each step: who does what, and what happens to the record. */
function stepLine(def: AppDef, x: AppStep) {
  const who = ACTOR_WORD[x.actor];
  if (x.id === "collect") return `A ${lower(who)} fills in the form on a phone, with or without signal.`;
  if (x.actor === "auto") return x.id === "report" ? `Each record is added to the ${lower(REPORT_WORD[def.report])} automatically.` : x.approval ? "Rules cannot approve. Choose an approver role." : "Rules check each record the moment it arrives.";
  if (x.approval) return canApprove(x.actor) ? `A ${lower(who)} accepts or returns each record, with a name and a reason.` : `A ${lower(who)} cannot approve. Choose an approver role.`;
  return x.id === "report" ? `A ${lower(who)} prepares the ${lower(REPORT_WORD[def.report])}.` : `A ${lower(who)} looks at each record and marks it done.`;
}

/* ── a field on the phone ──────────────────────────────────────────── */
function FormField({ f, v, set, file, missing, photo, artPos }: { f: AppField; v: string; set: (v: string) => void; file: (e: ChangeEvent<HTMLInputElement>) => void; missing: boolean; photo: string; artPos: string }) {
  const id = `ab-in-${f.id}`, err = `${id}-err`;
  const name = f.label.trim() || "Untitled field";
  const req = f.required ? <em aria-hidden> *</em> : null;
  const bad = missing ? { "aria-invalid": true, "aria-describedby": err } : {};
  const msg = missing ? <span id={err} className="ab-ph-err">Required</span> : null;
  if (f.type === "choice") {
    const opts = f.options.map((o) => o.trim()).filter(Boolean);
    return (
      <fieldset className={`ab-ph-f${missing ? " is-bad" : ""}`} {...(missing ? { "aria-describedby": err } : {})}>
        <legend>{name}{req}{f.required ? <span className="xp-vh"> (required)</span> : null}</legend>
        <div className="ab-ph-chips">
          {opts.length ? opts.map((o, k) => (
            <label key={`${o}-${k}`} className="ab-ph-chip"><input type="radio" name={id} id={k === 0 ? id : undefined} checked={v === o} onChange={() => set(o)} /><span>{o}</span></label>
          )) : <span className="ab-ph-hint">No options yet</span>}
        </div>
        {msg}
      </fieldset>
    );
  }
  if (f.type === "photo") {
    return (
      <div className={`ab-ph-f${missing ? " is-bad" : ""}`}>
        <span className="ab-ph-l" id={`${id}-l`}>{name}{req}{f.required ? <span className="xp-vh"> (required)</span> : null}</span>
        {v ? (
          <div className="ab-ph-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt={v === SAMPLE_PHOTO ? "A sample photo: a painted scene" : "The photo you chose"} style={{ objectPosition: v === SAMPLE_PHOTO ? artPos : "50% 50%" }} />
            <span>{v === SAMPLE_PHOTO ? "Sample photo" : "Your photo, kept in this page"}</span>
            <button type="button" className="ab-ic" aria-label={`Remove the photo from ${name}`} onClick={() => set("")}><X size={15} aria-hidden /></button>
          </div>
        ) : (
          <div className="ab-ph-row">
            <input id={id} type="file" accept="image/*" capture="environment" className="xp-vh ab-ph-file" onChange={file} aria-labelledby={`${id}-l ${id}-pick`} {...bad} />
            <label htmlFor={id} id={`${id}-pick`} className="ab-ph-btn"><Upload size={15} aria-hidden />Take or choose</label>
            <button type="button" className="ab-ph-btn is-quiet" onClick={() => set(SAMPLE_PHOTO)}>Use a sample</button>
          </div>
        )}
        {msg}
      </div>
    );
  }
  if (f.type === "location") {
    return (
      <div className={`ab-ph-f${missing ? " is-bad" : ""}`}>
        <span className="ab-ph-l" id={`${id}-l`}>{name}{req}{f.required ? <span className="xp-vh"> (required)</span> : null}</span>
        {v ? (
          <div className="ab-ph-loc"><MapPin size={15} aria-hidden /><span>{v}</span><button type="button" className="ab-ic" aria-label={`Clear ${name}`} onClick={() => set("")}><X size={15} aria-hidden /></button></div>
        ) : (
          <button id={id} type="button" className="ab-ph-btn" onClick={() => set(SAMPLE_POINT)} aria-describedby={missing ? err : undefined}><MapPin size={15} aria-hidden />Use a sample point</button>
        )}
        {msg}
      </div>
    );
  }
  return (
    <div className={`ab-ph-f${missing ? " is-bad" : ""}`}>
      <label className="ab-ph-l" htmlFor={id}>{name}{req}{f.required ? <span className="xp-vh"> (required)</span> : null}</label>
      <input id={id} type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"} inputMode={f.type === "number" ? "decimal" : undefined} value={v} onChange={(e) => set(e.target.value)} {...bad} />
      {msg}
    </div>
  );
}

/* ── the review queue ──────────────────────────────────────────────── */
function Queue({ s, onAct, onFresh, photoSrc, artPos }: { s: State; onAct: (k: "done" | "approve" | "return") => void; onFresh: () => void; photoSrc: (v: string) => string; artPos: string }) {
  const steps = active(s.def);
  const sent = s.sent;
  const answers = sent ? sent.answers : s.answers;
  const at = sent ? sent.at : 0;
  const cur = steps[at];
  const finished = !!sent && at >= steps.length;
  const gaps = s.def.fields.filter((f) => f.required && !(answers[f.id] ?? "").trim()).length;
  const waitingOn = cur ? `${ACTOR_WORD[cur.actor]}, ${STEP_WORD[cur.id].toLowerCase()}` : "";
  const status = !sent ? (gaps ? `Draft. ${gaps} required ${gaps === 1 ? "answer" : "answers"} missing` : "Draft. Ready to send from the phone") : finished ? "Complete" : `Waiting for ${waitingOn}`;
  return (
    <div className="ab-q">
      <div className="ab-q-head">
        <b>Review queue</b>
        <span>{sent && !finished ? "1 waiting" : "Nothing waiting"}</span>
      </div>
      <article className={`ab-q-item${sent ? " is-sent" : ""}`} aria-label={`Record ${sent ? code(sent.n) : "draft"}`}>
        <header>
          <div><b>{s.def.name.trim() || "Untitled application"}</b><span className="ab-q-code">{sent ? code(sent.n) : "Not sent"}</span></div>
          <p className={`ab-q-status${finished ? " is-ok" : sent ? " is-wait" : ""}`} aria-live="polite">{status}</p>
        </header>

        <ol className="ab-q-steps" aria-label="Where the record is">
          {steps.map((x, k) => {
            const state = !sent ? (k === 0 ? "now" : "later") : k < at ? "done" : k === at ? "now" : "later";
            const entry = sent?.log.find((e) => e.step === x.id);
            return (
              <li key={x.id} className={`is-${state}`}>
                <i aria-hidden>{state === "done" ? <Check size={11} strokeWidth={3.2} /> : null}</i>
                <span><b>{STEP_WORD[x.id]}</b><small>{entry ? entry.text : `${ACTOR_WORD[x.actor]}${x.approval ? ", approval" : ""}`}</small></span>
                <span className="xp-vh">{state === "done" ? ", done" : state === "now" ? ", current step" : ", to come"}</span>
              </li>
            );
          })}
        </ol>

        <dl className="ab-q-vals">
          {s.def.fields.map((f) => {
            const v = (answers[f.id] ?? "").trim();
            return (
              <div key={f.id} className={!v && f.required ? "is-miss" : !v ? "is-none" : undefined}>
                <dt>{f.label.trim() || "Untitled field"}</dt>
                <dd>{!v ? (f.required ? "Required, missing" : "Not recorded")
                  // eslint-disable-next-line @next/next/no-img-element
                  : f.type === "photo" ? <span className="ab-q-photo"><img src={photoSrc(v)} alt="" style={{ objectPosition: v === SAMPLE_PHOTO ? artPos : "50% 50%" }} />{v === SAMPLE_PHOTO ? "Sample photo" : "Photo attached"}</span>
                  : f.type === "location" ? <span className="ab-q-loc"><MapPin size={12} aria-hidden />{v}</span>
                  : f.type === "date" ? fmtDate(v) : v}</dd>
              </div>
            );
          })}
        </dl>

        <div className="ab-q-acts">
          {!sent ? <p className="ab-q-say">Send it from the phone to start the workflow.</p>
            : finished ? <><p className="ab-q-say"><Check size={14} strokeWidth={2.6} aria-hidden />Every step is done.</p><button type="button" className="ab-btn is-line" onClick={onFresh}><RotateCcw size={14} aria-hidden />New record</button></>
            : cur && cur.approval ? <>
              <button type="button" className="ab-btn" onClick={() => onAct("approve")} disabled={!canApprove(cur.actor)}><Check size={14} strokeWidth={2.6} aria-hidden />{cur.id === "approve" ? "Approve" : "Accept"} as {lower(ACTOR_WORD[cur.actor])}</button>
              <button type="button" className="ab-btn is-line" onClick={() => onAct("return")}>Return</button>
            </> : cur ? <button type="button" className="ab-btn" onClick={() => onAct("done")}><Check size={14} strokeWidth={2.6} aria-hidden />Mark done as {lower(ACTOR_WORD[cur.actor])}</button> : null}
        </div>
      </article>
      <p className="ab-q-note">In the product, each decision is kept with the record: who, when and why.</p>
    </div>
  );
}

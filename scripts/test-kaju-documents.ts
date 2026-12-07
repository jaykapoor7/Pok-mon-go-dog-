import assert from "node:assert/strict";
import { cleanComposed, compareRows, runDocTool, isoDate, normTag, periodFromText, rowsFromText, sayReconciliation, type Animal } from "../src/sp3/ai/documents";
import { sarvamApproved, scanText } from "../src/lib/sarvam";
import type { ToolCtx } from "../src/sp3/ai/tools";

/* Kaju and attached documents: the comparison with the register is by fixed rules, the report is bounded and never
   built without Confirm, and Sarvam is closed unless each use was approved by name. No network, no model. */
let n = 0; const ok = (m: string) => { n++; console.log(`ok ${n} - ${m}`); };
globalThis.fetch = (() => { throw new Error("no network in this test"); }) as typeof fetch;

assert.equal(isoDate("03-10-2026"), "2026-10-03"); assert.equal(isoDate("3/10/26"), "2026-10-03"); assert.equal(isoDate("2026-10-03"), "2026-10-03");
assert.equal(isoDate("31-02-2026"), null); assert.equal(isoDate("soon"), null); assert.equal(normTag(" kor 101 "), "KOR-101");
ok("dates as written on Indian paperwork are read day first; impossible dates are refused");

const text = "Period: 01-10-2026 to 15-11-2026\nSl\tTag\tName\tSurgery\n1\tKOR-101\tBruno\t03-10-2026\tYes\n2\tIND102\tKalu\t08-10-2026\n3\tno tag here\t09-10-2026\nTotal 2 to 15 dogs";
assert.deepEqual(rowsFromText(text), [{ tag: "KOR-101", date: "2026-10-03" }, { tag: "IND-102", date: "2026-10-08" }]);
assert.deepEqual(periodFromText(text), { from: "2026-10-01", to: "2026-11-15" });
ok("rows are a tag with a date; a period line and ordinary words are not taken for tags");

const A = (code: string, status: string, on: string[]): Animal => ({ id: code, code, name: null, sterilisation_status: status, vaccination_status: "unknown", medical_events: on.map((event_date) => ({ kind: "sterilisation", event_date })) });
const animals = [A("KOR-101", "sterilised", ["2026-10-03"]), A("IND-102", "sterilised", ["2026-10-06"]), A("WHI-117", "unknown", ["2026-11-07"]), A("YEL-118", "unknown", [])];
const R = (tag: string, date: string | null) => ({ tag, date });
const r = compareRows([R("KOR-101", "2026-10-03"), R("IND-102", "2026-10-08"), R("WHI-117", "2026-11-07"), R("YEL-118", "2026-11-10"), R("KOR-141", "2026-11-12"), R("KOR-101", "2026-10-03"), R("", "2026-11-12")], animals, [...animals, A("JAY-114", "sterilised", ["2026-11-05"])], "sterilisation", "register.xlsx");
assert.equal(r.rows, 7); assert.equal(r.tags, 5); assert.equal(r.agrees, 1);
assert.deepEqual(r.findings, [
  { kind: "date_differs", tag: "IND-102", document: "2026-10-08", register: "2026-10-06" },
  { kind: "status_not_updated", tag: "WHI-117", status: "unknown" },
  { kind: "not_recorded", tag: "YEL-118", document: "2026-11-10" },
  { kind: "not_on_register", tag: "KOR-141" },
  { kind: "repeated_in_document", tag: "KOR-101", times: 2 },
  { kind: "missing_from_document", tag: "JAY-114", register: "2026-11-05" },
]);
assert.match(sayReconciliation(r), /5 tags.*1 agree[\s\S]*1 not on your register\*\*: KOR-141[\s\S]*IND-102 \(document 2026-10-08, register 2026-10-06\)/);
ok("a register is compared by tag and date into one list of findings, said the same way with or without a model");

async function main() {
const ctx = { db: {}, orgId: "org", userName: "Lead" } as unknown as ToolCtx;
const made = await runDocTool("compose_report", { title: "Reconciliation of the East Zone register", kind: "Register reconciliation", addressed_to: "Joint Director", sections: [{ heading: "Summary", figures: [{ label: "Entries agree", value: "10" }], paragraphs: ["Ten of fifteen tags agree."], table: { columns: ["Tag", "Finding"], rows: [["KOR-141", "Not on the register"], ["IND-102"]] } }, { junk: true }], notes: ["Compared by tag number."] }, ctx);
const p = made.proposals?.[0];
assert.ok(p?.kind === "composed_report"); assert.equal(p.doc.sections.length, 1); assert.deepEqual(p.doc.sections[0].table?.rows[1], ["IND-102", ""]);
assert.deepEqual(cleanComposed(p.doc), p.doc, "cutting a report to shape twice changes nothing");
assert.equal((await runDocTool("compose_report", { title: "", sections: [] }, ctx)).ok, false); assert.equal((await runDocTool("compose_report", { title: "T", sections: [{ heading: "H" }] }, { ...ctx, orgId: null })).ok, false);
assert.equal(cleanComposed({ title: "x".repeat(500), sections: [{ paragraphs: ["y".repeat(5000)] }] })?.sections[0].paragraphs[0].length, 1400);
ok("a report is a bounded proposal: junk sections dropped, ragged rows squared, long text cut, nothing without an organisation");

assert.equal(sarvamApproved("speech", {}), false); assert.equal(sarvamApproved("speech", { SARVAM_API_KEY: "k" }), false);
assert.equal(sarvamApproved("speech", { SARVAM_API_KEY: "k", STRAYPAW_SARVAM_APPROVED: "documents" }), false);
assert.equal(sarvamApproved("documents", { SARVAM_VOICE_API_KEY: "k", STRAYPAW_SARVAM_APPROVED: "speech, documents" }), true);
assert.equal(sarvamApproved("speech", { STRAYPAW_SARVAM_APPROVED: "speech" }), false);
ok("Sarvam stays closed without a key and an approval that names the use");

const scan = scanText({ documents: [{ pages: [{ blocks: [
  { text: "Period: 01-10-2026 to 15-11-2026\n| Sl | Tag No. | Date |\n|---|---|---|\n| 1 | KOR-101 | 03-10-2026 |", reading_order: 2 },
  { text: "<table><tr><th>Tag</th><th>Date</th></tr><tr><td>IND-102</td><td>08-10-2026</td></tr></table>", reading_order: 3 },
  { text: "ABC register", reading_order: 1 }] }] }] });
assert.equal(scan, "ABC register\nPeriod: 01-10-2026 to 15-11-2026\nSl\tTag No.\tDate\n1\tKOR-101\t03-10-2026\nTag\tDate\nIND-102\t08-10-2026");
assert.deepEqual(rowsFromText(scan).map((x) => x.tag), ["KOR-101", "IND-102"]);
ok("a scanned page's blocks become lines in reading order, tables as rows the rules can read");

console.log(`\n${n} checks passed`);
}
void main();

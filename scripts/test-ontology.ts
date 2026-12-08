/* The ontology registry must be internally consistent: every link points at a real type, and every column a page
   shows or follows is actually selected. Run: node --import tsx scripts/test-ontology.ts */
import assert from "node:assert/strict";
import { ONTOLOGY, linkUsable, objectType, sourceFor, type WorkspaceKind } from "../src/lib/ontology/registry";

const cols = (select: string) => { const top: string[] = [], joined: Record<string, string[]> = {}; let depth = 0, cur = "", parent = "";
  for (const ch of select + ",") { if (ch === "(") { parent = cur.split("!")[0].trim(); joined[parent] = []; cur = ""; depth++; } else if (ch === ")") { if (cur.trim()) joined[parent].push(cur.trim()); cur = ""; depth--; } else if (ch === ",") { if (cur.trim()) (depth ? joined[parent] : top).push(cur.trim()); cur = ""; } else cur += ch; }
  return { top, joined }; };
const has = (select: string, key: string) => { const { top, joined } = cols(select); const [a, b] = key.split("."); return b ? !!joined[a]?.includes(b) : top.includes(a); };

assert.equal(ONTOLOGY.length, 13, "thirteen object types");
assert.equal(new Set(ONTOLOGY.map((t) => t.id)).size, 13, "ids are unique");
for (const t of ONTOLOGY) {
  assert.ok(t.sources.length, `${t.id} is held somewhere`);
  assert.ok(t.provenance && t.access && t.means, `${t.id} states meaning, provenance and access`);
  for (const l of t.links) assert.ok(objectType(l.to), `${t.id} → ${l.to} exists`);
  for (const s of t.sources) {
    for (const k of [s.id, ...s.title, ...(s.sub ?? []), ...s.cols.map((c) => c.key), ...s.props.map((c) => c.key), s.order[0]]) assert.ok(has(s.select, k), `${t.id}/${s.table} selects ${k}`);
    for (const k of s.search ?? []) assert.ok(!k.includes(".") && has(s.select, k), `${t.id}/${s.table} searches a selected top-level column (${k})`);
    if (s.open) assert.ok(has(s.select, s.open.key), `${t.id}/${s.table} can open its working page`);
    if (s.scope.kind === "joined") assert.ok(s.select.includes(`${s.scope.col.split(".")[0]}!inner(`), `${t.id}/${s.table} inner-joins the parent it is limited by`);
  }
}
/* Every kind of organisation gets a consistent view: a type is held or it is not, and a usable link has both columns. */
const orgs: { workspace: WorkspaceKind; source?: string }[] = [{ workspace: "ngo", source: "ngo" }, { workspace: "government", source: "review_office" }, { workspace: "government", source: "oh_organisation" }, { workspace: "healthcare" }, { workspace: "research" }];
for (const org of orgs) {
  const held = ONTOLOGY.filter((t) => sourceFor(t, org));
  assert.ok(held.length >= 4, `${org.workspace} holds several types`);
  for (const t of held) for (const l of t.links) { const far = linkUsable(l, sourceFor(t, org)!, org); if (far) assert.ok(has(far.select, l.foreign) || l.foreign === far.id, `${t.id} → ${l.to} follows a selected column`); }
}
assert.ok(!sourceFor(objectType("animal")!, { workspace: "research" }), "a research unit is never given an operator's animals");
assert.ok(!sourceFor(objectType("claim")!, { workspace: "government", source: "oh_organisation" }), "claims go to the reviewing office only");
console.log("ontology registry: ok");

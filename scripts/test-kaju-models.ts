/* Kaju and the Model Library: every runnable model is offered to Kaju as a
   read-only tool, runs from the figures given without touching the database,
   cites the model's page, and refuses malformed figures plainly.
     NODE_PATH=scripts/shims/node_modules node --import tsx scripts/test-kaju-models.ts */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MODEL_TOOL_DEFS, TOOL_DEFS, runTool, type ToolCtx } from "../src/sp3/ai/tools";
import { MODELS } from "../src/lib/models/registry";

const noDb = new Proxy({}, { get() { throw new Error("a model tool touched the database"); } });
const ctx = { db: noDb, orgId: null, userName: null } as unknown as ToolCtx;
let n = 0; const ok = (m: string) => { n++; console.log("ok", m); };

(async () => {
  const runnable = MODELS.filter((m) => m.run);
  assert.equal(MODEL_TOOL_DEFS.length, runnable.length);
  for (const d of MODEL_TOOL_DEFS) assert.ok(!TOOL_DEFS.some((t) => t.name === d.name), `${d.name} does not clash with an existing tool`);
  ok("every runnable model is a tool, with no name clash");

  for (const m of runnable) {
    const out = await runTool(m.connects.kaju, m.example as Record<string, unknown>, ctx);
    assert.notEqual(out.ok, false, `${m.id} runs its example`);
    assert.match(out.summary, new RegExp(`^Ran ${m.name}`));
    assert.equal(out.citations[0]?.href, `/capabilities/applied-models/${m.id}`);
    assert.ok(!out.proposals?.length, "outside a workspace a model proposes nothing");
  }
  ok("each model runs from its figures alone and cites its page");

  const inOrg = { ...ctx, orgId: "00000000-0000-4000-8000-000000000001" } as ToolCtx;
  const planned = await runTool("plan_vaccination_round", MODELS.find((m) => m.id === "intervention-planning")!.example as Record<string, unknown>, inOrg);
  assert.ok(planned.proposals?.length, "a plan prepares tasks in a workspace");
  assert.ok(planned.proposals!.every((p) => p.kind === "add_task" && "orgId" in p && p.orgId === inOrg.orgId));
  assert.match(planned.summary, /prepared \d+ tasks? to confirm/);
  const coverageInOrg = await runTool("estimate_vaccination_coverage", MODELS.find((m) => m.id === "vaccination-coverage")!.example as Record<string, unknown>, inOrg);
  assert.ok(!coverageInOrg.proposals?.length, "only the plan prepares anything");
  ok("a plan's draft tasks become proposals a person confirms; nothing is saved by the model");

  const bad = await runTool("estimate_vaccination_coverage", { areas: [null] }, ctx);
  assert.equal(bad.ok, false);
  const wrong = await runTool("estimate_population", { marked: 5, seen: 3, markedSeen: 9 }, ctx);
  assert.equal(wrong.ok, false);
  assert.match(wrong.summary, /cannot be more/);
  ok("malformed or impossible figures are refused in plain words");

  const engine = readFileSync(new URL("../src/sp3/ai/engine.ts", import.meta.url), "utf8");
  assert.equal((engine.match(/MODEL_TOOL_DEFS/g) ?? []).length, 3, "offered to the model and accepted when called");
  ok("the engine offers model tools and accepts their calls");
  console.log(`\n${n} Kaju model tests passed`);
})().catch((e) => { console.error(e); process.exit(1); });

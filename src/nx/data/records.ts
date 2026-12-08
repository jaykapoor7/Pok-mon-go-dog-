import { getSupabase } from "@/lib/supabase";
import type { Source } from "@/lib/ontology/registry";

/* Reads for Sangam, driven by the ontology registry. Every read uses the signed-in person's own session, so the
   database's row-level security decides what comes back; the organisation filter here only narrows a member of
   several organisations to the one that is open. Nothing is written from here. */

export type Row = Record<string, unknown>;
export type Org = { org_id: string };
export type Page = { rows: Row[]; total: number | null };
type Result<T> = { data?: T; error?: string };
const clean = (s: string) => s.replace(/[,()%*\\]/g, " ").trim().slice(0, 60);
const say = (e: { message?: string } | null) => (e?.message ? e.message : "The records could not be read.");

function base(src: Source, org: Org, head: boolean) {
  const db = getSupabase(); if (!db) return null;
  let q = db.from(src.table).select(src.select, head ? { count: "exact", head: true } : { count: "exact" });
  if (src.scope.kind === "column" || src.scope.kind === "joined") q = q.eq(src.scope.col, org.org_id);
  for (const [col, op, val] of src.where ?? []) q = op === "eq" ? q.eq(col, val) : q.neq(col, val);
  return q;
}

async function people(src: Source, org: Org): Promise<Result<Row[]>> {
  const db = getSupabase(); if (!db || src.scope.kind !== "rpc") return { error: "Not connected." };
  const { data, error } = await db.rpc(src.scope.fn, { [src.scope.arg]: org.org_id });
  return error ? { error: say(error) } : { data: (Array.isArray(data) ? data : []) as Row[] };
}

export async function readRecords(src: Source, org: Org, opt: { search?: string; limit?: number; offset?: number; eq?: [string, string] } = {}): Promise<Result<Page>> {
  const limit = opt.limit ?? 50, offset = opt.offset ?? 0;
  if (src.scope.kind === "rpc") {
    const r = await people(src, org); if (!r.data) return { error: r.error };
    const s = (opt.search ?? "").toLowerCase();
    const rows = r.data.filter((x) => (!s || String(x.name ?? "").toLowerCase().includes(s)) && (!opt.eq || String(x[opt.eq[0]] ?? "") === opt.eq[1]));
    return { data: { rows: rows.slice(offset, offset + limit), total: rows.length } };
  }
  let q = base(src, org, false); if (!q) return { error: "Not connected." };
  const s = clean(opt.search ?? "");
  if (s && src.search?.length) q = q.or(src.search.map((c) => `${c}.ilike.%${s}%`).join(","));
  if (opt.eq) q = q.eq(opt.eq[0], opt.eq[1]);
  const { data, error, count } = await q.order(src.order[0], { ascending: src.order[1], nullsFirst: false }).range(offset, offset + limit - 1);
  return error ? { error: say(error) } : { data: { rows: (data ?? []) as unknown as Row[], total: count ?? null } };
}

export async function readRecord(src: Source, org: Org, id: string): Promise<Result<Row | null>> {
  if (src.scope.kind === "rpc") { const r = await people(src, org); return r.data ? { data: r.data.find((x) => String(x[src.id]) === id) ?? null } : { error: r.error }; }
  const q = base(src, org, false); if (!q) return { error: "Not connected." };
  const { data, error } = await q.eq(src.id, id).limit(1);
  return error ? { error: say(error) } : { data: ((data ?? []) as unknown as Row[])[0] ?? null };
}

export async function countRecords(src: Source, org: Org): Promise<number | null> {
  if (src.scope.kind === "rpc") { const r = await people(src, org); return r.data ? r.data.length : null; }
  const q = base(src, org, true); if (!q) return null;
  const { count, error } = await q;
  return error ? null : count ?? null;
}

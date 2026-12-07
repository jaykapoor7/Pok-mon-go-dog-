import type { ToolCtx, ToolOut } from "./tools";
import type { Citation } from "./types";

/* Two read tools about animals: one animal's whole record, and the register filtered by ward and status. Both read
   with the person's own access, bounded, and change nothing. "Unknown" is reported as unknown, never as "no". */

const STATUS = { sterilisation: ["sterilised", "not_sterilised", "unknown"], vaccination: ["vaccinated", "not_vaccinated", "unknown"] } as const;
export const ANIMAL_TOOL_DEFS = [
  { name: "animal_record", description: "One animal's whole record from this organisation's register: tag, name, ward, sterilisation and vaccination status, every care-log entry with its date, and its cases. Give the tag (e.g. KOR-101), the StrayPaw ID, or the name; a name shared by several animals returns the candidates to choose from.",
    input_schema: { type: "object", properties: { animal: { type: "string", description: "Tag, StrayPaw ID or name." } }, required: ["animal"] } },
  { name: "query_animals", description: "Count and list animals on this organisation's register by ward and by recorded sterilisation or vaccination status. Use for questions such as which animals in a ward have no vaccination recorded, or how many are sterilised. Returns the number matching and up to 40 of them with their last recorded procedure dates.",
    input_schema: { type: "object", properties: { ward: { type: "string" }, sterilisation: { type: "string", enum: STATUS.sterilisation }, vaccination: { type: "string", enum: STATUS.vaccination } } } },
] as const;
export type AnimalToolName = (typeof ANIMAL_TOOL_DEFS)[number]["name"];
export const isAnimalTool = (name: string): name is AnimalToolName => ANIMAL_TOOL_DEFS.some((t) => t.name === name);

type Dog = { id: string; code: string | null; name: string | null; straypaw_id: string | null; zone: string | null; sterilisation_status: string | null; vaccination_status: string | null; medical_events: { kind: string; event_date: string | null; notes?: string | null }[] | null };
const COLS = "id,code,name,straypaw_id,zone,sterilisation_status,vaccination_status";
const fail = (summary: string): ToolOut => ({ data: { error: summary }, summary, citations: [], ok: false });
const clean = (v: unknown) => (typeof v === "string" ? v.replace(/[%,()*\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) : "");
const cite = (d: Dog): Citation => ({ id: d.id, label: [d.code, d.name].filter(Boolean).join(" · ") || "Animal", href: `/ngo/animals/${d.id}`, kind: "animal" });
const last = (d: Dog, kind: string) => (d.medical_events ?? []).flatMap((e) => (e.kind === kind && e.event_date ? [e.event_date.slice(0, 10)] : [])).sort().pop() ?? null;
const brief = (d: Dog) => ({ tag: d.code, name: d.name, ward: d.zone, sterilisation: d.sterilisation_status ?? "unknown", vaccination: d.vaccination_status ?? "unknown", last_sterilisation: last(d, "sterilisation"), last_vaccination: last(d, "vaccination") });

async function animalRecord(input: Record<string, unknown>, { db, orgId }: ToolCtx): Promise<ToolOut> {
  const q = clean(input.animal);
  if (!orgId || q.length < 2) return fail(orgId ? "Give the animal's tag, StrayPaw ID or name" : "Needs an organisation workspace");
  const found = await db.from("dogs").select(`${COLS},medical_events(kind,event_date,notes)`).eq("ngo_id", orgId).or(`code.ilike.${q},straypaw_id.ilike.${q},name.ilike.%${q}%`).limit(6);
  if (found.error) return fail("The register could not be read");
  const dogs = found.data as unknown as Dog[];
  /* A tag or ID names one animal even when another animal's name contains the same letters. */
  const exact = dogs.filter((d) => [d.code, d.straypaw_id].some((v) => v?.toLowerCase() === q.toLowerCase()));
  const [d, ...others] = exact.length ? exact : dogs;
  if (!d) return { data: { found: false, asked: q }, summary: `No animal matches “${q}” on your register`, citations: [] };
  if (others.length) return { data: { found: false, several: [d, ...others].map(brief) }, summary: `${others.length + 1} animals match “${q}”`, citations: [d, ...others].map(cite) };
  const cases = await db.from("org_case_facts").select("id,case_code,title,status_class,condition_class,occurred_at,assignee_name,next_due").eq("ngo_id", orgId).eq("dog_id", d.id).order("occurred_at", { ascending: false, nullsFirst: false }).limit(8);
  const care = (d.medical_events ?? []).flatMap((e) => (e.event_date ? [{ kind: e.kind, date: e.event_date.slice(0, 10), notes: e.notes?.slice(0, 200) ?? null }] : [])).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 20);
  return { data: { found: true, animal: { ...brief(d), straypaw_id: d.straypaw_id }, care_log: care, cases: cases.data ?? "could not be read" }, summary: `Read ${cite(d).label}: ${care.length} care entries`,
    citations: [cite(d), ...(cases.data ?? []).map((c): Citation => ({ id: String(c.id), label: String(c.case_code ?? c.title ?? "Case"), href: `/ngo/cases/${String(c.id)}`, kind: "case" }))] };
}

async function queryAnimals(input: Record<string, unknown>, { db, orgId }: ToolCtx): Promise<ToolOut> {
  if (!orgId) return fail("Needs an organisation workspace");
  const ward = clean(input.ward);
  const steril = STATUS.sterilisation.find((s) => s === input.sterilisation), vacc = STATUS.vaccination.find((s) => s === input.vaccination);
  /* A status never set is stored as null and means the same as "unknown". */
  const is = (column: string, value: string) => (value === "unknown" ? `${column}.is.null,${column}.eq.unknown` : `${column}.eq.${value}`);
  let q = db.from("dogs").select(`${COLS},medical_events(kind,event_date)`, { count: "exact" }).eq("ngo_id", orgId).eq("is_demo", false);
  if (ward) q = q.ilike("zone", `%${ward}%`);
  if (steril) q = q.or(is("sterilisation_status", steril));
  if (vacc) q = q.or(is("vaccination_status", vacc));
  const got = await q.order("zone").limit(40);
  if (got.error) return fail("The register could not be read. Counts are unknown");
  const dogs = got.data as unknown as Dog[], matching = got.count ?? dogs.length;
  return { data: { filter: { ward: ward || null, sterilisation: steril ?? null, vaccination: vacc ?? null }, matching, shown: dogs.length, animals: dogs.map(brief), note: "Recorded statuses on the register, not a street count. Unknown means the record does not say." },
    summary: `${matching} animal${matching === 1 ? "" : "s"} match${ward ? ` in ${ward}` : ""}`, citations: dogs.slice(0, 10).map(cite) };
}

export async function runAnimalTool(name: AnimalToolName, input: Record<string, unknown>, ctx: ToolCtx): Promise<ToolOut> {
  switch (name) {
    case "animal_record": return animalRecord(input, ctx);
    case "query_animals": return queryAnimals(input, ctx);
  }
}

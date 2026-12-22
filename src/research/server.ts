import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AiReply } from "@/sp3/ai/types";
import { answerResearch } from "./answers";
import { unpackField, type FieldData } from "./types";

/** The field dataset the caller may read, or null. Row-level security decides; the caller's own session is used. */
export async function readField(db: SupabaseClient): Promise<FieldData | null> {
  const { data, error } = await db.from("research_datasets").select("payload").eq("slug", "field-demo").limit(1).maybeSingle();
  return error || !data ? null : unpackField(data.payload as Record<string, unknown>);
}
export async function researchReply(db: SupabaseClient, question: string): Promise<AiReply | null> {
  const d = await readField(db);
  return d ? answerResearch(question.slice(0, 2000), d) : null;
}

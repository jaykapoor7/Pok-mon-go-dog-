import { NextResponse } from "next/server";
import { caller } from "@/lib/connections/server";
import { allowUserRequest } from "@/lib/rate-limit";
import { hear, isSpeechLanguage, sarvamApproved, speak } from "@/lib/sarvam";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/* Speaking with Kaju inside the conversation. The voice is only a way in and out: a spoken question becomes text here,
   the person's own /api/ai call answers it with their own access, and the answer's words are read aloud. Spoken and
   typed turns therefore share one saved conversation, the same permissions and the same Confirm cards.
     GET                              → { speech }            whether this deployment offers it
     POST ?op=hear   WAV, 16 kHz mono → { transcript, lang }
     POST ?op=speak  { text, lang, voice? } → { audio }       base64 MP3
   Signed-in people only, counted against the same limit as questions. Nothing is stored. */

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
const failed = (status: number) => json({ error: status === 404 ? "Voice is not switched on here." : "The voice service could not do that just now. Try again." }, status === 404 ? 404 : 502);

export const GET = () => json({ speech: sarvamApproved("speech") });

async function heard(req: Request) {
  const audio = await req.arrayBuffer();
  /* 30 seconds of 16 kHz mono 16-bit audio is about 960 kB. */
  if (audio.byteLength < 3200 || audio.byteLength > 1_050_000) return json({ error: "Say it again, in under 30 seconds." }, 422);
  const r = await hear(audio);
  if (!r.ok) return failed(r.status);
  return r.transcript === "" ? json({ error: "I could not hear any words. Try again." }, 422) : json({ transcript: r.transcript, lang: r.language });
}
async function spoken(req: Request) {
  const body: unknown = await req.json().catch(() => null);
  const { text, lang, voice }: { text?: unknown; lang?: unknown; voice?: unknown } = body !== null && typeof body === "object" ? body : {};
  if (typeof text !== "string" || text.trim() === "") return json({ error: "Nothing to say." }, 400);
  const r = await speak(text, isSpeechLanguage(lang) ? lang : "en-IN", typeof voice === "string" && /^[a-z]{3,12}$/.test(voice) ? voice : undefined);
  return r.ok ? json({ audio: r.audio }) : failed(r.status);
}

export async function POST(req: Request) {
  const c = await caller(req);
  if (!c) return json({ error: "Sign in first." }, 401);
  if (!(await allowUserRequest(c.db, "ai"))) return json({ error: "Too many voice turns at once. Wait a minute and try again." }, 429);
  return new URL(req.url).searchParams.get("op") === "hear" ? heard(req) : spoken(req);
}

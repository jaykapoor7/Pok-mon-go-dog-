import "server-only";

/* Sarvam AI for staff Kaju: speech in (Saaras), speech out (Bulbul), scanned pages (Sarvam Vision).
   Closed unless a key is present and STRAYPAW_SARVAM_APPROVED names the use ("speech", "documents").
   Nothing is stored and no words, audio or file content are logged. */

export type SarvamUse = "speech" | "documents";
export type Sarvam<T> = ({ ok: true } & T) | { ok: false; status: number };
type Env = Record<string, string | undefined>;

export const SPEECH_LANGUAGES = ["en-IN", "hi-IN", "kn-IN", "ta-IN", "te-IN", "ml-IN", "mr-IN", "bn-IN", "gu-IN", "pa-IN", "od-IN"] as const;
export type SpeechLanguage = (typeof SPEECH_LANGUAGES)[number];
export const isSpeechLanguage = (v: unknown): v is SpeechLanguage => SPEECH_LANGUAGES.some((l) => l === v);

const key = (env: Env) => (env.SARVAM_API_KEY ?? env.SARVAM_VOICE_API_KEY ?? "").trim();
export const sarvamApproved = (use: SarvamUse, env: Env = process.env) =>
  key(env) !== "" && (env.STRAYPAW_SARVAM_APPROVED ?? "").split(",").some((s) => s.trim() === use);

/** One request to Sarvam. A refusal, a timeout and a network failure all come back as a status (0 when none was received). */
async function call(use: SarvamUse, path: string, init: RequestInit, ms = 20_000): Promise<Sarvam<{ json: unknown }>> {
  if (!sarvamApproved(use)) return { ok: false, status: 404 };
  try {
    const r = await fetch(`https://api.sarvam.ai${path}`, { ...init, headers: { ...init.headers, "api-subscription-key": key(process.env) }, signal: AbortSignal.timeout(ms), cache: "no-store" });
    console.info("kaju_sarvam", { path: path.replace(/\/job\/[\w-]+/, "/job/:id"), status: r.status });
    return r.ok ? { ok: true, json: await r.json() } : { ok: false, status: r.status };
  } catch { return { ok: false, status: 0 }; }
}
const field = (json: unknown, name: string): unknown => (json !== null && typeof json === "object" ? (json as Record<string, unknown>)[name] : undefined);

/** A spoken turn (16 kHz WAV, at most 30 s) to text in the language it was spoken in. */
export async function hear(audio: ArrayBuffer): Promise<Sarvam<{ transcript: string; language: SpeechLanguage | null }>> {
  const form = new FormData();
  form.append("file", new Blob([audio], { type: "audio/wav" }), "turn.wav");
  form.append("model", "saaras:v4");
  form.append("mode", "codemix");
  form.append("language_code", "unknown");
  const r = await call("speech", "/speech-to-text", { method: "POST", body: form });
  if (!r.ok) return r;
  const language = field(r.json, "language_code");
  return { ok: true, transcript: String(field(r.json, "transcript") ?? "").trim().slice(0, 1200), language: isSpeechLanguage(language) ? language : null };
}

/** Text to speech in one language, as base64 MP3. `voice` is a Bulbul v3 speaker name; Sarvam refuses unknown ones. */
export async function speak(text: string, language: SpeechLanguage, voice = "shubh"): Promise<Sarvam<{ audio: string }>> {
  const r = await call("speech", "/text-to-speech", { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: text.replace(/\s+/g, " ").trim().slice(0, 1400), target_language_code: language, model: "bulbul:v3", speaker: voice, pace: 1.1, speech_sample_rate: 24000, output_audio_codec: "mp3" }) });
  if (!r.ok) return r;
  const audios = field(r.json, "audios");
  return Array.isArray(audios) && typeof audios[0] === "string" ? { ok: true, audio: audios[0] } : { ok: false, status: 502 };
}

/** What Sarvam Vision read, as lines. A table row (HTML or pipe-separated) becomes one line of tab-separated cells. */
export function scanText(result: unknown): string {
  type Block = { text?: string; reading_order?: number };
  const documents = field(result, "documents");
  const pages = (Array.isArray(documents) ? documents : []).flatMap((d: unknown) => { const p = field(d, "pages"); return Array.isArray(p) ? (p as { blocks?: Block[] }[]) : []; });
  const line = (l: string) => l.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/ {2,}/g, " ").trim();
  const lines = (raw: string) => raw.replace(/<\/tr>|<br\s*\/?>/gi, "\n").replace(/<\/t[hd]>\s*<t[hd][^>]*>/gi, "\t").split(/\r?\n/).map(line)
    .filter((l) => l !== "" && !/^[\s|:-]+$/.test(l)).map((l) => (/^\|.*\|$/.test(l) ? l.slice(1, -1).split("|").map((c) => c.trim()).join("\t") : l));
  return pages.map((p) => [...(p.blocks ?? [])].sort((a, b) => (a.reading_order ?? 0) - (b.reading_order ?? 0)).flatMap((b) => lines(b.text ?? "")).join("\n")).join("\n\n");
}

/** Read a scanned PDF or a photo of a page (print or handwriting, Indian scripts and English). Gives up after a minute. */
export async function readScan(bytes: Uint8Array<ArrayBuffer>, filename: string, mime: string): Promise<Sarvam<{ text: string }>> {
  const form = new FormData();
  form.append("file", new Blob([bytes], { type: mime }), filename.replace(/[^\w.-]+/g, "_").slice(0, 80));
  form.append("output_format", "json");
  form.append("content_type", "mixed");
  const job = await call("documents", "/doc-ai/v1/job/parse", { method: "POST", body: form }, 25_000);
  if (!job.ok) return job;
  const id = String(field(job.json, "job_id") ?? "");
  if (!/^[\w-]{6,80}$/.test(id)) return { ok: false, status: 502 };
  for (const until = Date.now() + 60_000; Date.now() < until;) {
    await new Promise((r) => setTimeout(r, 1500));
    const state = await call("documents", `/doc-ai/v1/job/${id}/status`, {}, 10_000);
    const status = state.ok ? String(field(state.json, "status")).toLowerCase() : "failed";
    if (status === "failed" || status === "rejected") return { ok: false, status: 502 };
    if (status !== "completed" && status !== "partially_completed") continue;
    const result = await call("documents", `/doc-ai/v1/job/${id}/results`, {}, 15_000);
    if (!result.ok) return result;
    const text = scanText(result.json);
    return text.trim() === "" ? { ok: false, status: 422 } : { ok: true, text };
  }
  return { ok: false, status: 504 };
}

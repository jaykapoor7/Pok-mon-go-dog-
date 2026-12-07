"use client";

import { wav, type Ears } from "@/oh/voiceAgent";

/* Speaking with Kaju inside the conversation: one spoken turn is recorded in the browser (the same recorder bite help
   uses), turned into text by /api/kaju/speech and asked like a typed question; the answer's words come back as audio.
   No audio is kept anywhere. */

export type Heard = { ok: true; text: string; lang: string | null } | { ok: false; error: string };

type Said = { transcript?: string; lang?: string | null; audio?: string; error?: string };
const post = (op: "hear" | "speak", token: string, body: Blob | string, signal?: AbortSignal): Promise<{ ok: boolean; json: Said }> =>
  fetch(`/api/kaju/speech?op=${op}`, { method: "POST", headers: { "Content-Type": typeof body === "string" ? "application/json" : "audio/wav", Authorization: `Bearer ${token}` }, body, signal })
    .then(async (r) => ({ ok: r.ok, json: (await r.json()) as Said })).catch(() => ({ ok: false, json: {} }));

/** Record one turn (it ends when the person pauses, or when `ears.stop()` is called) and turn it into text. */
export async function hearTurn(ears: Ears, token: string, signal: AbortSignal, onRecorded: () => void): Promise<Heard | null> {
  if (await ears.open()) return { ok: false, error: "The microphone is not available. Allow it for this site and try again." };
  const audio = await ears.record(signal, () => undefined);
  ears.close();
  if (audio === "no-speech") return null;
  onRecorded();
  const r = await post("hear", token, audio, signal);
  return r.ok && r.json.transcript ? { ok: true, text: r.json.transcript, lang: r.json.lang ?? null } : { ok: false, error: r.json.error ?? "The voice service could not be reached. Try again." };
}

/** What is read aloud: the answer's words without its markup, and only the opening when the answer is long. */
export function spokenText(text: string) {
  const plain = text.replace(/\*\*|^\s*[-•]\s+|[#_`>|]/gm, "").replace(/\s*\n+\s*/g, ". ").replace(/\.\s*\./g, ".").replace(/\s+/g, " ").trim();
  const cut = plain.slice(0, 520), stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("। "), cut.lastIndexOf("? "));
  return plain.length <= 520 || stop < 200 ? cut : cut.slice(0, stop + 1);
}

let player: HTMLAudioElement | null = null;
/** Called from the tap that starts a spoken turn, so the browser lets the answer play without another tap. */
export function unlockPlayback() {
  player ??= new Audio();
  player.src = URL.createObjectURL(wav(new Float32Array(800), 16_000));
  void player.play().catch(() => undefined);
}
/** Say an answer aloud; resolves when it ends, cannot start, or `signal` aborts. */
export async function sayAnswer(text: string, lang: string, token: string, signal: AbortSignal): Promise<void> {
  const r = await post("speak", token, JSON.stringify({ text: spokenText(text), lang }), signal);
  const a = player;
  if (!r.ok || !r.json.audio || !a || signal.aborted) return;
  await new Promise<void>((done) => {
    a.onended = a.onerror = () => done();
    signal.addEventListener("abort", () => { a.pause(); done(); }, { once: true });
    a.src = `data:audio/mpeg;base64,${r.json.audio}`;
    a.play().catch(() => done());
  });
}

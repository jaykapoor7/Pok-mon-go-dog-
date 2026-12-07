import { NextResponse } from "next/server";
import { caller } from "@/lib/connections/server";
import { kindOf, readFile } from "@/lib/files/native";
import { MAX_UPLOAD_BYTES, UPLOAD_LIMIT_MESSAGE } from "@/lib/files/limits";
import { allowUserRequest } from "@/lib/rate-limit";
import { readScan } from "@/lib/sarvam";
import type { Attachment } from "@/sp3/ai/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

/* POST multipart { file }: read a file a person attaches to their conversation with Kaju, for that conversation only.
   Typed PDFs, Word, Excel, CSV and PowerPoint are read on StrayPaw's own server. A photo of a page, or a PDF with no
   text in it, goes to Sarvam Vision when the owner has approved that use. Nothing is stored: the text returns to the
   browser and travels with the conversation. */

const IMAGE = /\.(jpe?g|png|webp|tiff?)$/i;
type Refusal = { status: number; error: string };
const refuse = (status: number, error: string): Refusal => ({ status, error });

async function scanned(name: string, bytes: Uint8Array<ArrayBuffer>, mime: string): Promise<Attachment | Refusal> {
  const scan = await readScan(bytes, name, mime);
  if (scan.ok) return { name, kind: mime === "application/pdf" ? "pdf" : "image", text: scan.text.slice(0, 30_000), read: "scan" };
  return refuse(422, scan.status === 404 ? "This looks like a scan or a photo, and reading scans is not switched on here. Attach the typed PDF or the spreadsheet instead." : "That scan could not be read just now. Try again.");
}
/** A typed file is its own text. A photo, or a PDF with almost no text in it, is a scan. */
async function read(file: File): Promise<Attachment | Refusal> {
  const name = file.name.slice(0, 160), ext = name.toLowerCase().split(".").pop() ?? "";
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (IMAGE.test(name)) return scanned(name, bytes, `image/${ext.replace("jpg", "jpeg").replace(/^tif$/, "tiff")}`);
  if (!kindOf(name, file.type)) return refuse(400, "Kaju can read PDF, Word, Excel, CSV and PowerPoint files, and photos or scans of pages.");
  const typed = await readFile(Buffer.from(bytes), name, file.type).catch(() => null);
  if (!typed) return refuse(400, "That file could not be read.");
  if (typed.kind === "pdf" && typed.text.replace(/\s/g, "").length < 40) return scanned(name, bytes, "application/pdf");
  return { name, kind: typed.kind, text: typed.text.slice(0, 30_000), read: "text" };
}

export async function POST(req: Request) {
  const c = await caller(req);
  const file = c ? (await req.formData().catch(() => null))?.get("file") : null;
  const out = !c ? refuse(401, "Sign in first.")
    : !(await allowUserRequest(c.db, "file-read")) ? refuse(429, "Files are temporarily limited. Try again shortly.")
    : !(file instanceof File) || file.size < 16 ? refuse(400, "Attach a file.")
    : file.size > MAX_UPLOAD_BYTES ? refuse(413, UPLOAD_LIMIT_MESSAGE)
    : await read(file);
  return NextResponse.json("error" in out ? { error: out.error } : out, { status: "error" in out ? out.status : 200, headers: { "Cache-Control": "no-store" } });
}

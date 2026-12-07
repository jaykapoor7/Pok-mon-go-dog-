import { NextResponse } from "next/server";
import { caller } from "@/lib/connections/server";
import { makeFile, type FileKind } from "@/lib/files/native";
import { buildReport } from "@/lib/files/reports";
import { allowUserRequest } from "@/lib/rate-limit";
import { REPORT_SOURCES, type ReportSource } from "@/sp3/ai/types";
import { cleanComposed } from "@/sp3/ai/documents";
import { buildBrandPdf } from "@/lib/files/brand-pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/* POST { format, source, title }: a report file built from the person's
   own records (their session; row-level security applies). No external
   account needed. */
const FORMATS: FileKind[] = ["pdf", "docx", "xlsx", "csv", "pptx", "geojson", "kml"];
export async function POST(req: Request) {
  const c = await caller(req);
  if (!c) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (!(await allowUserRequest(c.db, "file-export"))) return NextResponse.json({ error: "Exports or files are temporarily limited. Try again shortly." }, { status: 429 });
  if (!c.ngoId) return NextResponse.json({ error: "Reports need an organisation workspace." }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  /* A report Kaju wrote in the conversation, as the person confirmed it: cut to shape again, then the same PDF template
     as every other report. Nothing is read or written here. */
  if (b.document !== undefined) {
    const doc = cleanComposed(b.document);
    if (!doc) return NextResponse.json({ error: "That report could not be made. Ask Kaju to prepare it again." }, { status: 400 });
    const org = await c.db.from("ngos").select("name").eq("id", c.ngoId).maybeSingle();
    const bytes = buildBrandPdf({ title: doc.title, eyebrow: doc.eyebrow || undefined, organisation: typeof org.data?.name === "string" ? org.data.name : undefined, period: doc.period || undefined, facts: doc.addressedTo ? [`For: ${doc.addressedTo}`] : undefined,
      sections: doc.sections.map((s) => ({ heading: s.heading || undefined, figures: s.figures, paragraphs: s.paragraphs, table: s.table ?? undefined })),
      notes: [...doc.notes, "Prepared with Kaju from StrayPaw records and the documents named above. Check each figure against the records before it is signed or submitted."] });
    return new NextResponse(new Uint8Array(bytes), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="StrayPaw-${doc.title.replace(/[^\w -]+/g, "").trim().replace(/\s+/g, "-").slice(0, 60) || "report"}.pdf"`, "Cache-Control": "no-store" } });
  }
  const format = FORMATS.includes(b.format) ? (b.format as FileKind) : null;
  const source = REPORT_SOURCES.includes(b.source) ? (b.source as ReportSource) : null;
  if (!format || !source) return NextResponse.json({ error: "Choose a format and a report." }, { status: 400 });
  try {
    const report = await buildReport(source, c.db, String(b.title ?? "").slice(0, 120));
    /* A look before downloading: the same content the file will carry, first rows only. Nothing is written or sent. */
    if (b.preview === true) return NextResponse.json({ title: report.title, subtitle: report.subtitle ?? null, period: report.period ?? null, columns: report.columns.slice(0, 8), rows: report.rows.slice(0, 12).map((r) => r.slice(0, 8).map((v) => String(v).slice(0, 120))), total: report.rows.length, notes: (report.notes ?? []).slice(0, 4) }, { headers: { "Cache-Control": "no-store" } });
    const f = await makeFile(format, report);
    return new NextResponse(new Uint8Array(f.bytes), { headers: { "Content-Type": f.mime, "Content-Disposition": `attachment; filename="${f.filename}"`, "Cache-Control": "no-store" } });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message.slice(0, 200) }, { status: 400 });
  }
}

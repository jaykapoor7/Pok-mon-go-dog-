import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { allowUserRequest } from "@/lib/rate-limit";
import { areaRows } from "@/research/analysis";
import { areaTable } from "@/research/export";
import { toCsv } from "@/research/ingest";
import { readField } from "@/research/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* Area results as data:  GET /api/research/areas?format=json|csv|geojson  with the caller's own access token.
   The same figures as the screens, from the same functions. Read-only; row-level security decides what can be read. */
export async function GET(req: Request) {
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim(), key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const no = (error: string, status: number) => NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
  if (!token) return no("Send your access token as a Bearer token.", 401);
  if (!url || !key) return no("Not configured.", 503);
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: `Bearer ${token}` } } });
  if ((await db.auth.getUser(token)).error) return no("Your session has expired.", 401);
  /* The limiter only knows a fixed list of actions and refuses any other; this is a file export. */
  if (!(await allowUserRequest(db, "file-export"))) return no("Too many requests. Try again in ten minutes.", 429);
  const d = await readField(db);
  if (!d) return no("No dataset you may read.", 403);
  const format = new URL(req.url).searchParams.get("format") ?? "json", rows = areaTable(areaRows(d));
  const head = (type: string, ext: string) => ({ "Content-Type": type, "Cache-Control": "no-store", "Content-Disposition": `attachment; filename="junewell-demo-areas.${ext}"` });
  if (format === "csv") return new Response(toCsv(rows), { headers: head("text/csv; charset=utf-8", "csv") });
  if (format === "geojson") return new Response(JSON.stringify({ type: "FeatureCollection", features: d.areas.map((a, i) => ({ type: "Feature", id: a.code, geometry: a.geometry, properties: rows[i] })) }), { headers: head("application/geo+json", "geojson") });
  if (format !== "json") return no("Format is json, csv or geojson.", 400);
  return NextResponse.json({ simulated: true, columns: "recorded_ is counted from simulated records; estimated_ is a model estimate.", as_of: d.asOf, areas: rows }, { headers: { "Cache-Control": "no-store" } });
}

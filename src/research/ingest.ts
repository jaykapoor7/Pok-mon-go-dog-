import { readDate } from "@/lib/ngo-import/read";
import { getModel, runModel } from "@/lib/models/registry";
import { rng } from "@/lib/models/stats";
import type { ReidOut, Traits } from "@/lib/models/reid";
import { daysBetween } from "./analysis";
import { toLngLat } from "./simulate";
import type { FieldData, Sex, Size } from "./types";

/* An outside dataset, taken through the steps any dataset goes through before it may be analysed: read, map its columns
   to the shared fields, normalise values, place each row, remove repeats, compare with the register, report quality.
   Deterministic rules throughout; the one model is the trait comparison, and it only proposes. It runs in the browser:
   a file a person chooses is not sent anywhere. Every changed value keeps what it was. */

export const FIELDS = [
  { key: "id", label: "Record id", need: false, like: ["recordid", "id", "uid", "serial", "ref"] },
  { key: "date", label: "Date", need: true, like: ["date", "datetime", "vaccinationdate", "time", "when", "visited"] },
  { key: "lat", label: "Latitude", need: true, like: ["lat", "latitude", "gpslat", "y"] },
  { key: "lng", label: "Longitude", need: true, like: ["lon", "lng", "long", "longitude", "gpslon", "x"] },
  { key: "sex", label: "Sex", need: false, like: ["sex", "gender"] },
  { key: "size", label: "Size", need: false, like: ["size", "build"] },
  { key: "colours", label: "Colours", need: false, like: ["colour", "color", "coat", "colours", "markings"] },
  { key: "notch", label: "Ear notch", need: false, like: ["notch", "earnotch", "sterilised", "neutered", "abc"] },
  { key: "team", label: "Team", need: false, like: ["team", "crew", "group"] },
] as const;
export type FieldKey = (typeof FIELDS)[number]["key"];
export type Mapping = Partial<Record<FieldKey, number>>;
const plain = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

export function parseCsv(text: string, max = 5000): { header: string[]; rows: string[][]; cut: boolean } {
  const out: string[][] = []; let row: string[] = [], cell = "", q = false;
  const t = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && t[i + 1] === "\n") i++; row.push(cell); cell = ""; if (row.some((v) => v.trim())) out.push(row); row = []; if (out.length > max + 1) break; }
    else cell += c;
  }
  row.push(cell); if (row.some((v) => v.trim())) out.push(row);
  const [header = [], ...rows] = out;
  return { header: header.map((h) => h.trim()), rows: rows.slice(0, max), cut: rows.length > max };
}
export function guessMapping(header: string[]): Mapping {
  const m: Mapping = {}, used = new Set<number>();
  for (const exact of [true, false]) for (const f of FIELDS) {
    if (m[f.key] !== undefined) continue;
    const i = header.findIndex((h, n) => !used.has(n) && f.like.some((l) => (exact ? plain(h) === l : l.length > 2 && plain(h).includes(l))));
    if (i >= 0) { m[f.key] = i; used.add(i); }
  }
  return m;
}

export type Change = { field: string; was: string; now: string; rule: string };
export type Clean = { line: number; id: string; date: string; lat: number; lng: number; x: number; y: number; area: string | null; h3: string | null; sex: Sex; size: Size | "unknown"; colours: string[]; notch: boolean | null; team: string | null; changes: Change[]; repeatOf: string | null; match: { id: string; score: number } | null };
export type Held = { line: number; reason: string; raw: string[] };
export type Ingested = { read: number; clean: Clean[]; held: Held[]; kept: Clean[]; repeats: number; inArea: number; matched: number; filled: { label: string; have: number; of: number }[] };

const SEX: Record<string, Sex> = { m: "male", male: "male", f: "female", female: "female", bitch: "female" };
const SIZE: Record<string, Size> = { s: "small", small: "small", m: "medium", med: "medium", medium: "medium", l: "large", lg: "large", large: "large" };
const COLOUR: Record<string, string> = { fawn: "tan", brn: "brown", blk: "black", wht: "white", wh: "white", bk: "black", br: "brown" };

/** Which area holds a point: its 1 km cell belongs to exactly one. */
export function areaAt(d: FieldData, x: number, y: number) { const c = Math.floor(x / 1000), q = Math.floor(y / 1000); return d.areas.find((a) => a.cells.some(([i, j]) => i === c && j === q))?.code ?? null; }
const metres = (d: FieldData, lng: number, lat: number) => ({ x: (lng - d.origin.lng) * 111320 * Math.cos((d.origin.lat * Math.PI) / 180), y: (lat - d.origin.lat) * 110574 });

export function ingest(d: FieldData, table: { header: string[]; rows: string[][] }, map: Mapping, cellOf: ((lat: number, lng: number) => string) | null = null): Ingested {
  const clean: Clean[] = [], held: Held[] = [];
  const get = (r: string[], k: FieldKey) => (map[k] === undefined ? "" : (r[map[k]!] ?? "").trim());
  table.rows.forEach((r, i) => {
    const line = i + 2, changes: Change[] = [], hold = (reason: string) => held.push({ line, reason, raw: r });
    const note = (field: string, was: string, now: string, rule: string) => { if (was !== now) changes.push({ field, was, now, rule }); };
    const rawDate = get(r, "date"), dt = rawDate ? readDate(rawDate.replace(/[ T]\d{1,2}:\d{2}.*$/, "")) : null;
    if (!dt || !dt.y || !dt.d) return hold(rawDate ? `Date "${rawDate}" cannot be read as a day` : "No date");
    const date = `${dt.y}-${String(dt.m).padStart(2, "0")}-${String(dt.d).padStart(2, "0")}`; note("Date", rawDate, date, "Read day first, written as year-month-day");
    let lat = parseFloat(get(r, "lat")), lng = parseFloat(get(r, "lng"));
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) return hold("No usable coordinates");
    /* India lies between 6 and 38 north and 68 and 98 east, so a swapped pair is unambiguous there. */
    if (lat >= 68 && lat <= 98 && lng >= 6 && lng <= 38) { note("Coordinates", `${lat}, ${lng}`, `${lng}, ${lat}`, "Latitude and longitude were swapped"); [lat, lng] = [lng, lat]; }
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return hold("Coordinates are outside the globe");
    const rs = get(r, "sex"), sex = SEX[rs.toLowerCase()] ?? "unknown"; if (rs) note("Sex", rs, sex, "Matched to male, female or unknown");
    const rz = get(r, "size"), size = SIZE[rz.toLowerCase()] ?? "unknown"; if (rz) note("Size", rz, size, "Matched to small, medium or large");
    const rc = get(r, "colours"), colours = [...new Set(rc.toLowerCase().split(/[^a-z]+| and /).filter((w) => w && w !== "and").map((w) => COLOUR[w] ?? w))]; if (rc) note("Colours", rc, colours.join(", "), "Split into words; short forms expanded");
    const rn = get(r, "notch").toLowerCase(), notch = /^(y|yes|true|1|notched)$/.test(rn) ? true : /^(n|no|false|0|none)$/.test(rn) ? false : null;
    const { x, y } = metres(d, lng, lat);
    clean.push({ line, id: get(r, "id") || `row-${line}`, date, lat, lng, x, y, area: areaAt(d, x, y), h3: cellOf ? cellOf(lat, lng) : null, sex, size, colours, notch, team: get(r, "team") || null, changes, repeatOf: null, match: null });
  });
  /* The same dog entered twice: same day, within 25 metres, and no recorded trait that disagrees. The first entry is kept. */
  const byDay = new Map<string, Clean[]>();
  for (const c of clean) {
    const day = byDay.get(c.date) ?? [];
    const twin = day.find((o) => !o.repeatOf && Math.hypot(o.x - c.x, o.y - c.y) <= 25 && (o.sex === c.sex || o.sex === "unknown" || c.sex === "unknown") && (o.colours.join() === c.colours.join() || !o.colours.length || !c.colours.length));
    if (twin) c.repeatOf = twin.id; else day.push(c);
    byDay.set(c.date, day);
  }
  const kept = clean.filter((c) => !c.repeatOf), reid = getModel("reidentification-traits")!;
  for (const c of kept) {
    if (!c.area) continue;
    const near = d.animals.filter((a) => a.first <= c.date && Math.hypot(a.x - c.x, a.y - c.y) <= 250);
    if (!near.length) continue;
    const tr = (t: Omit<Traits, "x" | "y">, x: number, y: number): Traits => ({ ...t, x, y });
    const r = runModel(reid, { sighting: tr({ sex: c.sex, size: c.size, colours: c.colours, earNotch: c.notch, collar: null }, c.x, c.y), candidates: near.map((a) => ({ ...tr({ sex: a.sex, size: a.size, colours: a.colours, earNotch: a.notch, collar: a.collar }, a.x, a.y), id: a.id, name: a.id, daysSince: Math.max(0, daysBetween(a.last, c.date)) })) });
    const top = r.ok ? (r.output as ReidOut).rows[0] : null;
    if (top?.band === "likely") c.match = { id: top.id, score: top.score };
  }
  const filled = FIELDS.filter((f) => f.key !== "id").map((f) => ({ label: f.label, of: table.rows.length, have: table.rows.filter((r) => get(r, f.key)).length }));
  return { read: table.rows.length, clean, held, kept, repeats: clean.length - kept.length, inArea: kept.filter((c) => c.area).length, matched: kept.filter((c) => c.match).length, filled };
}

const quote = (v: unknown) => { let s = v === null || v === undefined ? "" : String(v); if (/^[=+\-@\t]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = `'${s}`; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const toCsv = (rows: Record<string, unknown>[]) => (rows.length ? [Object.keys(rows[0]).join(","), ...rows.map((r) => Object.values(r).map(quote).join(","))].join("\n") + "\n" : "");
export const cleanRows = (i: Ingested) => i.kept.map((c) => ({ source_line: c.line, record_id: c.id, date: c.date, latitude: c.lat, longitude: c.lng, area: c.area, h3_r8: c.h3, sex: c.sex, size: c.size, colours: c.colours.join(" "), ear_notch: c.notch, team: c.team, possible_register_match: c.match?.id ?? null, match_score: c.match?.score ?? null, values_changed: c.changes.length }));
export const cleanGeo = (i: Ingested) => ({ type: "FeatureCollection", features: cleanRows(i).map(({ latitude, longitude, ...properties }) => ({ type: "Feature", geometry: { type: "Point", coordinates: [longitude, latitude] }, properties })) });

/** An invented export of 240 field records with the faults such files usually carry. Its layout is not any real system's. */
export function exampleCsv(d: FieldData): string {
  const r = rng(41), day = d.rounds[1], lines = ["RecordID,Visited,GPS_Lat,GPS_Lon,Team,Gender,Build,Coat,Notch"], pool = d.vaccinations.filter((v) => v.round === day.id), known = new Map(d.animals.map((a) => [a.id, a]));
  const coats = ["Tan", "Tan/White", "blk", "Black & white", "White", "Brown", "fawn"];
  for (let i = 0; i < 240; i++) {
    const v = pool[Math.floor(r() * pool.length)], a = v.animal ? known.get(v.animal)! : null, [lng, lat] = toLngLat(v.x + 8 * (r() - 0.5), v.y + 8 * (r() - 0.5), d.origin), [Y, M, D] = v.date.split("-"), u = r();
    const date = u < 0.6 ? `${D}/${M}/${Y}` : u < 0.95 ? `${v.date}T0${7 + Math.floor(r() * 3)}:${10 + Math.floor(r() * 49)}` : "", swap = r() < 0.06, none = r() < 0.03;
    const sex = a ? a.sex : r() < 0.5 ? "male" : "female", line = [`F${1000 + i}`, date, none ? "0" : swap ? lng : lat, none ? "0" : swap ? lat : lng, `T${1 + Math.floor(r() * 6)}`, r() < 0.5 ? sex[0].toUpperCase().replace("U", "") : sex, a ? a.size : r() < 0.3 ? "M" : "medium", a ? a.colours.join("/") : coats[Math.floor(r() * coats.length)], a ? (a.notch ? "Y" : "N") : r() < 0.7 ? "N" : ""].join(",");
    lines.push(line); if (r() < 0.04) lines.push(line.replace(/^F(\d+)/, "F$1b"));
  }
  return lines.join("\n") + "\n";
}

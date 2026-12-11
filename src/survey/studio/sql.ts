/* ════════════════════════════════════════════════════════════════════
   SQL over a project's datasets, in the browser.

   Each dataset is a table named after it. The engine is AlaSQL, added to the
   page with a script tag when the SQL screen first opens. A statement is checked before it
   reaches the engine: one statement, SELECT or WITH, no writes and no
   file or URL sources. The engine runs in its own database object that
   holds copies of the rows, so a query cannot change a dataset.
   ════════════════════════════════════════════════════════════════════ */

import { objects } from "./data";
import type { Cell, Loaded } from "./model";

export const MAX_RESULT_ROWS = 5000;

/** A table name from a dataset name: lower case, letters, digits and underscores. */
export function tableName(name: string, taken: Set<string> = new Set()): string {
  let t = name.toLowerCase().replace(/\(sample\)/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40) || "dataset";
  if (/^[0-9]/.test(t)) t = `t_${t}`;
  if (RESERVED.has(t)) t = `${t}_data`;
  let out = t;
  for (let i = 2; taken.has(out); i++) out = `${t}_${i}`;
  taken.add(out);
  return out;
}
const RESERVED = new Set(["select", "from", "where", "group", "order", "by", "table", "index", "key", "value", "values", "join", "on", "as", "set", "in", "is", "not", "and", "or", "all", "any", "case", "when", "then", "else", "end", "count", "sum", "avg", "min", "max", "limit", "offset", "top", "union", "with", "path", "view", "column", "row", "rows", "data", "default", "show", "source", "content", "matrix", "text", "number", "date"]);

/** Table names for a project's datasets, in order, each distinct. */
export function tableNames(datasets: { id: string; name: string }[]): Map<string, string> {
  const taken = new Set<string>();
  return new Map(datasets.map((d) => [d.id, tableName(d.name, taken)]));
}

/** A column as it is written in a query: bare when it is a plain word, in backticks otherwise. */
export const sqlName = (key: string) => (/^[A-Za-z_][A-Za-z0-9_]*$/.test(key) ? key : `\`${key.replace(/`/g, "")}\``);

/* ── the check ───────────────────────────────────────────────────────── */

/** The statement with comments removed and every quoted string or name emptied, so keywords can be looked for safely. */
function skeleton(sql: string): string {
  let out = "";
  for (let i = 0; i < sql.length; i++) {
    const c = sql[i];
    if (c === "-" && sql[i + 1] === "-") { while (i < sql.length && sql[i] !== "\n") i++; out += " "; continue; }
    if (c === "/" && sql[i + 1] === "*") { const e = sql.indexOf("*/", i + 2); i = e < 0 ? sql.length : e + 1; out += " "; continue; }
    if (c === "'" || c === '"' || c === "`") { let j = i + 1; while (j < sql.length && sql[j] !== c) { if (sql[j] === "\\") j++; j++; } out += `${c}${c}`; i = j; continue; }
    if (c === "[") { const e = sql.indexOf("]", i); if (e > 0 && !/[\n,()]/.test(sql.slice(i, e))) { out += "[]"; i = e; continue; } }
    out += c;
  }
  return out;
}

const WRITES = /\b(insert|update|delete|drop|create|alter|truncate|merge|attach|detach|declare|exec|execute|require)\b/i;

/** Null when the statement may run, or the reason it may not. */
export function refuse(sql: string): string | null {
  const s = skeleton(sql).trim().replace(/;\s*$/, "");
  if (!s) return "Write a query first. Start with SELECT.";
  if (s.includes(";")) return "One statement at a time. Remove everything after the first semicolon.";
  if (!/^(select|with)\b/i.test(s)) return "Only SELECT queries run here. A query reads datasets and cannot change them.";
  const w = WRITES.exec(s);
  if (w) return `${w[1].toUpperCase()} is not available. Only SELECT queries run here.`;
  if (/\binto\b/i.test(s)) return "SELECT INTO is not available. Use Save as dataset to keep a result.";
  if (/\b(from|join)\s+[A-Za-z_#$]\w*\s*\(/i.test(s) || /\b(from|join)\s*(''|""|\?|@|\$)/i.test(s)) return "A query reads this project's datasets only. Files, URLs and functions cannot be used after FROM.";
  return null;
}

/* ── running ─────────────────────────────────────────────────────────── */

type Db = { exec: (sql: string) => unknown; tables: Record<string, { data: unknown[] }> };
type Engine = { Database: new () => Db };
declare global { interface Window { alasql?: Engine } }

/** AlaSQL's browser build, served from /vendor (docs/WORKSPACE.md) and added to the page the first time SQL is used. */
export const ENGINE_SRC = "/vendor/alasql.min.js";
let engine: Promise<Engine> | null = null;
export function loadEngine(): Promise<Engine> {
  return (engine ??= new Promise<Engine>((resolve, reject) => {
    if (window.alasql) { resolve(window.alasql); return; }
    const s = document.createElement("script");
    s.src = ENGINE_SRC; s.async = true;
    s.onload = () => (window.alasql ? resolve(window.alasql) : reject(new Error("The SQL engine did not start.")));
    s.onerror = () => reject(new Error("The SQL engine could not be loaded."));
    document.head.appendChild(s);
  }).catch((e) => { engine = null; throw e; }));
}

export type SqlResult =
  | { ok: true; columns: string[]; rows: Record<string, unknown>[]; total: number; ms: number }
  | { ok: false; message: string };

/** The engine's message, shortened to its first line and with the position kept when there is one. */
function plain(e: unknown, names: string[]): string {
  const raw = e instanceof Error ? e.message : String(e);
  const lines = raw.split("\n");
  const missing = /Table does not exist:\s*(\S+)/i.exec(raw);
  if (missing) return `There is no table called ${missing[1]}. The tables in this project are: ${names.join(", ") || "none yet"}.`;
  if (/^Parse error/i.test(lines[0])) {
    const got = /got '([^']*)'/.exec(raw)?.[1];
    return `The query could not be read${/line (\d+)/.exec(lines[0]) ? ` at line ${/line (\d+)/.exec(lines[0])![1]}` : ""}${got ? `, near ${got === "EOF" ? "the end" : `“${got}”`}` : ""}. ${lines[1] ? `It stopped at: ${lines[1].trim().slice(-60)}` : ""}`.trim();
  }
  return lines[0].slice(0, 240);
}

export async function runSql(sql: string, datasets: Loaded[]): Promise<SqlResult> {
  const no = refuse(sql);
  if (no) return { ok: false, message: no };
  let lib: Engine;
  try { lib = await loadEngine(); } catch { return { ok: false, message: "The SQL engine could not be loaded. Check the connection and run the query again." }; }
  const names = tableNames(datasets.map((d) => d.meta));
  const t0 = performance.now();
  try {
    const db = new lib.Database();
    for (const d of datasets) {
      const t = names.get(d.meta.id)!;
      db.exec(`CREATE TABLE \`${t}\``);
      db.tables[t].data = objects(d).map((o) => ({ ...o }));
    }
    const res = db.exec(sql.trim().replace(/;\s*$/, ""));
    if (!Array.isArray(res)) return { ok: false, message: "That query returned a single value. Give it a name with AS and select it as a column." };
    const all = res.filter((r): r is Record<string, unknown> => !!r && typeof r === "object" && !Array.isArray(r));
    if (res.length && !all.length) return { ok: false, message: "That query returned values without column names. Name each column with AS." };
    const columns: string[] = [];
    const seen = new Set<string>();
    for (const r of all.slice(0, 200)) for (const k of Object.keys(r)) if (!seen.has(k)) { seen.add(k); columns.push(k); }
    return { ok: true, columns, rows: all.slice(0, MAX_RESULT_ROWS), total: all.length, ms: performance.now() - t0 };
  } catch (e) {
    return { ok: false, message: plain(e, [...names.values()]) };
  }
}

/** A result's cell for display and storage. */
export const cellOf = (v: unknown): Cell => (v == null ? null : typeof v === "number" ? (Number.isFinite(v) ? v : null) : typeof v === "string" ? v : typeof v === "boolean" ? (v ? "Yes" : "No") : v instanceof Date ? v.toISOString().slice(0, 10) : JSON.stringify(v));

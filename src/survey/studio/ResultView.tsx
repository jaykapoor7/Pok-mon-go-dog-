"use client";

/* A model's output, drawn from its shape: single values as figures, lists of records as tables, nested groups under
   their own heading. Labels and units come from the model's spec where a key matches one of its fields. */

import { Pin } from "lucide-react";
import type { Field, ModelSpec } from "@/lib/models/types";
import { fmtNum } from "./data";

type Dict = Map<string, Field>;
const titled = (k: string) => { const s = k.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").trim().toLowerCase(); return s ? s[0].toUpperCase() + s.slice(1) : k; };

export function fieldDict(spec: ModelSpec | null): Dict {
  const d: Dict = new Map();
  const add = (fs: Field[] | undefined) => { for (const f of fs ?? []) { if (!d.has(f.key)) d.set(f.key, f); add(f.columns); } };
  if (spec) { add(spec.outputs); add(spec.inputs); }
  return d;
}

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const isScalar = (v: unknown) => v == null || typeof v !== "object";

export function sayValue(v: unknown, f?: Field): string {
  if (v == null) return "–";
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (typeof v === "number") {
    if (!Number.isFinite(v)) return "–";
    if (f?.type === "proportion") return `${(v * 100).toFixed(1).replace(/\.0$/, "")}%`;
    return `${fmtNum(v)}${f?.unit && f.unit !== "%" ? ` ${f.unit}` : ""}`;
  }
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return v.every(isScalar) ? v.map((x) => sayValue(x)).join(", ") : `${v.length} items`;
  return Object.entries(v as Record<string, unknown>).filter(([, x]) => isScalar(x)).slice(0, 4).map(([k, x]) => `${titled(k)} ${sayValue(x)}`).join(", ");
}

/** The value at a dotted path inside an output. */
export function atPath(output: unknown, path: string): unknown {
  let cur: unknown = output;
  for (const k of path.split(".")) { if (!isRecord(cur) && !Array.isArray(cur)) return undefined; cur = (cur as Record<string, unknown>)[k]; }
  return cur;
}

const MAX_ROWS = 40;

function Records({ rows, dict }: { rows: Record<string, unknown>[]; dict: Dict }) {
  const keys: string[] = [];
  for (const r of rows.slice(0, 50)) for (const k of Object.keys(r)) if (!keys.includes(k)) keys.push(k);
  const shown = rows.slice(0, MAX_ROWS);
  return (
    <div className="st-res-table" tabIndex={0} role="region" aria-label="Result rows">
      <table>
        <thead><tr>{keys.map((k) => <th key={k} scope="col">{dict.get(k)?.label ?? titled(k)}</th>)}</tr></thead>
        <tbody>{shown.map((r, i) => <tr key={i}>{keys.map((k) => <td key={k} className={typeof r[k] === "number" ? "is-num" : ""}>{sayValue(r[k], dict.get(k))}</td>)}</tr>)}</tbody>
      </table>
      {rows.length > shown.length ? <p className="st-res-more">The first {shown.length} of {rows.length} rows are shown.</p> : null}
    </div>
  );
}

function Group({ value, dict, path, depth, onPin }: { value: Record<string, unknown>; dict: Dict; path: string; depth: number; onPin?: (path: string, label: string) => void }) {
  const entries = Object.entries(value);
  const scalars = entries.filter(([, v]) => isScalar(v));
  const rest = entries.filter(([, v]) => !isScalar(v));
  return (
    <>
      {scalars.length ? (
        <dl className={`st-figs${depth ? " is-sub" : ""}`}>
          {scalars.map(([k, v]) => {
            const f = dict.get(k), label = f?.label ?? titled(k), p = path ? `${path}.${k}` : k;
            return (
              <div key={k}>
                <dt>{label}</dt>
                <dd>{sayValue(v, f)}</dd>
                {onPin && typeof v === "number" ? <button type="button" className="st-btn is-quiet is-icon is-sm" aria-label={`Pin ${label} to a dashboard as a figure`} title="Pin as a figure" onClick={() => onPin(p, label)}><Pin size={14} aria-hidden /></button> : null}
              </div>
            );
          })}
        </dl>
      ) : null}
      {rest.map(([k, v]) => {
        const label = dict.get(k)?.label ?? titled(k), p = path ? `${path}.${k}` : k;
        return (
          <section key={k} className="st-res-part">
            <h4>{label}</h4>
            {Array.isArray(v)
              ? !v.length ? <p className="st-res-more">None.</p>
                : v.every(isRecord) ? <Records rows={v as Record<string, unknown>[]} dict={dict} />
                : <ul className="st-res-list">{v.slice(0, MAX_ROWS).map((x, i) => <li key={i}>{sayValue(x)}</li>)}</ul>
              : isRecord(v) && depth < 3 ? <Group value={v} dict={dict} path={p} depth={depth + 1} onPin={onPin} /> : <p className="st-res-more">{sayValue(v)}</p>}
          </section>
        );
      })}
    </>
  );
}

export function ResultView({ output, spec, onPin }: { output: unknown; spec: ModelSpec | null; onPin?: (path: string, label: string) => void }) {
  const dict = fieldDict(spec);
  if (Array.isArray(output)) return <div className="st-res">{output.every(isRecord) ? <Records rows={output as Record<string, unknown>[]} dict={dict} /> : <ul className="st-res-list">{output.map((x, i) => <li key={i}>{sayValue(x)}</li>)}</ul>}</div>;
  if (!isRecord(output)) return <div className="st-res"><dl className="st-figs"><div><dt>Result</dt><dd>{sayValue(output)}</dd></div></dl></div>;
  return <div className="st-res"><Group value={output} dict={dict} path="" depth={0} onPin={onPin} /></div>;
}

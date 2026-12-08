"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { ONTOLOGY, linkUsable, objectType, sourceFor, titleOf, valueOf, type ObjectType, type ObjectTypeId, type Prop, type Source, type WorkspaceKind } from "@/lib/ontology/registry";
import { readRecord, readRecords, type Row } from "../../data/records";
import { Chip } from "../../ui";
import { Failed, Skeleton, day, dayTime, n, words } from "../../kit";

export type OrgRef = { org_id: string; workspace: WorkspaceKind; source?: string; name: string };
export const NONE = <span className="nx-t3">Not recorded</span>;

/** A stored value as a person reads it. What no source holds says so. */
export function show(row: Row, p: Prop): ReactNode {
  const v = valueOf(row, p.key);
  if (v === null || v === undefined || v === "") return NONE;
  switch (p.kind) {
    case "date": return <span className="num">{day(String(v))}</span>;
    case "datetime": return <span className="num">{dayTime(String(v))}</span>;
    case "number": return <span className="num">{n(Number(v))}</span>;
    case "money": return <span className="num">₹{Number(v).toLocaleString("en-IN")}</span>;
    case "bool": return v ? "Yes" : "No";
    case "status": return <Chip bare>{words(String(v))}</Chip>;
    case "code": return <span className="sg-code">{String(v)}</span>;
    case "list": return Array.isArray(v) ? v.map((x) => words(String(x))).join(", ") : String(v);
    default: return String(v);
  }
}
export const idOf = (row: Row, src: Source) => String(row[src.id] ?? "");
export const nameOf = (row: Row, src: Source, type: ObjectType) => { const t = titleOf(row, src.title, `${type.name} ${idOf(row, src).slice(0, 8)}`); return src.title[0] === "kind" || src.title[0].endsWith(".status") ? words(t) : t; };
export const recordHref = (type: ObjectTypeId, id: string) => `/sangam/${type}/${id}`;

type Linked = { label: string; to: ObjectType; src: Source; rows: Row[]; total: number | null; many: boolean; error?: string };

/** Everything linked to one record, grouped by relationship. Each group is one bounded read under the person's session. */
export function useLinks(type: ObjectType, src: Source, row: Row | null, org: OrgRef) {
  const [links, setLinks] = useState<Linked[] | null>(null);
  const key = row ? `${type.id}:${idOf(row, src)}:${org.org_id}` : "";
  useEffect(() => {
    if (!row) { setLinks(null); return; }
    let alive = true; setLinks(null);
    const jobs = type.links.flatMap((l) => {
      const far = linkUsable(l, src, org), to = objectType(l.to); const local = valueOf(row, l.local);
      if (!far || !to) return [];
      if (local === null || local === "") return [Promise.resolve<Linked>({ label: l.label, to, src: far, rows: [], total: 0, many: l.many })];
      return [readRecords(far, org, { eq: [l.foreign, String(local)], limit: 6 }).then<Linked>((r) => ({ label: l.label, to, src: far, rows: r.data?.rows ?? [], total: r.data?.total ?? null, many: l.many, error: r.error }))];
    });
    void Promise.all(jobs).then((r) => { if (alive) setLinks(r); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return links;
}

/** One record: what it is, its properties, where its values come from, and what it is linked to. */
export function RecordBody({ type, src, row, org, onOpen, page }: { type: ObjectType; src: Source; row: Row; org: OrgRef; onOpen?: (t: ObjectTypeId, id: string) => void; page?: boolean }) {
  const links = useLinks(type, src, row, org);
  const open = src.open ? `${src.open.path}${valueOf(row, src.open.key)}` : null;
  const count = links?.reduce((a, l) => a + (l.total ?? l.rows.length), 0);
  return (
    <div className={`sg-rec ${page ? "is-page" : ""}`}>
      <dl className="sg-props">{src.props.map((p) => <div key={p.key}><dt>{p.label}</dt><dd>{show(row, p)}</dd></div>)}</dl>
      {open && src.open ? <Link href={open} className="sg-open">Open in {src.open.platform}<ArrowUpRight size={13} aria-hidden /></Link> : null}

      <section className="sg-links" aria-label="Linked records">
        <h3>Linked records{count !== undefined ? <span className="nx-count">{count}</span> : null}</h3>
        {!links ? <Skeleton rows={3} label="Reading links" /> : !links.length ? <p className="nx-t3">This type has no links your organisation holds.</p> : links.map((l) => (
          <div key={l.label} className="sg-link">
            <div className="sg-link-h"><span>{l.label}</span><em>{l.to.name}</em><span className="nx-count">{l.error ? "?" : l.total ?? l.rows.length}</span></div>
            {l.error ? <p className="nx-t3">Could not be read: {l.error}</p> : !l.rows.length ? <p className="nx-t3">None recorded.</p> : (
              <ul>
                {l.rows.map((r) => { const id = idOf(r, l.src); const body = <><b>{nameOf(r, l.src, l.to)}</b><small>{l.src.sub?.map((k) => valueOf(r, k)).filter(Boolean).map((v) => words(String(v))).slice(0, 2).join(", ")}</small><ChevronRight size={13} aria-hidden /></>;
                  return <li key={id}>{onOpen ? <button type="button" onClick={() => onOpen(l.to.id, id)}>{body}</button> : <Link href={recordHref(l.to.id, id)}>{body}</Link>}</li>; })}
                {(l.total ?? 0) > l.rows.length ? <li className="sg-more"><Link href={`/sangam?type=${l.to.id}`}>{(l.total ?? 0) - l.rows.length} more in {l.to.plural}</Link></li> : null}
              </ul>
            )}
          </div>
        ))}
      </section>

      <section className="sg-prov" aria-label="Provenance and access">
        <h3>Provenance</h3><p>{type.provenance}</p>
        <h3>Access</h3><p>{type.access}</p>
        <p className="sg-held">Held in <span className="sg-code">{src.table}</span>, read with your own session. Record <span className="sg-code">{idOf(row, src)}</span></p>
      </section>
    </div>
  );
}

/** Reads one record by type and id for the open organisation. */
export function useRecord(typeId: string, id: string | null, org: OrgRef | null) {
  const type = objectType(typeId), src = type ? sourceFor(type, org) : null;
  const [state, setState] = useState<{ row?: Row | null; error?: string; key: string }>({ key: "" });
  const key = src && id && org ? `${typeId}:${id}:${org.org_id}` : "";
  useEffect(() => {
    if (!src || !id || !org) return;
    let alive = true;
    void readRecord(src, org, id).then((r) => { if (alive) setState({ row: r.data, error: r.error, key }); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return { type, src, row: state.key === key ? state.row : undefined, error: state.key === key ? state.error : undefined };
}

export function RecordError({ error }: { error: string }) { return <Failed error={error} />; }
export const TYPES = ONTOLOGY;

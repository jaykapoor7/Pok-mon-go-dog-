"use client";

/* Sangam's Record Explorer.

   Left: the ontology's object types, each with the number of records the open organisation may read. Middle: the
   records of one type, searchable, a page at a time. Right: the selected record with its properties, provenance and
   everything linked to it; following a link moves the selection to that record, so a person can walk from an animal
   to its case, to the claim made for it, to the package an office reviewed.

   Every row is read from the database under the person's own session. There is no sample table here: signed out,
   the explorer says so and shows nothing. */

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Maximize2, Search, X } from "lucide-react";
import { objectType, sourceFor, type ObjectTypeId } from "@/lib/ontology/registry";
import { countRecords, readRecords, type Page } from "../../data/records";
import { Shell } from "../../Shell";
import { Empty, Failed, Skeleton, n } from "../../kit";
import { useLive } from "../../live";
import { RecordBody, TYPES, idOf, nameOf, recordHref, show, useRecord, type OrgRef } from "./parts";
import "./sangam.css";

const PAGE = 50;

export function Explorer() {
  const live = useLive();
  const org: OrgRef | null = live.org ? { org_id: live.org.org_id, workspace: live.org.workspace, source: live.org.source, name: live.org.name } : null;
  const params = useSearchParams();
  const t = params.get("type"), id = params.get("id");
  /* The selected record is what "this" means to Kaju; the server reads it again with the person's own access. */
  const subject = id && (t === "animal" || t === "event") ? { kind: t === "animal" ? "animal" as const : "case" as const, dogId: t === "animal" ? id : null, caseId: t === "event" ? id : null, label: null } : null;
  return (
    <Shell crumb={["Sangam", "Record Explorer"]} flush subject={subject}>
      {!live.ready ? <div className="nx-page"><Skeleton rows={8} label="Opening your workspace" /></div>
        : !org ? <SignedOut signedIn={live.signedIn} />
        : <Body key={org.org_id} org={org} />}
    </Shell>
  );
}

function SignedOut({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="nx-page sg-out">
      <p className="nx-eyebrow">Sangam</p>
      <h1 className="nx-h1">Record Explorer</h1>
      <p className="nx-sub">The explorer reads the records your organisation holds, with your own permissions. It has no sample table, so nothing is shown until you open a workspace.</p>
      <div className="sg-out-acts">
        {signedIn ? <Link href="/start" className="nx-btn">Join or start an organisation</Link> : <Link href="/sign-in?next=/sangam" className="nx-btn">Sign in</Link>}
        <Link href="/sangam/ontology" className="nx-btn is-quiet">See the object types</Link>
      </div>
      <ul className="sg-out-types">{TYPES.map((t) => <li key={t.id}><b>{t.plural}</b><span>{t.means}</span></li>)}</ul>
    </div>
  );
}

function Body({ org }: { org: OrgRef }) {
  const router = useRouter(), path = usePathname(), params = useSearchParams();
  const held = useMemo(() => TYPES.map((t) => ({ type: t, src: sourceFor(t, org) })), [org]);
  const first = held.find((h) => h.src)?.type.id ?? "location";
  const typeId = (objectType(params.get("type") ?? "")?.id ?? first) as ObjectTypeId;
  const sel = params.get("id");
  const type = objectType(typeId)!, src = sourceFor(type, org);

  const go = useCallback((t: ObjectTypeId, id?: string | null) => { const q = new URLSearchParams(); q.set("type", t); if (id) q.set("id", id); router.replace(`${path}?${q}`, { scroll: false }); }, [router, path]);

  const [counts, setCounts] = useState<Record<string, number | null>>({});
  useEffect(() => { let alive = true; held.forEach((h) => { if (h.src) void countRecords(h.src, org).then((c) => { if (alive) setCounts((m) => ({ ...m, [h.type.id]: c })); }); }); return () => { alive = false; }; }, [held, org]);

  const [search, setSearch] = useState(""), [asked, setAsked] = useState(""), [offset, setOffset] = useState(0);
  useEffect(() => { setSearch(""); setAsked(""); setOffset(0); }, [typeId]);
  useEffect(() => { const t = window.setTimeout(() => { setAsked(search); setOffset(0); }, 260); return () => window.clearTimeout(t); }, [search]);
  const [page, setPage] = useState<{ data?: Page; error?: string; key: string }>({ key: "" });
  const key = `${typeId}|${asked}|${offset}`;
  const [again, setAgain] = useState(0);
  useEffect(() => { if (!src) return; let alive = true; void readRecords(src, org, { search: asked, limit: PAGE, offset }).then((r) => { if (alive) setPage({ ...r, key }); }); return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, again]);
  const fresh = page.key === key, data = fresh ? page.data : undefined, err = fresh ? page.error : undefined;

  const rec = useRecord(typeId, sel, org);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => { if (sel) panel.current?.focus(); }, [sel, typeId]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape" && sel && !(e.target instanceof HTMLInputElement)) go(typeId); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [sel, typeId, go]);

  const cols = src ? `minmax(0, 1.6fr) ${src.cols.map(() => "minmax(0, 1fr)").join(" ")}` : "";
  return (
    <div className={`sg ${sel ? "has-sel" : ""}`}>
      <nav className="sg-types" aria-label="Object types">
        <p className="sg-types-h">Object types</p>
        <ul>
          {held.map(({ type: t, src: s }) => (
            <li key={t.id}>
              <button type="button" className={t.id === typeId ? "is-on" : undefined} aria-current={t.id === typeId ? "true" : undefined} onClick={() => go(t.id)} disabled={!s} title={s ? t.means : `${org.name} holds no ${t.plural.toLowerCase()}`}>
                <span>{t.plural}</span><em className="num">{!s ? "Not held" : counts[t.id] === undefined ? "" : counts[t.id] === null ? "?" : n(counts[t.id])}</em>
              </button>
            </li>
          ))}
        </ul>
        <Link href="/sangam/ontology" className="sg-types-f">How these types are defined<ArrowUpRight size={12} aria-hidden /></Link>
      </nav>

      <section className="sg-list" aria-labelledby="sg-h">
        <header className="sg-list-h">
          <div><h1 id="sg-h" className="nx-h1">{type.plural}</h1><p className="nx-sub">{type.means}</p></div>
          {src?.search?.length ? <label className="sg-search"><Search size={14} aria-hidden /><span className="sg-sr">Search {type.plural.toLowerCase()}</span><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${type.plural.toLowerCase()}`} /></label> : null}
        </header>
        {!src ? <Empty title={`${org.name} holds no ${type.plural.toLowerCase()}`} hint="This object type belongs to another kind of organisation. Nothing is shown in its place." />
          : err ? <Failed error={err} retry={() => setAgain((x) => x + 1)} />
          : !data ? <Skeleton rows={10} label={`Reading ${type.plural.toLowerCase()}`} />
          : !data.rows.length ? <Empty title={asked ? `Nothing matches “${asked}”` : `No ${type.plural.toLowerCase()} recorded yet`} hint={asked ? "Search looks at names, codes and areas." : "Records appear here as your organisation creates or imports them."} />
          : (
            <>
              <div className="nx-table sg-table" role="group" aria-label={type.plural}>
                <div className="nx-tr nx-th" aria-hidden="true" style={{ gridTemplateColumns: cols }}><span>{type.name}</span>{src.cols.map((c) => <span key={c.key} className={c.hide ? "nx-hide-s" : undefined}>{c.label}</span>)}</div>
                {data.rows.map((r) => { const id = idOf(r, src); return (
                  <button key={id} type="button" className={`nx-tr ${sel === id ? "is-sel" : ""}`} aria-pressed={sel === id} style={{ gridTemplateColumns: cols }} onClick={() => go(typeId, sel === id ? null : id)}>
                    <span className="nx-cell-main"><span><b>{nameOf(r, src, type)}</b></span></span>
                    {src.cols.map((c) => <span key={c.key} className={`nx-t2 ${c.hide ? "nx-hide-s" : ""}`}>{show(r, c)}</span>)}
                  </button>
                ); })}
              </div>
              <footer className="sg-foot">
                <span className="num">{n(offset + 1)} to {n(offset + data.rows.length)}{data.total !== null ? ` of ${n(data.total)}` : ""}</span>
                <span><button type="button" className="nx-btn is-quiet is-sm" disabled={!offset} onClick={() => setOffset(Math.max(0, offset - PAGE))}>Previous</button>
                <button type="button" className="nx-btn is-quiet is-sm" disabled={data.total !== null ? offset + PAGE >= data.total : data.rows.length < PAGE} onClick={() => setOffset(offset + PAGE)}>Next</button></span>
              </footer>
            </>
          )}
      </section>

      {sel && src ? (
        <aside key={`${typeId}:${sel}`} ref={panel} tabIndex={-1} className="sg-panel" aria-label={`${type.name} record`}>
          <header className="sg-panel-h">
            <span className="sg-kind">{type.name}</span>
            <Link href={recordHref(typeId, sel)} className="nx-ib" aria-label="Open as a full page" title="Open as a full page"><Maximize2 size={14} /></Link>
            <button type="button" className="nx-ib" aria-label="Close record" onClick={() => go(typeId)}><X size={16} /></button>
          </header>
          <div className="sg-panel-b">
            {rec.error ? <Failed error={rec.error} /> : rec.row === undefined ? <Skeleton rows={6} label="Reading the record" /> : rec.row === null ? <Empty title="This record is not readable" hint="It may belong to another organisation, or it has been removed." />
              : <><h2 className="sg-title">{nameOf(rec.row, src, type)}</h2><RecordBody type={type} src={src} row={rec.row} org={org} onOpen={(t, id) => go(t, id)} /></>}
          </div>
        </aside>
      ) : null}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ONTOLOGY, sourceFor } from "@/lib/ontology/registry";
import { countRecords } from "../../data/records";
import { Shell } from "../../Shell";
import { n } from "../../kit";
import { useLive } from "../../live";
import "./sangam.css";

/* Where each object type comes from for the open organisation: the table it is held in, the rule that limits it,
   and how many records that rule lets this person read. Signed out, the same table without counts. */
const RULE = { column: "Your organisation's own rows", joined: "Rows whose parent record is your organisation's", policy: "Rows the database policy grants to your memberships", rpc: "Members of your organisation, by a checked function" } as const;

export function SourcesPage() {
  const live = useLive();
  const org = useMemo(() => (live.org ? { org_id: live.org.org_id, workspace: live.org.workspace, source: live.org.source } : null), [live.org]);
  const [counts, setCounts] = useState<Record<string, number | null>>({});
  useEffect(() => { if (!org) return; let alive = true; setCounts({}); ONTOLOGY.forEach((t) => { const s = sourceFor(t, org); if (s) void countRecords(s, org).then((c) => { if (alive) setCounts((m) => ({ ...m, [t.id]: c })); }); }); return () => { alive = false; }; }, [org]);
  const imports = live.org?.workspace === "ngo" ? "/ngo/import" : live.org?.workspace === "research" ? "/research/datasets" : live.org?.workspace === "government" ? "/gov/data-requests" : null;
  const COLS = "minmax(0, 1fr) minmax(0, 1.1fr) minmax(0, 1.6fr) 96px";
  return (
    <Shell crumb={["Sangam", "Sources and lineage"]}>
      <div className="nx-page">
        <div className="nx-head"><div><p className="nx-eyebrow">Sangam</p><h1 className="nx-h1">Sources and lineage</h1><p className="nx-sub">Where each kind of record is held for {live.org?.name ?? "an organisation"}, the rule that limits what you can read, and how each value got there.</p></div>{imports ? <Link href={imports} className="nx-btn is-quiet">{live.org?.workspace === "ngo" ? "Import a register" : "Datasets and requests"}</Link> : null}</div>
        <section className="nx-sec" style={{ marginTop: 24 }}>
          <div className="nx-table" role="group" aria-label="Object types and their sources">
            <div className="nx-tr nx-th" aria-hidden="true" style={{ gridTemplateColumns: COLS }}><span>Object type</span><span className="nx-hide-s">Held in</span><span className="nx-hide-s">What limits it</span><span>Readable</span></div>
            {ONTOLOGY.map((t) => { const s = org ? sourceFor(t, org) : t.sources[0]; return (
              <Link key={t.id} href={`/sangam?type=${t.id}`} className="nx-tr" style={{ gridTemplateColumns: COLS }}>
                <span className="nx-cell-main"><span><b>{t.plural}</b><small>{t.provenance}</small></span></span>
                <span className="nx-hide-s">{s ? <span className="sg-code">{s.table}</span> : <span className="nx-t3">Not held</span>}</span>
                <span className="nx-t2 nx-hide-s">{s ? RULE[s.scope.kind] : "Belongs to another kind of organisation"}</span>
                <span className="num">{!org ? <span className="nx-t3">Sign in</span> : !s ? "—" : counts[t.id] === undefined ? "…" : counts[t.id] === null ? "?" : n(counts[t.id])}</span>
              </Link>
            ); })}
          </div>
        </section>
        <p className="sg-note">Records belong to the organisation that recorded them. Junewell hosts them and reads them only as that organisation&apos;s permissions allow; hosting a record gives Junewell no ownership of it and no right to license it.</p>
      </div>
    </Shell>
  );
}

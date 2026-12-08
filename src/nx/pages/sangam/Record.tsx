"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Shell } from "../../Shell";
import { Empty, Failed, Skeleton } from "../../kit";
import { useLive } from "../../live";
import { RecordBody, nameOf, useRecord, type OrgRef } from "./parts";
import "./sangam.css";

/* One record as a page of its own, so it can stay open in a work tab and be linked to. */
export function SangamRecord({ typeId, id }: { typeId: string; id: string }) {
  const live = useLive();
  const org: OrgRef | null = live.org ? { org_id: live.org.org_id, workspace: live.org.workspace, source: live.org.source, name: live.org.name } : null;
  const rec = useRecord(typeId, id, org);
  const title = rec.row && rec.src && rec.type ? nameOf(rec.row, rec.src, rec.type) : rec.type?.name ?? "Record";
  return (
    <Shell crumb={["Sangam", title]} subject={rec.row && (typeId === "animal" || typeId === "event") ? { kind: typeId === "animal" ? "animal" : "case", dogId: typeId === "animal" ? id : null, caseId: typeId === "event" ? id : null, label: title } : null}>
      <div className="nx-page sg-page">
        <Link href={`/sangam?type=${rec.type?.id ?? ""}`} className="sg-back"><ArrowLeft size={14} aria-hidden />{rec.type?.plural ?? "Records"}</Link>
        {!rec.type ? <Empty title="No such object type" hint="Open the Record Explorer to see the types that exist." />
          : !live.ready ? <Skeleton rows={8} label="Opening your workspace" />
          : !org ? <Empty title="Sign in to read this record" hint="Records are read with your own permissions. There is no sample record here." action={<Link href="/sign-in?next=/sangam" className="nx-btn">Sign in</Link>} />
          : !rec.src ? <Empty title={`${org.name} holds no ${rec.type.plural.toLowerCase()}`} />
          : rec.error ? <Failed error={rec.error} />
          : rec.row === undefined ? <Skeleton rows={8} label="Reading the record" />
          : rec.row === null ? <Empty title="This record is not readable" hint="It may belong to another organisation, or it has been removed." />
          : <><p className="nx-eyebrow">{rec.type.name}</p><h1 className="nx-h1">{title}</h1><p className="nx-sub">{rec.type.means}</p><RecordBody type={rec.type} src={rec.src} row={rec.row} org={org} page /></>}
      </div>
    </Shell>
  );
}

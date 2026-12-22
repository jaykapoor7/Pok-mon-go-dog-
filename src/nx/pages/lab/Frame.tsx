"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { Failed, Skeleton } from "../../kit";
import { LAB_HOME, RESEARCH_LAB } from "../../nav";
import { Shell } from "../../Shell";
import { useResearchAccess } from "./access";
import { LabProvider, RECORDS, nice, useLab, useLabState } from "./data";
import { DOT } from "./LabMap";
import "./lab.css";

/* What surrounds every section: the reason nothing is shown when nothing may be, the filters, and on a tablet, where the
   sidebar is folded away, the list of sections. */

/** The sections whose figures follow the area and date filters. */
const FILTERED = new Set(["", "population", "vaccination", "surveillance"]);

export function LabFrame({ children }: { children: ReactNode }) {
  return <Suspense fallback={<div className="nx-page"><Skeleton /></div>}><LabProvider><Inside>{children}</Inside></LabProvider></Suspense>;
}
function Inside({ children }: { children: ReactNode }) {
  const { state, retry } = useLabState(), path = usePathname(), access = useResearchAccess();
  const slug = path.slice(LAB_HOME.length + 1), until = access?.find((a) => a.open)?.until;
  const ready = state.status === "ready";
  /* A link to one part of a page is followed before the data has arrived, so it is followed again once it has. */
  useEffect(() => { if (ready && window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView(); }, [ready]);
  if (ready) return (
    <div className="nx-page lb">
      <nav className="lb-secs" aria-label="Sections">{RESEARCH_LAB.map((i) => <Link key={i.href} href={i.href} aria-current={path === i.href ? "page" : undefined}>{i.label}</Link>)}</nav>
      {FILTERED.has(slug) ? <Filters records={slug === ""} /> : null}
      {children}
      <p className="lb-foot">Read-only demonstration on simulated and published data.{until ? ` Your access ends on ${nice(until.slice(0, 10))}.` : ""}</p>
    </div>
  );
  return (
    <Shell ws="research" crumb={["Research workspace"]}>
      <div className="nx-page lb">
        {state.status === "loading" ? <Skeleton rows={8} label="Reading the dataset" />
          : state.status === "failed" ? <Failed error="The dataset could not be read. Check your connection and try again." retry={retry} />
          : state.status === "signed-out" ? <Gate title="Sign in to open the research workspace" text="It is open by invitation. Use the email address and access code you were given."><Link href="/sign-in?code=1" className="nx-btn">Sign in with a code</Link></Gate>
          : state.member || access?.length ? <Gate title="Your access to this workspace has ended" text="Your code has expired or was withdrawn, so the data is closed to you. Nothing you decided here was stored. To continue, ask the person at Junewell who invited you for a new code."><Link href="/sign-in?code=1&switch=1" className="nx-btn">I have a new code</Link></Gate>
          : access === undefined ? <Skeleton rows={8} label="Checking your access" />
          : <Gate title="This workspace is open by invitation" text="Your account is not a member of a research workspace. If you were given an access code, sign in with it."><Link href="/sign-in?code=1&switch=1" className="nx-btn">Sign in with a code</Link></Gate>}
      </div>
    </Shell>
  );
}
function Gate({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return <div className="lb-gate"><h1 className="nx-h1">{title}</h1><p>{text}</p>{children}</div>;
}

function Filters({ records }: { records: boolean }) {
  const l = useLab();
  return (
    <div className="lb-filters" role="group" aria-label="Filters">
      <label><span>Area</span><select value={l.area ?? ""} onChange={(e) => l.setArea(e.target.value || null)}><option value="">All {l.d.areas.length} areas</option>{l.d.areas.map((a) => <option key={a.code} value={a.code}>{a.code}</option>)}</select></label>
      <label><span>From</span><input type="date" value={l.from} min={l.d.from} max={l.d.asOf} onChange={(e) => { if (e.target.value) l.setDates(e.target.value, l.to); }} /></label>
      <label><span>To</span><input type="date" value={l.to} min={l.d.from} max={l.d.asOf} onChange={(e) => { if (e.target.value) l.setDates(l.from, e.target.value); }} /></label>
      {records ? <div className="lb-kinds" role="group" aria-label="Records on the map">{RECORDS.map((r) => <button key={r.id} type="button" aria-pressed={l.kinds.has(r.id)} onClick={() => l.toggle(r.id)}><i style={{ background: DOT[r.id] }} aria-hidden />{r.label}</button>)}</div> : null}
      {l.filtered ? <button type="button" className="lb-clear" onClick={l.reset}><X size={14} aria-hidden />Clear filters</button> : null}
    </div>
  );
}

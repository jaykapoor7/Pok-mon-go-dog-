"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { areaRows, everything, type AreaRow, type Filter } from "@/research/analysis";
import { unpackField, type Dataset, type FieldData, type PublishedData } from "@/research/types";
import { useLive } from "../../live";

/* The research workspace reads its datasets once, here, and holds the filters, so moving between sections neither reads
   again nor forgets what was chosen. Row-level security decides whether there is anything to read. */

export type RecordKind = "animals" | "vaccinations" | "sterilisations" | "bites" | "cases";
export const RECORDS: { id: RecordKind; label: string }[] = [
  { id: "animals", label: "Registered animals" }, { id: "vaccinations", label: "Vaccinations" }, { id: "sterilisations", label: "Sterilisations" }, { id: "bites", label: "Bites" }, { id: "cases", label: "Suspect animals" },
];
export type Decision = "same" | "different" | "unsure";
type Loaded = { d: FieldData; published: PublishedData; sets: Dataset[] };
type State = { status: "loading" } | { status: "signed-out" } | { status: "ended"; member: boolean } | { status: "failed" } | ({ status: "ready" } & Loaded);

export type Lab = Loaded & {
  area: string | null; from: string; to: string; kinds: Set<RecordKind>; filtered: boolean;
  setArea: (a: string | null) => void; setDates: (from: string, to: string) => void; toggle: (k: RecordKind) => void; show: (k: RecordKind[]) => void; reset: () => void;
  /** What the person decided about possible duplicates. Kept in this tab only; nothing is written anywhere. */
  decisions: Record<string, Decision>; decide: (pair: string, d: Decision | null) => void;
  /** The filter as the analysis functions take it. */
  filter: Filter;
  /** Every area in the chosen dates (for the map and comparisons), and only the chosen ones. */
  all: AreaRow[]; rows: AreaRow[];
};
const Ctx = createContext<{ state: State; retry: () => void; lab: Lab | null }>({ state: { status: "loading" }, retry: () => {}, lab: null });
export const useLabState = () => useContext(Ctx);
/** The loaded workspace. Only sections drawn inside the ready state may call it. */
export function useLab(): Lab {
  const { lab } = useContext(Ctx);
  if (!lab) throw new Error("useLab outside a loaded research workspace");
  return lab;
}

type Row = Dataset & { payload: Record<string, unknown> };
export function LabProvider({ children }: { children: ReactNode }) {
  const live = useLive(), query = useSearchParams();
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const member = live.orgs.some((o) => o.workspace === "research");
  useEffect(() => {
    if (!live.ready) return;
    const db = getSupabase();
    if (!live.signedIn || !db) { setState({ status: "signed-out" }); return; }
    let on = true;
    setState({ status: "loading" });
    void db.from("research_datasets").select("slug,title,kind,version,provenance,payload").then(({ data, error }) => {
      if (!on) return;
      if (error) { setState({ status: "failed" }); return; }
      const rows = (data ?? []) as Row[], field = rows.find((r) => r.slug === "field-demo"), pub = rows.find((r) => r.slug === "published-evidence");
      if (!field || !pub) { setState({ status: "ended", member }); return; }
      setState({ status: "ready", d: unpackField(field.payload), published: pub.payload as unknown as PublishedData, sets: rows.map(({ payload: _p, ...s }) => { void _p; return s; }) });
    });
    return () => { on = false; };
  }, [live.ready, live.signedIn, live.userId, member, attempt]);
  /* Coming back to the tab asks again whether the access still stands, so a page left open does not outlive it. */
  const ready = state.status === "ready";
  useEffect(() => {
    if (!ready) return;
    const check = () => {
      if (document.visibilityState !== "visible") return;
      void getSupabase()?.from("research_datasets").select("slug").limit(1).then(({ data, error }) => { if (!error && !data?.length) setState({ status: "ended", member: true }); });
    };
    document.addEventListener("visibilitychange", check); window.addEventListener("focus", check);
    return () => { document.removeEventListener("visibilitychange", check); window.removeEventListener("focus", check); };
  }, [ready]);

  const d = state.status === "ready" ? state.d : null;
  const [area, setArea] = useState<string | null>(null);
  const [dates, setDatesState] = useState<{ from: string; to: string } | null>(null);
  const [kinds, setKinds] = useState<Set<RecordKind>>(new Set(["cases"]));
  /* A link from Kaju may name an area. */
  const asked = query.get("area");
  useEffect(() => { if (asked && d?.areas.some((a) => a.code === asked)) setArea(asked); }, [asked, d]);
  const setDates = useCallback((from: string, to: string) => {
    if (!d) return;
    const a = from && from >= d.from ? from : d.from, b = to && to <= d.asOf ? to : d.asOf;
    setDatesState(a <= b ? { from: a, to: b } : { from: b, to: a });
  }, [d]);
  const toggle = useCallback((k: RecordKind) => setKinds((s) => { const n = new Set(s); if (!n.delete(k)) n.add(k); return n; }), []);
  const show = useCallback((k: RecordKind[]) => setKinds(new Set(k)), []);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const decide = useCallback((pair: string, v: Decision | null) => setDecisions((all) => { const next = { ...all }; if (v) next[pair] = v; else delete next[pair]; return next; }), []);
  const reset = useCallback(() => { setArea(null); setDatesState(null); }, []);

  /* Kept apart from the chosen area, so choosing one does not work every area out again. */
  const span = useMemo(() => {
    if (!d) return null;
    const base = everything(d), from = dates?.from ?? base.from, to = dates?.to ?? base.to;
    return { from, to, all: areaRows(d, { areas: null, from, to }) };
  }, [d, dates]);
  const lab = useMemo<Lab | null>(() => {
    if (state.status !== "ready" || !span) return null;
    const { from, to, all } = span;
    return { d: state.d, published: state.published, sets: state.sets, area, from, to, kinds, filtered: !!area || !!dates, setArea, setDates, toggle, show, reset, decisions, decide,
      filter: { areas: area ? [area] : null, from, to }, all, rows: area ? all.filter((r) => r.code === area) : all };
  }, [state, span, area, dates, kinds, setDates, toggle, show, reset, decisions, decide]);
  const value = useMemo(() => ({ state, retry: () => setAttempt((n) => n + 1), lab }), [state, lab]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const num = (v: number) => Math.round(v).toLocaleString("en-GB");
export const nice = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const monthName = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

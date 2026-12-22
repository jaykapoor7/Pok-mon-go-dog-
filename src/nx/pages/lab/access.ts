"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { useLive } from "../../live";

/** The signed-in person's access to research organisations that hold a dataset. The database answers; `until` is when a
    time-limited code ends. Undefined while unknown, empty when there is none. */
export type Access = { organisation_id: string; open: boolean; until: string | null };
export function useResearchAccess(): Access[] | undefined {
  const { ready, signedIn, userId } = useLive();
  const [state, setState] = useState<{ user: string | null; list: Access[] }>();
  useEffect(() => {
    if (!ready) return;
    const db = getSupabase();
    if (!signedIn || !db) { setState({ user: null, list: [] }); return; }
    let on = true;
    /* A database without this function yet has no research workspaces, which is the same as none. */
    void db.rpc("research_access").then(({ data }) => { if (on) setState({ user: userId, list: (data ?? []) as Access[] }); });
    return () => { on = false; };
  }, [ready, signedIn, userId]);
  return state && state.user === (signedIn ? userId : null) ? state.list : undefined;
}

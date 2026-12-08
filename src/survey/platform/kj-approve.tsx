"use client";

/* People decide, as something to try.

   On the left, an animal's record as it is saved. On the right, a change
   Kaju has drafted: an observation case after a hospital's bite report.
   The visitor confirms it, edits it first, or discards it. The record on
   the left changes only on Confirm, and the history says who did it. */

import { useState } from "react";
import { Check, History, PenLine, X } from "lucide-react";
import { KajuFace } from "@/kaju/Kaju";
import { DOG } from "../story";

type State = "draft" | "editing" | "saved" | "discarded";
const TEAMS = ["Team 1", "Team 2"];
const NOTE = "Hospital asked for follow-up after a bite on market street.";
const PILL: Record<State, [string, string]> = { draft: ["Draft. Nothing is saved.", "is-draft"], editing: ["Editing the draft. Nothing is saved.", "is-draft"], saved: ["Saved, confirmed by you.", "is-saved"], discarded: ["Discarded. The record is unchanged.", "is-gone"] };

export function KjApprove() {
  const [state, setState] = useState<State>("draft");
  const [team, setTeam] = useState(TEAMS[1]);
  const [note, setNote] = useState(NOTE);
  const saved = state === "saved", open = state === "draft" || state === "editing";
  const reset = () => { setState("draft"); setTeam(TEAMS[1]); setNote(NOTE); };

  return (
    <div className="kj-ap" data-state={state}>
      <div className="kj-ap-rec">
        <p className="kj-ap-k">On record</p>
        <p className="kj-ap-t"><b className="sy-code">{DOG.id}</b>{DOG.what}</p>
        <dl>
          <div><dt>Where</dt><dd>{DOG.place}</dd></div>
          <div><dt>Rabies vaccine</dt><dd>{DOG.vaccinated}</dd></div>
          <div className={saved ? "is-new" : undefined}><dt>Bite report</dt><dd>{saved ? "Linked: market street, 28 Aug" : "None linked"}</dd></div>
          <div className={saved ? "is-new" : undefined}><dt>Observation</dt><dd>{saved ? `Open until 7 Sep 2026, ${team}` : "None open"}</dd></div>
        </dl>
        <p className="kj-ap-k"><History size={12} aria-hidden />History</p>
        <ol>
          {saved ? <li className="is-new"><time>Just now</time><span><b>Observation case opened</b><small>Confirmed by you. Drafted by Kaju, 3 steps kept.</small></span></li> : null}
          <li><time>2 Sep</time><span><b>Sterilised and vaccinated</b><small>Animal birth control centre</small></span></li>
          <li><time>28 Aug</time><span><b>First recorded</b><small>Field team</small></span></li>
        </ol>
      </div>

      <div className="kj-ap-draft">
        <p className="kj-ap-by"><span aria-hidden><KajuFace size={26} /></span><b>Kaju drafted a change</b><em className={`kj-ap-pill ${PILL[state][1]}`} role="status">{PILL[state][0]}</em></p>
        {open ? (
          <>
            <p className="kj-ap-h">Open an observation case</p>
            <dl>
              <div><dt>Animal</dt><dd>{DOG.id}</dd></div>
              <div><dt>Link</dt><dd>Hospital follow-up request, 28 Aug</dd></div>
              <div><dt>Observe until</dt><dd>7 Sep 2026, ten days from the bite</dd></div>
              <div><dt><label htmlFor="kj-ap-team">Assign to</label></dt><dd>{state === "editing" ? <select id="kj-ap-team" value={team} onChange={(e) => setTeam(e.target.value)}>{TEAMS.map((t) => <option key={t}>{t}</option>)}</select> : team}</dd></div>
              <div><dt><label htmlFor="kj-ap-note">Note</label></dt><dd>{state === "editing" ? <input id="kj-ap-note" value={note} maxLength={90} onChange={(e) => setNote(e.target.value)} /> : note || "No note"}</dd></div>
            </dl>
            <div className="kj-ap-acts" role="group" aria-label="Your decision on this draft">
              <button type="button" className="is-go" onClick={() => setState("saved")}><Check size={15} strokeWidth={2.6} aria-hidden />Confirm</button>
              <button type="button" aria-pressed={state === "editing"} onClick={() => setState(state === "editing" ? "draft" : "editing")}><PenLine size={14} aria-hidden />{state === "editing" ? "Done editing" : "Edit"}</button>
              <button type="button" onClick={() => setState("discarded")}><X size={15} aria-hidden />Discard</button>
            </div>
          </>
        ) : (
          <div className="kj-ap-done">
            <p className="kj-ap-h">{saved ? "The case is open, in your name." : "Nothing was changed."}</p>
            <p>{saved ? "The record now shows the case and the linked report. Kaju's steps are kept in its history, under your confirmation." : "The draft is gone and the record is exactly as it was. Kaju keeps no change of its own."}</p>
            <button type="button" onClick={reset}>{saved ? "Start again" : "Bring the draft back"}</button>
          </div>
        )}
      </div>
    </div>
  );
}

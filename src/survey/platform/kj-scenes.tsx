"use client";

/* Kaju's pictures, each a painting with the answer drawn on it.

   Hero: the banyan, a question in the prompt bar, and the answer drawn
   where it is true: the animals the claims concern, the one claim with
   no release photo, and the visit that would close it. What it does: the
   connected world under one question, four tabs (understand, retrieve,
   prepare, hand over). At work today: a hospital's question about a
   bite, answered with the records behind it. Next: farm, hospital,
   laboratory. Every figure is demonstration data and the cards say so;
   the counts in the world are counted from the painted animals. */

import { useState } from "react";
import { ArrowUp, Check, Lock } from "lucide-react";
import { CLAIMS, DOG, PACKAGE } from "../story";
import { Dot, Line, Poly, Ring, arc, base, man, polyOf, through, top } from "./pf-marks";
import { vignettes } from "./pf-next";
import { PfNext, PfScene, PfStory } from "./pf-scene";
import { PfCard, PfRows, ShownHere } from "./pf-shared";

function Prompt({ q }: { q: string }) {
  return <div className="kj-prompt"><span>{q}</span><i aria-hidden><ArrowUp size={14} /></i></div>;
}

/* ── Hero: a question, answered on the painting ─────────────────────── */
const B = man("banyan");
const CLAIM = CLAIMS.find((c) => c.ref === "ABC-0924")!;
const NOTCHED = B.animals.filter((a) => a.tag === "notch");

export function KjHero() {
  const dog = base(B, "d-banyan-1");
  return (
    <PfScene art="banyan" eager ratio={[1.1, 0.98]} cardAt="br" sizes="(max-width: 960px) 200vw, 1500px" className="kj-hero"
      label="The banyan and the vacant plot, painted, with a question asked of the record. The animals the September claims concern are ringed; one, under the banyan, is marked because its claim has no release photo, and a visit is drawn to it."
      cams={[[640, 620, 1250]]} camsPhone={[[600, 640, 1150]]}
      over={<Prompt q="Which September claims are missing evidence?" />}
      layers={[<>
        {NOTCHED.map((d, k) => <Ring key={d.id} c={d.base} r={24} i={k} tone={d.id === "d-banyan-1" ? "flame" : "pf"} fill={d.id !== "d-banyan-1"} />)}
        <Ring c={dog} r={44} tone="flame" i={4} />
        <Line d={arc(base(B, "team-1"), dog, 0.2)} dash i={5} />
      </>]}
      pins={[{ at: [dog[0], dog[1] - 40], text: `${CLAIM.ref}: no release photo`, tone: "flame" }, { at: top(B, "team-1", 16), text: "Team 1, nearby", tone: "pf" }]}
      card={
        <PfCard title="Kaju" sub={`Read ${CLAIMS.length} claims in ${PACKAGE.ref}`}>
          <p className="kj-answer"><b>1 of {CLAIMS.length} claims is missing evidence.</b> {CLAIM.ref} has no release photo. A visit to the banyan would close it.</p>
          <ul className="pf-list"><li><span className="sy-code">{CLAIM.ref}</span><span>Release photo missing</span></li><li><span className="sy-code">{DOG.id}</span><span>The banyan</span></li></ul>
          <p className="pf-card-foot"><span>Note to the operator drafted. An officer sends it.</span></p>
        </PfCard>
      } />
  );
}

/* ── What it does: one question across the connected world ──────────── */
const W = man("world");
const DOGS = W.animals.filter((a) => a.id.startsWith("d-"));
const DONE = DOGS.filter((d) => d.tag === "notch");
const ROUTE = ["van", "d-vet-2", "d-river-1", "d-village-1"].map((id) => base(W, id));
const STOP_NAMES = ["Veterinary centre yard", "The river bank", "The village"];

function HandOver() {
  const [done, setDone] = useState<null | "yes" | "no">(null);
  return (
    <PfCard title="Draft round, for a coordinator" sub="Three stops, prepared by Kaju">
      <ul className="pf-list">{STOP_NAMES.map((s, k) => <li key={s}><span className="pf-n">{k + 1}</span><span>{s}</span></li>)}</ul>
      {done ? <p className="pf-card-note" aria-live="polite"><b>{done === "yes" ? "Confirmed by the coordinator." : "Discarded."}</b> {done === "yes" ? "The round is assigned and kept with the record." : "Nothing was saved."}</p>
        : <p className="pf-card-note">Nothing is saved until a coordinator confirms it.</p>}
      <div className="kj-acts">
        <button type="button" className="kj-btn" onClick={() => setDone("yes")} disabled={!!done}><Check size={13} aria-hidden />Confirm</button>
        <button type="button" className="kj-btn is-line" onClick={() => setDone(done ? null : "no")}>{done ? "Reset" : "Discard"}</button>
      </div>
    </PfCard>
  );
}

export function KjStory() {
  return (
    <PfStory id="does" eyebrow="What it does" title="From a question to confirmed work."
      lede="Four capabilities, the same on any record, turn a question into work a person confirms."
      note={<ShownHere />}
      steps={[
        { name: "Understand", line: "Kaju reads only the records this institution is allowed to open.", card: (
          <PfCard title="What Kaju may read" sub="For this programme's coordinator" demo={false}>
            <PfRows rows={[["Veterinary centre", "Open", "ok"], ["Programme office", "Open", "ok"], ["Hospital records", <><Lock size={11} aria-hidden />Not shared</>, "shut"]]} />
          </PfCard>) },
        { name: "Retrieve", line: "It finds the records that answer the question, and names every one.", card: (
          <PfCard title="Read for this answer" sub="Animals on record in the painted district">
            <PfRows rows={[["Animals on record", `${DOGS.length}`], ["Vaccinated", `${DONE.length}`, "ok"], ["Not yet vaccinated", `${DOGS.length - DONE.length}`, "warn"]]} />
          </PfCard>) },
        { name: "Prepare", line: "It drafts the work: a route, a note, a list. Nothing is sent.", card: (
          <PfCard title="Drafted" sub="A round through the lowest areas">
            <ul className="pf-list">{STOP_NAMES.map((s, k) => <li key={s}><span className="pf-n">{k + 1}</span><span>{s}</span><small>Draft</small></li>)}</ul>
          </PfCard>) },
        { name: "Hand over", line: "A person confirms or discards it, and every step is kept.", card: <HandOver /> },
      ]}
      scene={{
        art: "world", ratio: [1.28, 1.02], sizes: "(max-width: 960px) 220vw, 1600px", cardAt: "br", className: "kj-story",
        over: <Prompt q="Where is a vaccination round due?" />,
        label: "The connected world, painted, under one question. Each capability adds a layer: the institutions Kaju may read, the animals it found, and the round it drafted for a person to confirm.",
        cams: [[1460, 860, 1900], [1360, 950, 1500], [1250, 1000, 1300], [1250, 1000, 1300]],
        camsPhone: [[1460, 820, 1300], [1300, 960, 1250], [1200, 1020, 1000], [1200, 1020, 1000]],
        layers: [
          <><Poly pts={polyOf(W, "vetcentre")} /><Poly pts={polyOf(W, "office")} i={1} /><Poly pts={polyOf(W, "hospital")} tone="mute" i={2} /></>,
          <>{DOGS.map((d, k) => <Ring key={d.id} c={d.base} r={24} i={k} tone={d.tag ? "ok" : "flame"} fill={!!d.tag} />)}</>,
          <><Line d={through(ROUTE)} dash />{ROUTE.slice(1).map((p, k) => <Dot key={k} c={p} r={15} n={k + 1} i={k} />)}</>,
          <><Line d={through(ROUTE)} w="bold" />{ROUTE.slice(1).map((p, k) => <Dot key={k} c={p} r={15} n={k + 1} i={k} tone="ok" />)}</>,
        ],
        pins: [
          { at: top(W, "vetcentre", 8), text: "Open", tone: "pf", l: 0 }, { at: top(W, "office", 10), text: "Open", tone: "pf", l: 0 }, { at: top(W, "hospital", 12), text: <><Lock size={10} aria-hidden />Not shared</>, l: 0 },
          { at: [base(W, "d-village-1")[0], base(W, "d-village-1")[1] - 28], text: "Not yet vaccinated", tone: "flame", l: 1 },
          { at: [base(W, "van")[0], base(W, "van")[1] - 26], text: "Draft round", tone: "pf", l: 2 },
          { at: [base(W, "van")[0], base(W, "van")[1] - 26], text: "Confirmed by a person", tone: "ok", l: 3 },
        ],
      }} />
  );
}

/* ── At work today: a hospital's question, answered ─────────────────── */
const H = man("hospital");
export function KjToday() {
  const bite = base(H, "market"), dog = base(H, "d-banyan-1");
  return (
    <PfScene art="hospital" ratio={[1.16, 1.02]} cardAt="br" className="kj-today"
      label="The government hospital and market street, painted. A bite reported on market street is marked; the nearest animal on record, under the banyan, is ringed, with a dashed line between them."
      cams={[[520, 480, 1150]]} camsPhone={[[480, 440, 950]]}
      over={<Prompt q="The hospital asked about a bite on market street. Which dog?" />}
      layers={[<><Poly pts={polyOf(H, "hospital")} tone="mute" /><Ring c={bite} r={40} tone="flame" i={1} /><Ring c={dog} r={26} fill i={2} /><Line d={arc(bite, dog, 0.22)} dash i={3} /></>]}
      pins={[{ at: [bite[0], bite[1] - 24], text: "Follow-up request, 28 Aug", tone: "flame" }, { at: [dog[0], dog[1] - 24], text: "Nearest record", tone: "pf" }, { at: top(H, "hospital", 10), text: "Government hospital", tone: "name" }]}
      card={
        <PfCard title="Kaju" sub="Asked by the hospital">
          <p className="kj-answer"><b>No animal is linked to this bite yet.</b> The nearest record is <span className="sy-code">{DOG.id}</span> at the banyan, vaccinated {DOG.vaccinated}.</p>
          <ul className="pf-list"><li><Check size={13} className="pf-ok" aria-hidden /><span>Follow-up request, market street</span><small>28 Aug, open</small></li><li><Check size={13} className="pf-ok" aria-hidden /><span>Nearest record</span><small className="sy-code">{DOG.id}</small></li></ul>
          <p className="pf-card-foot"><span>Prepared an observation case. Nothing is saved until a coordinator confirms it.</span></p>
        </PfCard>
      } />
  );
}

/* ── Where it goes next ─────────────────────────────────────────────── */
export function KjNext() {
  return <PfNext items={vignettes({
    livestock: { tag: "Emerging", pin: "Which herds are due?", line: "Kaju could answer which herds are due a round, and draft the visits for a vet to confirm." },
    health: { tag: "Emerging", pin: "Which courses are incomplete?", line: "A clinic could ask which dose courses are unfinished, with every patient record named." },
    research: { tag: "Research opportunity", pin: "Which samples qualify?", line: "A study team could ask which samples meet its protocol, and see why each one does." },
  })} />;
}

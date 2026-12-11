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

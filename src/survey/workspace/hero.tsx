"use client";

/* The opening picture: the painted city with the canine sample's wards
   shaded by their vaccinated share, a legend, and one question put to
   Kaju with the answer its rules give. All of it is computed in the
   browser from the sample, as the workspace below does. */

import { ArrowUp, Sparkles } from "lucide-react";
import { PfScene } from "../platform/pf-scene";
import { PfCard } from "../platform/pf-shared";
import { CANINE, CANINE_E, HIGHEST, LEVELS, LOWEST, WardCells } from "./scene";
import { ask } from "./kaju";
import { PLAN_DEFAULT, title } from "./state";

const Q = "Which wards have the lowest vaccinated share?";
const pct = (v: number | null) => (v == null ? "–" : `${Math.round(v)}%`);

export function DeHero() {
  const a = ask(Q, { ds: CANINE, e: CANINE_E, plan: PLAN_DEFAULT });
  return (
    <PfScene art="world" eager ratio={[1.12, 1.02]} cardAt="br" sizes="(max-width: 960px) 220vw, 1600px"
      label={`The painted city, with the twenty wards of the canine sample laid over its streets and shaded by vaccinated share. ${LOWEST.a.id} is lowest at ${pct(LOWEST.v)} and ${HIGHEST.a.id} highest at ${pct(HIGHEST.v)}. Sample data.`}
      cams={[[1930, 790, 1080]]} camsPhone={[[1990, 800, 880]]}
      layers={[<WardCells key="w" />]}
      pins={[
        { at: [LOWEST.c[0], LOWEST.c[1] + 22], text: `${LOWEST.a.id}: ${pct(LOWEST.v)}`, tone: "flame", below: true },
        { at: [HIGHEST.c[0], HIGHEST.c[1] - 26], text: `${HIGHEST.a.id}: ${pct(HIGHEST.v)}`, tone: "ok" },
      ]}
      over={
        <div className="de-ask" aria-hidden>
          <p className="de-ask-q"><Sparkles size={15} /><span>{Q}</span><i><ArrowUp size={14} /></i></p>
          <p className="de-ask-a">{a.answer}</p>
        </div>
      }
      card={
        <PfCard title="Vaccinated share by ward" sub={`${title(CANINE)}, ${CANINE.rows.length.toLocaleString("en-IN")} records`} tag={<em className="pf-demo">Sample data</em>}>
          <ul className="de-key">
            {LEVELS.map(([t, l]) => <li key={t}><i className={`is-${l}`} aria-hidden />{t}</li>)}
          </ul>
        </PfCard>
      } />
  );
}

"use client";

/* /platform, the ontology in plain words, on the painted ward: five kinds
   of thing (an animal, the area it lives in, the sterilisation done to
   it, the claim for that work, the office that pays) drawn where they
   are and joined the way the record joins them. Choose a kind and the
   camera goes to it, its record opens in a card, and the rest step back.
   The records are the illustrative ward's (story.ts), marked Demo data. */

import { useState, type ReactNode } from "react";
import { arc, ring } from "../geo";
import { dogs, manifest, thing } from "../fx/Scene";
import { CLAIMS, DOG, PACKAGE } from "../story";
import { Cam, Demo, Pin, Sec, type View } from "./cw";

const M = manifest("ward");
const W = M.w, H = M.h;
const dog = thing(M, "d-banyan-3"), centre = thing(M, "abc"), office = thing(M, "office"), banyan = thing(M, "banyan");
const AREA: [number, number] = [banyan.base[0] + 70, banyan.base[1] + 10];
const AR = ring(M, 27);
const CLAIM = CLAIMS.find((c) => c.animal === DOG.id)!;
const MID: [number, number] = [(centre.base[0] + office.base[0]) / 2 - 40, (centre.base[1] + office.base[1]) / 2 - 10];

type K = "entity" | "place" | "event" | "claim" | "institution";
const KINDS: { k: K; name: string; line: string; view: View; card: { head: ReactNode; rows: [string, ReactNode][] } }[] = [
  { k: "entity", name: "Entities", line: "Animals and other things a programme works with, one identity each.", view: [dog.base[0] / W, dog.base[1] / H, 1.7],
    card: { head: <b className="sy-code">{DOG.id}</b>, rows: [["Kind", DOG.what], ["Lives in", "Ward 12, the banyan"], ["Events", "Sterilised, vaccinated"], ["Claim", CLAIM.ref]] } },
  { k: "place", name: "Places", line: "Wards, areas and sites. Public views never show an address.", view: [AREA[0] / W, AREA[1] / H, 1.35],
    card: { head: <b>Ward 12, the banyan area</b>, rows: [["Kind", "Area"], ["Shown publicly as", "The area only"], ["Holds", "Animals, events, claims"]] } },
  { k: "event", name: "Events", line: "What happened, in order, with who did it. Nothing is written over.", view: [centre.base[0] / W, centre.base[1] / H, 1.6],
    card: { head: <b>Sterilisation</b>, rows: [["When", DOG.sterilised], ["Where", "Birth control centre"], ["By", "Veterinarian, signed off"], ["Animal", <span key="a" className="sy-code">{DOG.id}</span>]] } },
  { k: "claim", name: "Claims", line: "Work said to be done, checked against evidence and contract.", view: [MID[0] / W, MID[1] / H, 1.35],
    card: { head: <b className="sy-code">{CLAIM.ref}</b>, rows: [["Work", "One sterilisation"], ["Evidence", "Release photo missing"], ["Package", PACKAGE.ref], ["Status", "Returned, with a reason"]] } },
  { k: "institution", name: "Institutions", line: "Who records, funds and decides. Each sees what its role allows.", view: [office.base[0] / W, office.base[1] / H, 1.6],
    card: { head: <b>Ward office</b>, rows: [["Role", "Pays for the programme"], ["Sees", "Packages sent to it"], ["Decides", "Accept or return"]] } },
];

export function TcOntology() {
  const [sel, setSel] = useState<K | null>(null);
  const s = KINDS.find((x) => x.k === sel) ?? null;
  return (
    <Sec name="The ontology" id="ontology" eyebrow="The ontology" title="One model of the real world."
      lede="Five kinds of thing, each defined once, so every platform and Kaju read the same world."
      art={
        <Cam art="ward" w={W} h={H} view={s?.view ?? [0.5, 0.5, 1]} sizes="(max-width: 960px) 100vw, 62vw" className="tc-og fx-scene" state={sel ?? "all"}
          svg={<>
            <g className="k k-place"><ellipse className="tc-og-area" cx={AREA[0]} cy={AREA[1]} rx={AR.rx} ry={AR.ry} /></g>
            <g className="k k-event"><path className="fx-route is-blue" pathLength={1} d={arc(dog.base, centre.base, 0.25)} /><ellipse className="fx-ring" cx={centre.base[0]} cy={centre.base[1]} rx="96" ry="60" /></g>
            <g className="k k-claim"><path className="fx-route is-flame" pathLength={1} d={arc(centre.base, office.base, -0.18)} /></g>
            <g className="k k-institution"><ellipse className="fx-ring is-neem" cx={office.base[0]} cy={office.base[1]} rx="110" ry="68" /></g>
            <g className="k k-entity">{dogs(M).map((d, i) => d.id === dog.id ? null : <ellipse key={d.id} className="fx-ring" style={{ ["--i" as string]: i }} cx={d.base[0]} cy={d.base[1]} rx="26" ry="16" />)}<ellipse className="fx-ring is-fill" cx={dog.base[0]} cy={dog.base[1]} rx="20" ry="12.4" /></g>
          </>}
          pins={<>
            <Pin at={[AREA[0], AREA[1] - AR.ry - 6]} w={W} h={H} name className="k k-place" i={0}>Ward 12</Pin>
            <Pin at={[dog.base[0] + 6, dog.base[1] - 34]} w={W} h={H} tone="id" className="k k-entity" i={1}>{DOG.id}</Pin>
            <Pin at={[centre.base[0] + 40, centre.base[1] - 70]} w={W} h={H} className="k k-event" i={2}>Sterilised, {DOG.sterilised.replace(/ \d{4}$/, "")}</Pin>
            <Pin at={[MID[0], MID[1] - 30]} w={W} h={H} tone="flame" className="k k-claim" i={3}>Claim {CLAIM.ref}</Pin>
            <Pin at={[office.at[0], office.at[1] - 20]} w={W} h={H} name className="k k-institution" i={4}>Ward office</Pin>
          </>}
          cards={s ? (
            <div className="sy-card cw-card tc-og-card" key={s.k} aria-live="polite">
              <header>{s.card.head}<Demo /></header>
              <dl>{s.card.rows.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
            </div>
          ) : null}
          below={
            /* on a phone the five kinds are a swipe row right under the painting, so the camera stays in view */
            <div className="tc-kinds-row" role="group" aria-label="The five kinds of thing">
              {KINDS.map((x) => (
                <button key={x.k} type="button" aria-pressed={sel === x.k} onClick={() => setSel(sel === x.k ? null : x.k)}>
                  <b>{x.name}</b><span>{x.line}</span>
                </button>
              ))}
            </div>
          } />
      }>
      <ul className="cw-rows tc-kinds" aria-label="The five kinds of thing">
        {KINDS.map((x) => (
          <li key={x.k}>
            <button type="button" aria-pressed={sel === x.k} onClick={() => setSel(sel === x.k ? null : x.k)}>
              <b>{x.name}</b><span>{x.line}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="cw-note tc-og-stage">Records <span className="sy-st is-live">Live</span> One registry for all four platforms <span className="sy-st is-ahead">In development</span></p>
    </Sec>
  );
}

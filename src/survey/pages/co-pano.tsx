/* /our-story, the opening picture: the whole painted ward, wide, with
   the institutions that each hold a part of its record named and joined
   to one animal under the banyan. Placed from the panorama's manifest. */

import type { CSSProperties } from "react";
import pano from "../art/panorama.json";
import { Reveal } from "../fx/Reveal";
import { arc } from "../geo";
import { Painting } from "../Painting";
import { DOG } from "../story";

type Place = { id: string; at: number[]; base: number[] };
const M = pano as unknown as { w: number; h: number; places: Place[] };
const p = (id: string) => M.places.find((x) => x.id === id) as Place;
const HOME = [p("banyan").base[0] + 70, p("banyan").base[1] + 26];
const WHO: { id: string; name: string; holds: string }[] = [
  { id: "office", name: "Ward office", holds: "pays for the programme" },
  { id: "hospital", name: "Hospital", holds: "treats the bite" },
  { id: "abc", name: "Birth control centre", holds: "does the surgery" },
  { id: "lab", name: "Laboratory", holds: "tests the sample" },
  { id: "plot", name: "Field team", holds: "finds the animal" },
];
const pc = (n: number, of: number) => `${Math.round((n / of) * 1000) / 10}%`;

export function CoPano() {
  return (
    <Reveal className="co-pano">
      <div className="co-pano-in" style={{ aspectRatio: `${M.w} / ${M.h}` }}>
        <Painting name="panorama" sizes="(max-width: 900px) 1500px, 118vw" eager alt="A painted ward seen from above: a ward office, a banyan and market street, a hospital, an animal birth control centre and a laboratory." />
        <svg viewBox={`0 0 ${M.w} ${M.h}`} aria-hidden focusable="false">
          {WHO.map((w, i) => <path key={w.id} className="fx-route is-blue co-join" style={{ "--i": i } as CSSProperties} pathLength={1} d={arc(p(w.id).base, HOME, w.id === "plot" ? 0.3 : 0.2)} />)}
          {WHO.map((w, i) => <ellipse key={w.id} className="fx-ring co-at" style={{ "--i": i } as CSSProperties} cx={p(w.id).base[0]} cy={p(w.id).base[1]} rx="46" ry="28.5" />)}
          <ellipse className="fx-ring is-fill co-home" cx={HOME[0]} cy={HOME[1]} rx="15" ry="9.3" />
        </svg>
        <div className="co-pano-pins" aria-hidden>
          {WHO.map((w, i) => <span key={w.id} className="co-who" style={{ left: pc(p(w.id).at[0], M.w), top: pc(p(w.id).at[1] - 14, M.h), "--i": i } as CSSProperties}><b>{w.name}</b><small>{w.holds}</small></span>)}
          <span className="sy-tag is-id co-one" style={{ left: pc(HOME[0], M.w), top: pc(HOME[1] - 22, M.h) }}>{DOG.id}, one record</span>
        </div>
      </div>
    </Reveal>
  );
}

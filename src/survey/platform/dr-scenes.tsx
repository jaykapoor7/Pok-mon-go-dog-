"use client";

/* Drishti's pictures, each a painting with the data drawn on it.

   Hero: the connected world, covered in round areas shaded by
   vaccination coverage; the village, never surveyed, is hatched, not
   shaded, so a gap is never read as a zero. What it does: the ward, four
   tabs (explore, analyse, model, publish). At work today: the vacant
   plot and the banyan, area by area. Next: farm, hospital, laboratory.
   Every figure is demonstration data and the cards say so; the counts on
   the ward are counted from the painted animals themselves. */

import { StageMark } from "../PlatformBits";
import { DOG } from "../story";
import { lattice, type Area } from "../geo";
import { Cell, Line, Poly, Ring, base, ground, man, top } from "./pf-marks";
import { PfNext, PfScene, PfStory } from "./pf-scene";
import { PfCard, PfRows, ShownHere } from "./pf-shared";

type Lv = 0 | 1 | 2 | 3;
const LEGEND: [string, Lv][] = [["70% and above", 3], ["40 to 69%", 2], ["Below 40%", 1]];
function Legend({ gap = "Not surveyed" }: { gap?: string }) {
  return (
    <ul className="dr-key">
      {LEGEND.map(([t, l]) => <li key={t}><i className={`is-${l}`} aria-hidden />{t}</li>)}
      <li><i className="is-hatch" aria-hidden />{gap}</li>
    </ul>
  );
}

/* ── At work today: the vacant plot and the banyan, area by area ────── */
const P = man("plot");
const mid = (ids: string[]) => [ids.reduce((a, id) => a + base(P, id)[0], 0) / ids.length, ids.reduce((a, id) => a + base(P, id)[1], 0) / ids.length];
const PLOT = ["d-mother", "d-plot-1", "d-plot-2"], TREE = ["d-banyan-1", "d-banyan-2"];
export function DrToday() {
  const pc = mid(PLOT), tc = mid(TREE);
  return (
    <PfScene art="plot" ratio={[1.16, 1.02]} cardAt="br"
      label="The vacant plot and the banyan, painted. Each group of animals sits in a round area shaded by how many of them are vaccinated."
      cams={[[880, 480, 1200]]} camsPhone={[[900, 470, 1000]]}
      layers={[<><Cell c={pc} rx={190} ry={118} level={1} /><Cell c={tc} rx={150} ry={93} level={2} i={1} />{P.animals.map((d, k) => <Ring key={d.id} c={d.base} r={22} i={k + 2} tone={d.tag ? "ok" : "pf"} fill={!!d.tag} />)}</>]}
      pins={[{ at: [pc[0], pc[1] - 124], text: "Vacant plot: 1 of 3 vaccinated" }, { at: [tc[0], tc[1] - 98], text: "The banyan" }]}
      card={
        <PfCard title="Coverage by area, Ward 12" sub="Animals on record, Sep 2026">
          <PfRows rows={[["The banyan", "2 of 3"], ["Vacant plot", "1 of 3"], ["Market street", "1 of 3"], ["Lane 8", "Not surveyed", "none"]]} />
          <Legend />
        </PfCard>
      } />
  );
}

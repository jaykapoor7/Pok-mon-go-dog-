/* The three painted places every platform page points to next: the dairy
   farm (livestock), the district hospital in the connected world (public
   health) and the research campus (research). Each page writes its own
   line and stage; the place and its one overlay stay the same, so the
   geography is the same on every page. */

import { Dot, Line, Poly, Ring, arc, base, man, polyOf, top } from "./pf-marks";
import type { NextItem, NextTag } from "./pf-scene";

const F = man("farm"), W = man("world"), L = man("lab");
const COWS = ["cow-1", "cow-2", "cow-3", "cow-4", "cow-5", "calf"];
type One = { tag: NextTag; line: string; pin: string };

export function vignettes({ livestock, health, research }: { livestock: One; health: One; research: One }): NextItem[] {
  return [
    { field: "Livestock", tag: livestock.tag, line: livestock.line, art: "farm", cam: [640, 610, 1000],
      label: "The dairy farm, painted, with its herd ringed and the farm outlined.",
      layer: <><Poly pts={polyOf(F, "farm-dairy")} />{COWS.map((c, k) => <Ring key={c} c={base(F, c)} r={22} i={k + 1} />)}</>,
      pin: { at: top(F, "farm-dairy", 50), text: livestock.pin } },
    { field: "Public health", tag: health.tag, line: health.line, art: "world", cam: [1560, 735, 780],
      label: "The district hospital, the government office and the veterinary centre, painted, with lines drawn between them.",
      layer: <><Poly pts={polyOf(W, "hospital")} /><Line d={arc(base(W, "office"), base(W, "hospital"), 0.2)} /><Line d={arc(base(W, "hospital"), base(W, "vetcentre"), 0.25)} i={1} /><Dot c={base(W, "office")} r={9} /><Dot c={base(W, "vetcentre")} r={9} i={2} /></>,
      pin: { at: top(W, "hospital", 20), text: health.pin } },
    { field: "Research", tag: research.tag, line: research.line, art: "lab", cam: [760, 560, 1300],
      label: "The research campus, painted, with three lines drawn arriving at the laboratory.",
      layer: <><Poly pts={polyOf(L, "lab")} />{[[180, 980], [1380, 960], [1360, 140]].map((p, k) => <Line key={k} d={arc(p, base(L, "lab"), 0.15)} i={k} />)}</>,
      pin: { at: top(L, "lab", 10), text: research.pin } },
  ];
}

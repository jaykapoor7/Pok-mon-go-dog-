"use client";

/* The roadmap's painting: the connected world, from the laboratory to
   the government office to the city. Three places, one for each horizon:
   models run on an organisation's own records (now), forms an office
   designs for itself (next), and a public API for the systems that
   build on the record (later). The card counts the work in each horizon. Nothing here is a
   date or a figure about anyone's programme. */

import { Line, Poly, Ring, arc, base, man, polyOf, top } from "../platform/pf-marks";
import { PfScene } from "../platform/pf-scene";
import { PfCard, PfRows } from "../platform/pf-shared";

const W = man("world");
const LAB = base(W, "lab"), OFFICE = base(W, "office"), CITY: [number, number] = [1990, 812];

export function RmHero({ now, next, later }: { now: number; next: number; later: number }) {
  return (
    <PfScene art="world" eager ratio={[1.1, 0.98]} cardAt="br" sizes="(max-width: 960px) 200vw, 1500px" className="rm-hero-sc"
      label="The painted world: the research laboratory, the government office and the city beyond. The laboratory is marked now, the office next, the city later."
      cams={[[1860, 620, 1300]]} camsPhone={[[1845, 600, 1400]]}
      layers={[<>
        <Poly pts={polyOf(W, "lab")} tone="pf" i={0} />
        <Poly pts={polyOf(W, "office")} i={1} />
        <Ring c={CITY} r={46} i={2} tone="mute" />
        <Line d={arc(LAB, OFFICE, 0.18)} i={1} dash />
        <Line d={arc(OFFICE, CITY, 0.16)} i={2} dash />
      </>]}
      pins={[
        { at: [1700, 380], text: "Now: models on your records", tone: "pf" },
        { at: top(W, "office", 34), text: "Next: forms you design" },
        { at: [1990, 760], text: "Later: a public API" },
      ]}
      card={
        <PfCard title="The work, in order" sub={`${now + next + later} pieces of work, and no dates.`} demo={false}>
          <PfRows rows={[["Now", `${now} being built`], ["Next", `${next} planned, in order`], ["Later", `${later} planned, riskiest last`]]} />
        </PfCard>
      } />
  );
}

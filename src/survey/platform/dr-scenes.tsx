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
import { vignettes } from "./pf-next";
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

/* ── Hero: round areas over the connected world ─────────────────────── */
const W = man("world");
const WL = lattice(W, W.animals, 12);
const inBox = (a: Area, x0: number, x1: number, y0: number, y1: number) => a.map[0] >= x0 && a.map[0] <= x1 && a.map[1] >= y0 && a.map[1] <= y1;
const NEAR = W.animals.find((a) => a.id === "d-vet-1")!.map;
const level = (a: Area): Lv => { const d = Math.hypot(a.map[0] - NEAR[0], a.map[1] - NEAR[1]); return d < 34 ? 3 : d < 70 ? 2 : 1; };
const SHADED = WL.cover((a) => inBox(a, -72, 46, -118, -28) || inBox(a, 58, 176, -150, -40));
const GAP = WL.cover((a) => inBox(a, -78, -4, 72, 126));

export function DrHero() {
  return (
    <PfScene art="world" eager ratio={[1.1, 0.98]} cardAt="br" sizes="(max-width: 960px) 200vw, 1500px" hatchId="dr-hero-hatch"
      label="The painted city, its institutions and a village across the river, covered in round areas shaded by vaccination coverage. The village is hatched: it has not been surveyed."
      cams={[[1440, 900, 1900]]} camsPhone={[[1440, 880, 1650]]}
      layers={[<>
        {SHADED.map((a, k) => <Cell key={a.key} c={a.c} rx={WL.rx} ry={WL.ry} level={level(a)} i={k} />)}
        {GAP.map((a, k) => <Cell key={a.key} c={a.c} rx={WL.rx} ry={WL.ry} hatch="dr-hero-hatch" i={k} />)}
      </>]}
      pins={[{ at: top(W, "village", 40), text: "Not surveyed" }, { at: top(W, "vetcentre", 6), text: "Veterinary centre", tone: "name" }, { at: [2060, 960], text: "Market: below 40%" }]}
      card={
        <PfCard title="Vaccination coverage" sub="Animals on record, by area, Sep 2026">
          <Legend />
          <p className="pf-card-foot"><span>A gap is never counted as a zero</span></p>
        </PfCard>
      } />
  );
}

/* ── What it does: four capabilities on the ward ────────────────────── */
const V = man("ward");
const DOGS = V.animals.filter((a) => a.id.startsWith("d-"));
const VL = lattice(V, DOGS, 9);
const AREAS = VL.cover((a) => a.n > 0);
const share = (a: Area): Lv => (a.marked === 0 ? 1 : a.marked / a.n >= 0.67 ? 3 : 2);
const UNSURVEYED = ground(V, [[30, 50], [62, 50], [62, 78], [30, 78]]);
const ROUND = ground(V, [[-24, -66], [16, -66], [16, -4], [-24, -4]]);
const BANYAN = AREAS.reduce((b, a) => (Math.hypot(a.c[0] - base(V, "banyan")[0], a.c[1] - base(V, "banyan")[1]) < Math.hypot(b.c[0] - base(V, "banyan")[0], b.c[1] - base(V, "banyan")[1]) ? a : b));
const IN_BANYAN = DOGS.filter((d) => ["d-banyan-1", "d-banyan-2", "d-banyan-3"].includes(d.id));
const MON: [string, number][] = [["Apr", 61], ["May", 75], ["Jun", 88], ["Jul", 101], ["Aug", 115], ["Sep", 126]];

export function DrStory() {
  return (
    <PfStory id="does" eyebrow="What it does" title="Findings you can check."
      lede="Four capabilities, the same in any field, read governed records by place and time, and say what they cannot know."
      note={<ShownHere />}
      steps={[
        { name: "Explore", line: "Any record read by place. Areas nobody surveyed are drawn as unknown, never as zero.", card: (
          <PfCard title="Layers" sub="Ward 12, as drawn on the painting" demo={false}>
            <ul className="dr-key">
              <li><i className="is-dog" aria-hidden />Animals on record</li>
              <li><i className="is-dog is-done" aria-hidden />Sterilised and vaccinated</li>
              <li><i className="is-hatch" aria-hidden />Not surveyed</li>
            </ul>
          </PfCard>) },
        { name: "Analyse", line: "Counts by area and month, each opening down to the records underneath.", card: (
          <PfCard title="Vaccinated, Ward 12" sub="Animals on record, by month">
            <div className="dr-bars" role="img" aria-label={`Vaccinated animals by month: ${MON.map(([m, v]) => `${m} ${v}`).join(", ")}.`}>
              {MON.map(([m, v]) => <span key={m} style={{ ["--v" as string]: v / 126 }}><b>{v}</b><i aria-hidden /><small>{m}</small></span>)}
            </div>
            <p className="pf-card-foot"><span><b>126</b> of 172 on record in September</span></p>
          </PfCard>) },
        { name: "Model", line: "A question, a named method and an answer with its uncertainty stated.", card: (
          <PfCard title="Did the round raise coverage?" tag={<StageMark stage="research" />} sub="Ward 12, before and after the March round">
            <PfRows rows={[["Before, Oct to Feb", "31%"], ["After, Apr to Sep", "58%"], ["Difference, 90% interval", "15 to 38 points", "pf"]]} />
            <p className="pf-card-note">Says nothing about animals never recorded. Demo data.</p>
          </PfCard>) },
        { name: "Publish", line: "A published figure opens to its areas, and an area to its records.", card: (
          <PfCard title="The banyan area" sub="Coverage, Sep 2026, opened from the ward total">
            <PfRows rows={[["Ward 12", "126 of 172"], ["The banyan area", `${BANYAN.marked} of ${BANYAN.n}`, "pf"], ["Record", <span key="r" className="sy-code">{DOG.id}</span>], ["Vaccinated", DOG.vaccinated, "ok"]]} />
          </PfCard>) },
      ]}
      scene={{
        art: "ward", ratio: [1.28, 1.02], sizes: "(max-width: 960px) 220vw, 1600px", cardAt: "br", hatchId: "dr-story-hatch",
        label: "The painted ward. Each capability adds a layer: the animals on record and an area never surveyed, round areas shaded by coverage, the area of a vaccination round, and one area opened to its animals.",
        cams: [[1240, 980, 1900], [1240, 960, 1700], [1120, 820, 1500], [1100, 800, 1000]],
        camsPhone: [[1160, 940, 1700], [1160, 960, 1500], [1100, 800, 1300], [1100, 800, 900]],
        layers: [
          <><Poly pts={UNSURVEYED} tone="ink" /><Cell c={ground(V, [[46, 64]])[0]} rx={150} ry={92} hatch="dr-story-hatch" />{DOGS.map((d, k) => <Ring key={d.id} c={d.base} r={20} i={k} tone={d.tag ? "ok" : "pf"} fill={!!d.tag} />)}</>,
          <>{AREAS.map((a, k) => <Cell key={a.key} c={a.c} rx={VL.rx} ry={VL.ry} level={share(a)} i={k} />)}</>,
          <><Poly pts={ROUND} /></>,
          <><Cell c={BANYAN.c} rx={VL.rx} ry={VL.ry} level={3} />{IN_BANYAN.map((d, k) => <Line key={d.id} d={`M${BANYAN.c[0]} ${BANYAN.c[1]} L${d.base[0]} ${d.base[1]}`} i={k} w="thin" />)}{IN_BANYAN.map((d, k) => <Ring key={`r${d.id}`} c={d.base} r={22} i={k + 2} fill={!!d.tag} />)}</>,
        ],
        pins: [
          { at: ground(V, [[46, 52]])[0], text: "Not surveyed", l: 0 },
          { at: top(V, "market", 30), text: "Market street", tone: "name", l: 1 }, { at: top(V, "plot", 10), text: "Vacant plot", tone: "name", l: 1 },
          { at: ground(V, [[-4, -66]])[0], text: "Vaccination round, from March", tone: "pf", l: 2 },
          { at: [base(V, "d-banyan-1")[0], base(V, "d-banyan-1")[1] - 30], text: DOG.id, tone: "pf", l: 3 },
        ],
      }} />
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

/* ── Where it goes next ─────────────────────────────────────────────── */
export function DrNext() {
  return <PfNext items={vignettes({
    livestock: { tag: "Emerging", pin: "Herd coverage", line: "Herd coverage and outcomes could be read by farm and season, each figure opening to its animals." },
    health: { tag: "In staging", pin: "Bite reports, by week", line: "Bite reports, dose courses and laboratory results read together by place and week. Running on sample records." },
    research: { tag: "In development", pin: "Research workspace", line: "Reproducible analysis on governed data, with every method and interval written down." },
  })} />;
}

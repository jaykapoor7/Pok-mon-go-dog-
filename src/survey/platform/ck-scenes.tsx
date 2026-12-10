"use client";

/* Chakra's pictures, each a painting with the data drawn on it.

   Hero: the ward, its boundary dashed, Team 2's vaccination round drawn
   from the van through three stops, each stop timed. What it does: the
   connected world, four tabs (plan, coordinate, verify, decide). At work
   today: the government office, where a month of sterilisation claims
   is reviewed claim by claim. Next: farm, hospital, laboratory.
   Every figure is demonstration data and the cards say so; the review
   counts are counted from the claims in story.ts. */

import { Check, X } from "lucide-react";
import { StageMark } from "../PlatformBits";
import { CHECKS, CLAIMS, DOG, FLAGGED, PACKAGE, PASSING, RATE, rupees } from "../story";
import { Dot, Line, Poly, Ring, arc, base, ground, man, polyOf, projector, through, top } from "./pf-marks";
import { vignettes } from "./pf-next";
import { PfNext, PfScene, PfStory } from "./pf-scene";
import { PfCard, PfRows, ShownHere } from "./pf-shared";

/* ── Hero: a round, drawn on the ward ───────────────────────────────── */
const V = man("ward");
const PV = projector(V);
const LEGS: [number, number][][] = [[[24, 37], [0, 37], [0, 17], [-12, 17]], [[-12, 17], [-12, 1], [-8, -9]], [[-8, -9], [0, -9], [0, -36]]];
const STOPS = [{ at: [-12, 17], name: "Vacant plot", time: "9:10", n: 3 }, { at: [-8, -9], name: "The banyan", time: "10:25", n: 3 }, { at: [0, -36], name: "Market street", time: "11:40", n: 2 }];
const BOUND = ground(V, [[-56, -66], [72, -66], [72, 68], [-56, 68]]);

export function CkHero() {
  return (
    <PfScene art="ward" eager ratio={[1.1, 0.98]} cardAt="br" sizes="(max-width: 960px) 200vw, 1500px"
      label="The painted ward, its boundary dashed. A route runs from the dog van through three stops, the vacant plot, the banyan and market street, each with its time."
      cams={[[1180, 840, 1500]]} camsPhone={[[1080, 820, 1250]]}
      layers={[<>
        <Poly pts={BOUND} tone="ink" />
        {LEGS.map((l, k) => <Line key={k} d={through(l.map(([x, y]) => PV(x, y)))} i={k} w="bold" />)}
        <Ring c={base(V, "van")} r={34} />
        {STOPS.map((s, k) => <Dot key={s.name} c={PV(s.at[0], s.at[1])} r={17} n={k + 1} i={k + 2} />)}
      </>]}
      pins={[{ at: top(V, "van", 20), text: "Team 2, from the van", tone: "pf" }, ...STOPS.map((s, k) => { const p = PV(s.at[0], s.at[1]); return { at: [p[0], p[1] - 24], text: `${s.time} ${s.name}`, i: k + 1 }; })]}
      card={
        <PfCard title="Vaccination round" sub="Team 2, Ward 12. 3 stops, 8 animals">
          <ul className="pf-list">{STOPS.map((s, k) => <li key={s.name}><span className="pf-n">{k + 1}</span><span>{s.name}</span><small>{s.time}, {s.n} animals</small></li>)}</ul>
          <p className="pf-card-foot"><span>Each stop closes with a photo and its place</span></p>
        </PfCard>
      } />
  );
}

/* ── What it does: four capabilities on the connected world ─────────── */
const W = man("world");
const VAN = base(W, "van");
const UNITS = ["d-vet-1", "d-vet-2", "d-river-1", "d-bridge-1", "d-village-1", "d-village-2", "d-market-1"];
const PROG = ground(W, [[-74, -112], [168, -112], [168, 124], [-74, 124]]);
const T1 = ["d-bridge-1", "d-village-2"], T2 = ["d-market-1"];
const CLAIM = CLAIMS.find((c) => c.ref === "ABC-0924")!;
const TRAIL: [string, string][] = [["30 Sep", "Package submitted"], ["30 Sep", `Eight checks run on ${CLAIMS.length} claims`], ["3 Oct", `${CLAIM.ref} returned, with a reason`], ["6 Oct", "Corrected and sent again"], ["7 Oct", `${CLAIM.ref} accepted`]];

export function CkStory() {
  return (
    <PfStory id="does" eyebrow="What it does" title="From a plan to a decision."
      lede="Four capabilities, the same for any programme, carry work from agreed terms to a signed decision."
      note={<ShownHere />}
      steps={[
        { name: "Plan", line: "Terms, rates and required evidence agreed once, then applied to every unit.", card: (
          <PfCard title="Programme terms" sub="Sterilisation and vaccination, one district">
            <PfRows rows={[["Unit", "One sterilisation"], ["Rate", rupees(RATE)], ["Evidence", "Photo, place, vet sign-off"], ["Accepted", "When every check passes", "ok"]]} />
          </PfCard>) },
        { name: "Coordinate", line: "Field teams assigned their stops, and each stop closed with evidence.", card: (
          <PfCard title="Today" sub="Two teams from the veterinary centre">
            <ul className="pf-list"><li><span className="pf-n">T1</span><span>The bridge, the village</span><small>2 stops</small></li><li><span className="pf-n">T2</span><span>Market street</span><small>1 stop</small></li></ul>
          </PfCard>) },
        { name: "Verify", line: "Every claim checked against its evidence before anyone pays for it.", card: (
          <PfCard title={<span className="sy-code">{CLAIM.ref}</span>} sub={`${CHECKS.length} checks on one claim`}>
            <ul className="pf-list ck-checks">{CHECKS.slice(0, 4).map((c, k) => <li key={c} className={k === 0 ? "is-warn" : undefined}>{k === 0 ? <X size={13} className="pf-warn" aria-hidden /> : <Check size={13} className="pf-ok" aria-hidden />}<span>{c}</span><small>{k === 0 ? "Release photo" : "Pass"}</small></li>)}</ul>
            <p className="pf-card-note"><b>{CHECKS.length - 1} of {CHECKS.length} pass.</b> It goes back to the centre with the reason.</p>
          </PfCard>) },
        { name: "Decide", line: "Accepted or returned by a named officer, with every step kept.", card: (
          <PfCard title="Decision trail" sub={`${PACKAGE.ref}, ${PACKAGE.period}`} tag={<StageMark stage="staging" />}>
            <ul className="pf-list">{TRAIL.map(([d, t], k) => <li key={k}><time>{d}</time><span>{t}</span></li>)}</ul>
            <p className="pf-card-note">Payment itself stays in the office&apos;s own system.</p>
          </PfCard>) },
      ]}
      scene={{
        art: "world", ratio: [1.28, 1.02], sizes: "(max-width: 960px) 220vw, 1600px", cardAt: "br",
        label: "The connected world, painted. Each capability adds a layer: the programme's area and its units, the teams' routes, the checked units, and the claims going to the government office.",
        cams: [[1560, 900, 2000], [1560, 960, 1500], [1500, 930, 1300], [1560, 820, 1100]],
        camsPhone: [[1500, 900, 1700], [1520, 960, 1300], [1420, 980, 1100], [1580, 800, 900]],
        layers: [
          <><Poly pts={PROG} tone="ink" />{UNITS.map((u, k) => <Dot key={u} c={base(W, u)} r={10} i={k} />)}</>,
          <>{[...T1, ...T2].map((u, k) => <Line key={u} d={arc(VAN, base(W, u), 0.18)} i={k} w="bold" tone={T2.includes(u) ? "ink" : "pf"} />)}<Ring c={VAN} r={30} /></>,
          <>{["d-vet-1", "d-bridge-1", "d-village-2"].map((u, k) => <Ring key={u} c={base(W, u)} r={28} tone="ok" fill i={k} />)}<Ring c={base(W, "d-market-1")} r={34} tone="flame" i={3} /></>,
          <><Poly pts={polyOf(W, "office")} dash={false} /><Line d={arc(base(W, "vetcentre"), base(W, "office"), 0.3)} /></>,
        ],
        pins: [
          { at: top(W, "vetcentre", 8), text: "Veterinary centre", tone: "name", l: 0 }, { at: top(W, "office", 10), text: "Government office", tone: "name", l: 0 },
          { at: [base(W, "d-village-2")[0], base(W, "d-village-2")[1] - 26], text: "Team 1", tone: "pf", l: 1 }, { at: [base(W, "d-market-1")[0], base(W, "d-market-1")[1] - 26], text: "Team 2", l: 1 },
          { at: [base(W, "d-market-1")[0], base(W, "d-market-1")[1] - 30], text: `${CLAIM.ref}: no release photo`, tone: "flame", l: 2 },
          { at: top(W, "officer", 12), text: "Programme officer", tone: "pf", l: 3 },
        ],
      }} />
  );
}

/* ── At work today: a month of claims, reviewed at the office ────────── */
const O = man("office");
export function CkToday() {
  const flagged = CLAIMS.filter((c) => c.issue);
  return (
    <PfScene art="office" ratio={[1.16, 1.02]} cardAt="br" className="ck-today"
      label="The government office, painted and outlined. A clerk inside reviews a month of sterilisation claims; the review lies on the painting as one card."
      cams={[[820, 560, 1200]]} camsPhone={[[760, 540, 1000]]}
      layers={[<><Poly pts={polyOf(O, "office")} /><Ring c={base(O, "clerk")} r={26} fill i={1} /></>]}
      pins={[{ at: top(O, "office", 30), text: "Ward office", tone: "name" }, { at: top(O, "clerk", 14), text: "Reviewing officer", tone: "pf" }]}
      card={
        <PfCard title={`Package ${PACKAGE.ref}`} sub={`${PACKAGE.period}, from the ${PACKAGE.from.toLowerCase()}`}>
          <PfRows rows={[["Claims", `${CLAIMS.length}`], ["Every check passes", `${PASSING}`, "ok"], ["To look at", `${FLAGGED}`, "warn"]]} />
          <ul className="pf-list">{flagged.map((c) => <li key={c.ref} className="is-warn"><span className="sy-code">{c.ref}</span><span>{c.issue}</span></li>)}</ul>
          <p className="pf-card-foot"><span>Animal <span className="sy-code">{DOG.id}</span> is on {CLAIM.ref}</span></p>
        </PfCard>
      } />
  );
}

/* ── Where it goes next ─────────────────────────────────────────────── */
export function CkNext() {
  return <PfNext items={vignettes({
    livestock: { tag: "Emerging", pin: "Vaccination rounds", line: "Herd vaccination rounds could be planned, assigned and verified the same way, farm by farm." },
    health: { tag: "Emerging", pin: "Field follow-ups", line: "Bite follow-ups and dose courses could be assigned, closed with evidence and reviewed." },
    research: { tag: "Research opportunity", pin: "Sample collection", line: "Field sample collection could run against a protocol, each sample checked before it counts." },
  })} />;
}

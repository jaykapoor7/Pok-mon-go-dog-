"use client";

/* Sangam's pictures. Every one is a painting with the data drawn on it.

   Hero: the connected world. A hospital register, a surgery register, a
   claim sheet and a field photo, each where it is kept, run to one
   animal by the bridge and become one record.
   What it does: the ward, four tabs. Ingest marks where each source is
   kept; Resolve throws a line between a register entry and a field
   record that may be the same animal; Link joins that animal to every
   place and institution that touched it; Govern shows the same record
   from the hospital's side.
   At work today: the birth control centre, with its paper register,
   read line by line, as the one card on the painting.
   Next: the farm, the hospital, the laboratory.

   Every figure is demonstration data and the cards say so. The register
   tally is counted from its lines. */

import { useRef, useState, type CSSProperties } from "react";
import { Check, Lock } from "lucide-react";
import { StageMark } from "../PlatformBits";
import { CLAIMS, DOG, RATE, rupees } from "../story";
import { Dot, Flow, Line, Poly, Ring, arc, at, base, man, polyOf, top } from "./pf-marks";
import { PfNext, PfScene, PfStory, useOnScreen, type NextItem } from "./pf-scene";
import { NEXT_NOTE, PfCard, PfRows, ShownHere } from "./pf-shared";

/* ── Hero: four sources, one record ─────────────────────────────────── */
const W = man("world");
const SUBJ = base(W, "d-bridge-1");
const SRC: { id: string; name: string; tip: [number, number] }[] = [
  { id: "hospital", name: "Hospital register", tip: top(W, "hospital", 12) },
  { id: "vetcentre", name: "Surgery register", tip: top(W, "vetcentre", 4) },
  { id: "office", name: "Claim sheet", tip: top(W, "office", 10) },
  { id: "market", name: "Field photo", tip: top(W, "market", 6) },
];
const HERO_CLAIM = CLAIMS[0];

export function SgHero() {
  const paths = SRC.map((s) => arc(base(W, s.id), SUBJ, s.id === "market" ? 0.16 : 0.24));
  return (
    <PfScene art="world" eager ratio={[1.1, 0.98]} zoomPhone={0.78} cardAt="br" sizes="(max-width: 960px) 200vw, 1500px"
      label="A painted city, its hospital, government office, veterinary centre and market street. A line runs from each to one animal by the bridge, where four sources join one record."
      cams={[[1720, 880, 1420]]}
      layers={[<>
        {SRC.map((s, k) => <Ring key={s.id} c={base(W, s.id)} r={30} i={k} />)}
        {paths.map((d, k) => <Line key={k} d={d} i={k} />)}
        {paths.map((d, k) => <Flow key={`f${k}`} d={d} i={k} />)}
        <Ring c={SUBJ} r={70} i={6} />
        <Ring c={SUBJ} r={26} i={7} fill />
      </>]}
      pins={[...SRC.map((s, k) => ({ at: s.tip, text: s.name, i: k })), { at: [SUBJ[0], SUBJ[1] - 30], text: HERO_CLAIM.animal, tone: "pf" as const, i: 5 }]}
      card={
        <PfCard title={<span className="sy-code">{HERO_CLAIM.animal}</span>} className="sg-rec" sub="One record, four sources">
          <PfRows rows={[
            ["Surgery register", "Sterilised 1 Sep"],
            ["Field photo", "Seen 3 Sep, 6:58 am"],
            ["Hospital register", "Bite report, to confirm", "warn"],
            ["Claim sheet", `${HERO_CLAIM.ref}, ${rupees(RATE)}`],
          ]} />
          <p className="pf-card-foot"><span>Each value names its source</span></p>
        </PfCard>
      } />
  );
}

/* ── What it does: four capabilities on the ward ────────────────────── */
const V = man("ward");
const DOGP = base(V, "d-banyan-1");
const LINKS: { id: string; name: string; when: string; who: string; tone?: "warn" }[] = [
  { id: "team-1", name: "Field visit", when: "28 Aug", who: "Field team" },
  { id: "hospital", name: "Bite report", when: "30 Aug", who: "Hospital", tone: "warn" },
  { id: "abc", name: "Sterilised", when: "2 Sep", who: "Birth control centre" },
  { id: "office", name: CLAIMS[3].ref, when: "30 Sep", who: "Ward office" },
];

export function SgStory() {
  const reg = top(V, "abc", 20), mid = [(base(V, "abc")[0] + DOGP[0]) / 2 + 60, (base(V, "abc")[1] + DOGP[1]) / 2];
  return (
    <PfStory id="does" eyebrow="What it does" title="One record from many sources."
      lede="Four capabilities, the same in any field, turn what institutions already keep into one governed record."
      note={<ShownHere />}
      steps={[
        { name: "Ingest", line: "Registers, spreadsheets, photos and lab exports come in as they are.", card: (
          <PfCard title="Read in" sub="Four sources, each as it is kept">
            <PfRows rows={[["Surgery register", "Paper, 214 lines"], ["Hospital register", "Paper, 38 lines"], ["Claim sheets", "Spreadsheet, 3 sheets"], ["Field photos", "Phone, 96 photos"]]} />
            <p className="pf-card-foot"><span>Every value keeps the line it came from</span></p>
          </PfCard>) },
        { name: "Resolve", line: "The same animal written down twice is recognised, and a person confirms it.", card: (
          <PfCard title="Suggested match" tag={<StageMark stage="research" />} sub="Register, line 3, and a field record, 28 Aug">
            <PfRows rows={[["Coat", <><Check size={12} className="pf-ok" aria-hidden />Brown, white chest</>, "ok"], ["Sex and age", <><Check size={12} className="pf-ok" aria-hidden />Female, adult</>, "ok"], ["Place", <><Check size={12} className="pf-ok" aria-hidden />The banyan</>, "ok"], ["Ear-notch photo", "Not in the register", "none"]]} />
            <p className="pf-card-note"><b>3 of 4 signals agree.</b> Nothing is joined until a coordinator decides. Merging by a person works today.</p>
          </PfCard>) },
        { name: "Link", line: "Animals, events, places and institutions join into one history.", card: (
          <PfCard title={<span className="sy-code">{DOG.id}</span>} sub="One history, four institutions">
            <ul className="pf-list">{LINKS.map((l) => <li key={l.id} className={l.tone ? "is-warn" : undefined}><time>{l.when}</time><span>{l.name}</span><small>{l.who}</small></li>)}</ul>
          </PfCard>) },
        { name: "Govern", line: "Each institution opens only what it is allowed to, and every value keeps its source.", card: (
          <PfCard title="Viewing as the hospital" sub="The same record, opened by one institution">
            <PfRows rows={[["Animal", "Dog, female, adult", "ok"], ["Rabies vaccine", `${DOG.vaccinated}`, "ok"], ["Bite report", "30 Aug, to confirm", "ok"], ["Where", "The banyan", "ok"], ["Field visit", <><Lock size={11} aria-hidden />Not open</>, "shut"], ["Claim", <><Lock size={11} aria-hidden />Not open</>, "shut"]]} />
            <p className="pf-card-foot"><span><b>4 of 6</b> fields open. The record does not change.</span></p>
          </PfCard>) },
      ]}
      scene={{
        art: "ward", ratio: [1.28, 1.02], zoomPhone: 0.74, sizes: "(max-width: 960px) 220vw, 1600px", cardAt: "br",
        label: "The painted ward. Each capability adds its own layer: the places where sources are kept, a suggested match, the links of one animal's history, and what the hospital may open.",
        cams: [[1240, 930, 1900], [1240, 980, 1150], [1200, 880, 1500], [1240, 860, 1750]],
        layers: [
          <>{["abc", "hospital", "office"].map((id, k) => <Poly key={id} pts={polyOf(V, id)} i={k} />)}<Ring c={base(V, "team-1")} r={34} i={3} /></>,
          <><Ring c={base(V, "abc")} r={40} /><Ring c={DOGP} r={30} i={1} /><Line d={arc(base(V, "abc"), DOGP, 0.32)} dash /></>,
          <>{LINKS.map((l, k) => <Line key={l.id} d={arc(DOGP, base(V, l.id), 0.22)} i={k} w="thin" />)}{LINKS.map((l, k) => <Dot key={`d${l.id}`} c={base(V, l.id)} r={11} i={k + 2} />)}<Ring c={DOGP} r={26} fill i={1} /></>,
          <><Poly pts={polyOf(V, "hospital")} dash={false} /><Poly pts={polyOf(V, "office")} tone="mute" i={1} /><Poly pts={polyOf(V, "abc")} tone="mute" i={2} /></>,
        ],
        pins: [
          { at: top(V, "abc", 30), text: "Surgery register", l: 0 }, { at: top(V, "hospital", 40), text: "Hospital register", l: 0 },
          { at: top(V, "office", 20), text: "Claim sheets", l: 0 }, { at: top(V, "team-1", 10), text: "Field photos", l: 0 },
          { at: [reg[0] - 120, reg[1] + 70], text: "Register, line 3", tone: "pf", l: 1, below: true }, { at: [DOGP[0], DOGP[1] - 26], text: "Field record, 28 Aug", tone: "pf", l: 1 }, { at: mid, text: "Same animal?", tone: "pf", l: 1, below: true },
          { at: [DOGP[0], DOGP[1] - 22], text: DOG.id, tone: "pf", l: 2 },
          { at: top(V, "hospital", 40), text: "Viewing as: the hospital", tone: "pf", l: 3 }, { at: top(V, "office", 20), text: <><Lock size={10} aria-hidden />Claims: closed</>, l: 3 },
        ],
      }} />
  );
}

/* ── At work today: the centre's own register, read in ──────────────── */
const C = man("centre");
type RLine = { d: string; tag: string | null; hand: string; vet: string | null };
const LINES: RLine[] = [
  { d: "1/9", tag: "7C2WFN", hand: "Brown F, banyan", vet: "Dr R." },
  { d: "1/9", tag: "M38KQT", hand: "Black M, tank bund", vet: "Dr R." },
  { d: "2/9", tag: null, hand: "Brown F, wh. chest", vet: "Dr R." },
  { d: "4/9", tag: "9T3HXA", hand: "Tan M, bus stand", vet: null },
  { d: "4/9", tag: "R5VJ8E", hand: "White F, temple", vet: "Dr S." },
  { d: "4/9", tag: "2HNP6C", hand: "Brown M, school gate", vet: "Dr S." },
  { d: "8/9", tag: "X6DQ4L", hand: "Black M, tank bund", vet: "Dr R." },
  { d: "9/9", tag: "F9B3Y?", hand: "Tan F, bus stand", vet: "Dr R." },
];
const linked = (l: RLine) => !!l.tag && !l.tag.includes("?");
const LINKED = LINES.filter(linked).length, WAITING = LINES.length - LINKED, GAPS = LINES.filter((l) => !l.vet).length;
const outcome = (l: RLine, n: number) => linked(l)
  ? <>Line {n + 1} joins <b className="sy-code">SP-D-{l.tag}</b>. The tag on the line names the animal.{l.vet ? "" : " Its signature is left as not recorded."}</>
  : l.tag ? <>Line {n + 1}: the tag cannot be read for certain. A coordinator checks it first.</>
    : <>Line {n + 1}: no tag is written. A coordinator links it or opens a new record.</>;

function Register() {
  const [n, setN] = useState(2);
  const ref = useRef<HTMLDivElement>(null);
  const seen = useOnScreen(ref, true);
  return (
    <div ref={ref} className={`sg-reg${seen ? " is-run" : ""}`}>
      <div className="sg-reg-paper">
        <p className="sg-reg-head"><span>Surgery register, Sept.</span><em className="pf-demo">Demo data</em></p>
        <ol aria-label="The register's lines. Choose one to see what it became.">
          {LINES.map((x, k) => (
            <li key={k} style={{ ["--i" as string]: k } as CSSProperties}>
              <button type="button" aria-pressed={n === k} onClick={() => setN(k)} aria-label={`Line ${k + 1}, ${x.hand}. ${linked(x) ? "Linked by its tag" : "Waiting for a coordinator"}.`}>
                <span>{x.d}</span><span>{x.hand}</span><span className="sg-reg-tag">{x.tag ?? ""}</span>
                <i className={`sg-reg-mark ${linked(x) ? "is-ok" : "is-wait"}`} aria-hidden>{linked(x) ? <Check size={10} strokeWidth={3.2} /> : "?"}</i>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <p className="sg-reg-out" aria-live="polite">{outcome(LINES[n], n)}</p>
      <p className="pf-card-foot"><span><b>{LINKED}</b> linked by tag</span><span><b>{WAITING}</b> wait for a person</span><span><b>{GAPS}</b> not recorded</span></p>
    </div>
  );
}

export function SgToday() {
  const yard = ["d-abc-1", "d-abc-2", "d-abc-3"];
  return (
    <PfScene art="centre" ratio={[1.16, 1.02]} zoomPhone={0.86} cardAt="br" className="sg-today"
      label="The animal birth control centre, painted. Its building is outlined and the dogs in its yard are ringed. Its paper surgery register lies on the painting, being read line by line."
      cams={[[700, 500, 1180]]}
      layers={[<><Poly pts={polyOf(C, "abc")} />{yard.map((d, k) => <Ring key={d} c={base(C, d)} r={30} i={k + 1} tone={at(C, d).tag ? "ok" : "pf"} fill={!!at(C, d).tag} />)}</>]}
      pins={[{ at: top(C, "abc", 70), text: "Animal birth control centre", tone: "name" }, { at: top(C, "vet", 12), text: "Surgery register, kept here", tone: "pf" }]}
      card={<Register />} />
  );
}

/* ── Where it goes next ─────────────────────────────────────────────── */
const F = man("farm"), L = man("lab");
const cows = ["cow-1", "cow-2", "cow-3", "cow-4", "cow-5", "calf"];
export function SgNext() {
  const items: NextItem[] = [
    { field: "Livestock", tag: "Emerging", art: "farm", cam: [640, 610, 1000], label: "The dairy farm, painted, with its herd ringed and the farm outlined.",
      line: "A herd register and a laboratory's results could resolve to the same animals, each value naming its source.",
      layer: <><Poly pts={polyOf(F, "farm-dairy")} />{cows.map((c, k) => <Ring key={c} c={base(F, c)} r={22} i={k + 1} />)}</>, pin: { at: top(F, "farm-dairy", 50), text: "Herd register" } },
    { field: "Public health", tag: "Emerging", art: "world", cam: [1500, 800, 640], label: "The district hospital and the veterinary centre, painted, with a cold-chain route drawn between them.",
      line: "Vaccine batches could be followed from store to clinic, with every temperature reading attached.",
      layer: <><Poly pts={polyOf(W, "hospital")} /><Line d={arc(base(W, "office"), base(W, "hospital"), 0.2)} /><Line d={arc(base(W, "hospital"), base(W, "vetcentre"), 0.25)} i={1} /><Dot c={base(W, "office")} r={9} /><Dot c={base(W, "vetcentre")} r={9} i={2} /></>,
      pin: { at: top(W, "hospital", 20), text: "Batch 0417" } },
    { field: "Research", tag: "Research opportunity", art: "lab", cam: [760, 560, 1300], label: "The research campus, painted, with three datasets drawn arriving at the laboratory.",
      line: "Datasets held by several institutions could be studied together, each under its owner's rules.",
      layer: <><Poly pts={polyOf(L, "lab")} />{[[180, 980], [1380, 960], [1360, 140]].map((p, k) => <Line key={k} d={arc(p, base(L, "lab"), 0.15)} i={k} />)}</>, pin: { at: top(L, "lab", 10), text: "Three datasets, one study" } },
  ];
  return (
    <>
      <PfNext items={items} />
      <p className="pf-foot">{NEXT_NOTE}</p>
    </>
  );
}

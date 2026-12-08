/* /platform: technology and architecture. The four platforms drawn on
   the foundation they share; the ontology, to open; each layer of the
   foundation with what runs today; and one change followed through all
   four. Names, lines and stages are read from platforms.ts. */

import Link from "next/link";
import { Glyph, StageMark } from "../PlatformBits";
import { FOUNDATION, PLATFORMS, type Stage } from "../platforms";
import { Ontology } from "./Ontology";
import { Btn, Close, Go, Hero, Page, Sec, Stands } from "./parts";

/* Where each layer of the foundation stands, and what of it runs now. Keyed by the names in FOUNDATION. */
const LAYER: Record<string, { stage: Stage; today: string }> = {
  "One ontology": { stage: "building", today: "The records exist in the database. The registry that defines them once, for all four platforms and for Kaju, is being built." },
  "Persistent identity": { stage: "building", today: "Today an animal keeps one identifier inside the organisation that records it. Recognising the same animal across organisations is research, and is not done." },
  "Events and history": { stage: "live", today: "Status changes, notes, follow-ups and reviews are kept with who made them and when. Corrections are added, not written over." },
  "Provenance": { stage: "live", today: "Imported, community-reported and operator-created records are labelled as such, down to the file and batch." },
  "Permissions": { stage: "live", today: "Row-level security in the database decides every read and write, by organisation and role." },
  "Authorised actions": { stage: "live", today: "Writes go through checked database functions and state machines. Kaju uses the same ones." },
};

const FLOW: [string, string, string][] = [
  ["Chakra", "Work is done", "A veterinarian records a sterilisation and signs it off."],
  ["Sangam", "It becomes a record", "An event is written with its source, linked to the animal, the place and the programme."],
  ["Drishti", "It can be seen", "The ward's count of recorded procedures changes. The public map shows the area, not the address."],
  ["Kaju", "The next step is prepared", "Kaju notices the release photograph is missing and drafts a note to the operator."],
  ["A person", "Someone decides", "A coordinator confirms the note. Nothing was sent before that."],
  ["Chakra", "The claim is checked", "The unit goes into the month's package, already checked against the contract."],
];

export function TechnologyPage() {
  return (
    <Page id="technology">
      <Hero name="Technology" title="Four platforms. One connected foundation." art="plate"
        lede="Junewell connects data, operations and artificial intelligence so institutions can understand the world and act on it. Sangam, Drishti, Chakra and Kaju are four ways of working on one record, not four products with four databases.">
        <Btn href="/demo">Book a demo</Btn><a href="#ontology" className="sy-btn is-line">Open the ontology</a>
      </Hero>

      <Sec n={2} name="Architecture" note="Four platforms, one foundation" tone="tint"
        title="Each platform reads and writes the same record."
        lede="The platforms differ in what they are for, not in what they know. A record made in one is the same record in the others, under the same permissions.">
        <div className="sy-stk">
          <ul className="sy-stk-pf">
            {PLATFORMS.map((p) => (
              <li key={p.id} data-pf={p.id}>
                <Link href={p.href}>
                  <Glyph id={p.id} size={34} />
                  <b>{p.name}</b>
                  <span className="sy-m">{p.role}</span>
                  <dl>
                    <div><dt>Takes</dt><dd>{p.with.takes}</dd></div>
                    <div><dt>Gives</dt><dd>{p.with.gives}</dd></div>
                  </dl>
                </Link>
              </li>
            ))}
          </ul>
          <div className="sy-stk-base">
            <p><span className="sy-m"><b>The shared foundation</b></span><span className="sy-m">Read by all four</span></p>
            <ol>{FOUNDATION.map(([t]) => <li key={t}><b>{t}</b><StageMark stage={LAYER[t]?.stage ?? "building"} /></li>)}</ol>
            <p className="sy-stk-host">Runs today on managed Postgres with row-level security, and a web application served over TLS. No separate copy of the data is kept for analysis or for AI.</p>
          </div>
        </div>
      </Sec>

      <Sec n={3} name="The ontology" note="Illustrative model" tone="night" id="ontology"
        title="One definition of the things a programme works with."
        lede="An ontology names the kinds of thing in the record, how they relate, and what may be done to each. Thirteen types cover the first domain. Choose one, or follow a link to the type at its other end.">
        <Ontology />
        <Stands stage="building">The records these types describe are in the product now. The ontology itself, one registry that the four platforms and Kaju all read, is in development. Until it ships, the same rules are held in the database and in each application.</Stands>
      </Sec>

      <Sec n={4} name="The foundation" note="Layer by layer"
        title="Six properties every record has, whichever platform made it."
        lede="This is the architecture the platforms are built toward. Four of the six layers run today. Where a layer is not finished, it is marked, with what does run.">
        <ul className="sy-pg-caps">
          {FOUNDATION.map(([t, x]) => (
            <li key={t}>
              <b>{t}</b>
              <span>{x} <span style={{ display: "block", marginTop: 6, color: "var(--sy-ink-3)" }}>{LAYER[t]?.today}</span></span>
              <span className="sy-pg-caps-at"><StageMark stage={LAYER[t]?.stage ?? "building"} /></span>
            </li>
          ))}
        </ul>
      </Sec>

      <Sec n={5} name="One change" note="Illustrative" tone="tint"
        title="Work becomes data. Data becomes intelligence. Intelligence becomes work."
        lede="Follow a single sterilisation through the platforms. Nothing is copied from one system to another, because there is only one.">
        <ol className="sy-chain" aria-label="One change, followed through the four platforms">
          {FLOW.map(([who, t, d], i) => <li key={t}><span className="sy-m"><b>{i + 1}</b> {who}</span><b>{t}</b><span>{d}</span></li>)}
        </ol>
        <p className="sy-data-more"><Go href="/data-governance">Data governance and security</Go><Go href="/developers">For developers</Go><Go href="/platforms/sangam">Sangam, where the record lives</Go></p>
      </Sec>

      <Close n={6} title="Start with one programme."
        lede="Animal health, rabies and municipal programmes are the first domain built on this foundation. The foundation itself is general, and the next domain starts from it.">
        <Btn href="/demo">Book a demo</Btn><Btn href="/data-governance" line>Who owns the record</Btn>
      </Close>
    </Page>
  );
}

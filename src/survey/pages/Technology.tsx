/* /platform: technology and architecture. Four platforms are four ways
   of working on one record. The page draws the foundation under the
   painted ward, lets a visitor point at the architecture, walk the
   ontology (read from the product's own registry), follow one change
   round all four platforms, and see how it runs today. Names, lines and
   stages come from platforms.ts and the registry. */

import { ONTOLOGY } from "@/lib/ontology/registry";
import { FxCta, FxDark, FxHero, FxPage, FxPlatforms, FxPoints, FxSec, Btn, Go, Wrap } from "../fx/parts";
import { Reveal } from "../fx/Reveal";
import { Ontology, type OgType } from "./Ontology";
import { TcArch } from "./tc-arch";
import { TcHero } from "./tc-hero";
import { TcLoop } from "./tc-loop";
import "./tc.css";

const TYPES: OgType[] = ONTOLOGY.map((t) => ({
  id: t.id, name: t.name, plural: t.plural, means: t.means, provenance: t.provenance, access: t.access,
  props: [...new Set(t.sources.flatMap((s) => s.props.map((p) => p.label)))].slice(0, 9),
  links: t.links.map((l) => ({ to: l.to, label: l.label })),
}));

/* How it runs today, drawn: one path from a person to the one database, and nothing beside it. */
function Runs() {
  return (
    <Reveal className="tc-run">
      <div className="tc-run-row">
        <div className="tc-run-box"><b>A person</b><span>Browser or phone, signed in by emailed code</span></div>
        <i className="tc-run-wire" aria-hidden><em>TLS</em></i>
        <div className="tc-run-box"><b>Web application</b><span>The four platforms, and Kaju inside them</span></div>
        <i className="tc-run-wire" aria-hidden><em>The person&apos;s own session</em></i>
        <div className="tc-run-box is-db"><b>Managed Postgres</b><span>Row-level security decides every read and write</span>
          <ul aria-hidden><li /><li /><li /></ul>
        </div>
      </div>
      <p className="tc-run-none"><i aria-hidden />No second copy of the data is kept for analysis or for AI.</p>
    </Reveal>
  );
}

export function TechnologyPage() {
  return (
    <FxPage id="technology">
      <FxHero name="Technology" eyebrow="Technology and architecture"
        title="Four platforms. One foundation."
        lede="Sangam, Drishti, Chakra and Kaju are four ways of working on one record. Data, operations and AI share the same identity, history and permissions, so nothing is copied and nothing drifts."
        actions={<><Btn href="/demo">Book a demo</Btn><a href="#ontology" className="sy-btn is-line">Walk the ontology</a></>}
        visual={<TcHero />} />

      <FxSec name="Architecture" tone="tint" eyebrow="Architecture" title="Every platform stands on the same six layers."
        lede="The platforms differ in what they are for, not in what they know. Point at one to see what it leans on. Point at a layer to see what runs today.">
        <Wrap><TcArch /></Wrap>
      </FxSec>

      <FxSec name="The ontology" tone="night" id="ontology" eyebrow="The ontology" title="Thirteen kinds of thing. One definition of each."
        lede="An ontology names what is in the record, how it connects, and who may read it. Choose a type, then follow a link to the type at its other end.">
        <Wrap>
          <Ontology types={TYPES} />
          <p className="fx-cap tc-og-cap"><span>Read from the product&apos;s registry</span><span>Records: live. One registry for all four platforms: in development</span></p>
        </Wrap>
      </FxSec>

      <FxSec name="One change" eyebrow="One change travels" title="Work becomes data. Data becomes intelligence. Intelligence becomes work."
        lede="Follow a single sterilisation round the platforms and back. Watch the record gain a line at every stop."
        more={<><Go href="/platforms/sangam">Sangam, where the record lives</Go><Go href="/developers">Build on the record</Go></>}>
        <Wrap><TcLoop /></Wrap>
      </FxSec>

      <FxDark name="How it runs" eyebrow="How it runs today" title="One database. One set of rules."
        lede="Junewell runs on managed Postgres with row-level security, behind a web application served over TLS. People, exports and AI all reach the record the same way."
        more={<><Btn href="/data-governance" night line>Data governance and security</Btn><Btn href="/developers" night line>For developers</Btn></>}>
        <Runs />
        <FxPoints cols={4} items={[
          ["Checked in the database", "Permission is decided by organisation and role on every read and write. Hiding a button is never the guard."],
          ["Writes go through actions", "Changes pass through checked database functions and state machines. Kaju uses the same ones."],
          ["Four layers of six run today", "Events, provenance, permissions and authorised actions are live on real records."],
          ["Two are still being built", "The shared ontology registry is in development. Recognising one animal across organisations is research."],
        ]} />
      </FxDark>

      <FxSec name="The platforms" eyebrow="Go deeper" title="Four ways to work on one record." center>
        <FxPlatforms />
      </FxSec>

      <FxCta title="Start with one programme." lede="Animal health, rabies prevention and municipal programmes are the first domain on this foundation. The foundation itself is general.">
        <Btn href="/demo">Book a demo</Btn><Btn href="/data-governance" line>Who owns the record</Btn>
      </FxCta>
    </FxPage>
  );
}

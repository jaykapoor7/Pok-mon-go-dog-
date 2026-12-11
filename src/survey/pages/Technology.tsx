/* /platform: the architecture. The four platforms drawn as layers over
   one place, each named with its role; the record model they share, read
   from the product's ontology registry; and the controls that are
   enforced in the database. Each platform's capabilities are on its own
   page, and ownership is stated on /data-governance. */

import { ONTOLOGY } from "@/lib/ontology/registry";
import { Btn, FxCta, FxPage, Go } from "../fx/parts";
import { Rows, Sec } from "./cw";
import { TcStack } from "./tc-stack";
import "./tc.css";

const names = (ids: string[]) => ids.map((id) => ONTOLOGY.find((t) => t.id === id)?.name.toLowerCase()).filter(Boolean).join(", ");

export function TechnologyPage() {
  return (
    <FxPage id="technology">
      <div className="cw-page">
        <TcStack />

        <Sec name="Record model" id="ontology" eyebrow="Record model" title="One registry of object types" wide
          lede={`The ontology registry defines ${ONTOLOGY.length} object types with their properties, links and read rules. A new type or link is added in the registry and appears in every application that reads it.`}
          more={<Go href="/platforms/sangam">Browse the registry on the Sangam page</Go>}>
          <Rows cols={4} className="tc-gov" items={[
            { name: "Subjects and places", line: `The things a programme works with and where they are: ${names(["animal", "organisation", "location", "user"])}.` },
            { name: "Events", line: `What was done, with a time and an author: ${names(["event", "procedure", "vaccination"])}. Events are appended and earlier ones stay readable.` },
            { name: "Evidence", line: `Photographs, documents and datasets attached to the event or subject they support: ${names(["evidence", "dataset"])}.` },
            { name: "Agreements and decisions", line: `The terms work is done under and the review of that work: ${names(["programme", "contract", "claim", "verification"])}.` },
          ]} />
        </Sec>

        <Sec name="Controls" id="controls" tone="tint" eyebrow="Controls" title="Controls enforced in the database" wide
          lede="Access rules live in Postgres with the data, so an export, an embedded map and an AI query are bound by the same policy as a screen in the application."
          more={<><Go href="/data-governance">Data governance and security</Go><Go href="/developers">Developers</Go></>}>
          <Rows cols={4} className="tc-gov" items={[
            { name: "Permissions", line: "Row-level security evaluates organisation and role on every read and write." },
            { name: "Provenance", line: "Each value stores the register, person or device it came from, and imported rows keep their batch." },
            { name: "Audit history", line: "Changes are written to an audit log with the author and time of each one." },
            { name: "Authorised actions", line: "Changes go through checked actions with defined state transitions. Kaju uses the same actions and waits for a person to confirm." },
          ]} />
        </Sec>

        <FxCta title="See the architecture on one programme" lede="A demo follows a single record from field capture to a map, a review decision and a Kaju answer.">
          <Btn href="/demo">Request a demo</Btn><Btn href="/roadmap" line>Product roadmap</Btn>
        </FxCta>
      </div>
    </FxPage>
  );
}

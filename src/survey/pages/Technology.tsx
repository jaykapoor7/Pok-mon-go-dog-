/* /platform: the architecture. Four platforms lifted off one painted
   place, then the ontology shown on the ward, then governance in four
   hairline rows, then developers in one line. Names, lines and stages
   come from platforms.ts; the ward's records from story.ts. */

import { Btn, FxCta, FxPage, Go } from "../fx/parts";
import { Rows, Sec } from "./cw";
import { TcOntology } from "./tc-ontology";
import { TcStack } from "./tc-stack";
import "./tc.css";

export function TechnologyPage() {
  return (
    <FxPage id="technology">
      <div className="cw-page">
        <TcStack />

        <TcOntology />

        <Sec name="Governance" eyebrow="Governance" title="Governed where the data lives."
          lede="The institution that records the data owns it, and the rules are checked in the database for everyone."
          more={<Go href="/data-governance">Data governance and security</Go>}>
          <Rows cols={4} className="tc-gov" items={[
            { name: "Permissions", line: "Row-level security decides every read and write, by organisation and role." },
            { name: "Provenance", line: "Every value keeps the register, person or device it came from." },
            { name: "History", line: "Changes are added, never written over, with a name and a time." },
            { name: "Kaju, under the same rules", line: "AI reads with the asker's permissions and changes nothing until a person confirms." },
          ]} />
          <p className="tc-dev"><b>Developers</b><span>Take the record out as open files today. Governed APIs are in development.</span><Go href="/developers">Build on the record</Go></p>
        </Sec>

        <FxCta title="Start with one programme." lede="Animal health is the first domain on this foundation. The foundation itself is general.">
          <Btn href="/demo">Request a demo</Btn><Btn href="/contact" line>Talk to us</Btn>
        </FxCta>
      </div>
    </FxPage>
  );
}

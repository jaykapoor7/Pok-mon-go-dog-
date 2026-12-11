/* /developers. What a developer can use today: file exports in seven
   formats, register imports, an open dataset, an embed and research
   access, all read under the signed-in person's permissions. There is
   no public API; that is said once, in the hero, with the roadmap link.
   File shapes follow src/lib/files. */

import { FxCta, FxHero, FxPage, FxPoints, FxSec, Btn, Go, Wrap } from "../fx/parts";
import { Availability } from "./ap-kit";
import { DvFiles } from "./dv-files";
import { DvRoles } from "./dv-roles";
import "./dv.css";

const FORMATS = ["PDF", "DOCX", "XLSX", "CSV", "PPTX", "GeoJSON", "KML"];

export function DevelopersPage() {
  return (
    <FxPage id="developers" pf="sangam">
      <FxHero name="Developers" eyebrow="Developers"
        title="Data access for developers"
        lede={<>Records leave Junewell as files in seven open formats, each written from the rows the signed-in person may read and carrying the source of its values. <Availability>There is no public API today, and the application&apos;s own endpoints are internal and can change.</Availability></>}
        actions={<><a href="#today" className="sy-btn is-ink">Exports and imports</a><Btn href="/platform" line>Platform architecture</Btn></>}
        visual={<DvFiles />} />

      <FxSec name="Exports and imports" id="today" tone="tint" eyebrow="Available now" title="Exports, imports, the open dataset and the embed"
        more={<><Go href="/research/catalogue">Dataset catalogue</Go><Go href="/docs">Product guide</Go></>}>
        <Wrap>
          <ul className="dv-fmt" aria-label="Export formats">{FORMATS.map((f) => <li key={f}>{f}</li>)}</ul>
          <FxPoints cols={4} items={[
            ["File export", "Reports and registers are written as PDF, DOCX, XLSX, CSV and PPTX, and located records as GeoJSON and KML. A record with an unknown status is exported as unknown."],
            ["Register import", "Excel and CSV registers pass through a staged import that matches rows to entities already on record and labels each row with its file and batch."],
            ["Open dataset", "Survey results that an organisation chooses to publish are available as an aggregate CSV with a citation line and without personal data or exact coordinates."],
            ["Embed and research access", <>An organisation can place a public widget of its recorded work, by rounded area, on its own site. Researchers request extracts through the catalogue. <Go href="/research/access">Request access</Go></>],
          ]} />
        </Wrap>
      </FxSec>

      <FxSec name="Permissions" eyebrow="Permissions" title="Permissions applied to every export"
        lede="Postgres row-level security checks each read against the reader's organisation and role, so the same export contains different fields for an operator, a reviewing office, an approved researcher and the public."
        side={<DvRoles />}
        more={<Go href="/data-governance">Data governance and security</Go>} />

      <FxCta title="Tell us which system you need to connect" lede="Name the system and the records it needs, because integration requests decide the order in which the API is built.">
        <Btn href="/contact?subject=Integration%20and%20data%20access">Write to us</Btn><Btn href="/roadmap" line>Product roadmap</Btn>
      </FxCta>
    </FxPage>
  );
}

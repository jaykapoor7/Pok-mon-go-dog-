/* /developers. Build on the same record the platforms use. The page is
   exact about what exists: governed file exports, register imports, an
   open dataset, an embed and research access run today; governed APIs,
   event delivery and the ontology registry are in development, and
   there is no public API, key, webhook or SDK. That is said once, under
   the opening, and summed up in the dark card. Everything drawn as an
   API is marked as a design preview. Types and fields are read from the
   product's ontology registry; file shapes follow src/lib/files. */

import { ONTOLOGY } from "@/lib/ontology/registry";
import { Crop, FxCta, FxDark, FxHero, FxPage, FxPoints, FxSec, Btn, Go, Wrap } from "../fx/parts";
import { platform } from "../platforms";
import { DvExplorer, type DvType } from "./dv-explorer";
import { DvFiles } from "./dv-files";
import { DvHero } from "./dv-hero";
import { DvRoles } from "./dv-roles";
import { DvStream } from "./dv-stream";
import "./dv.css";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
const path = (t: { plural: string }) => t.plural.toLowerCase().replace(/\s+/g, "-");
const KIND: Record<string, string> = { text: "text", date: "date", datetime: "datetime", number: "number", status: "status", code: "code", bool: "true | false", money: "amount", list: "list" };
const TYPES: DvType[] = ONTOLOGY.map((t) => {
  const seen = new Set<string>();
  const fields = t.sources.flatMap((s) => s.props).filter((p) => { const k = slug(p.label); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 8).map((p) => ({ key: slug(p.label), kind: KIND[p.kind ?? "text"] }));
  const links = t.links.filter((l, i, a) => l.to !== t.id && a.findIndex((x) => x.to === l.to) === i).map((l) => ({ path: path(ONTOLOGY.find((x) => x.id === l.to)!), label: l.label }));
  return { id: t.id, name: t.name, path: path(t), means: t.means, fields, links, access: t.access };
});

const FORMATS = ["PDF", "DOCX", "XLSX", "CSV", "PPTX", "GeoJSON", "KML"];
const AHEAD = ["Data Exchange and Governed APIs", "Ontology Manager", "Data Pipelines", "Record Explorer"].map((n) => platform("sangam").apps.find((a) => a.name === n)!);

export function DevelopersPage() {
  return (
    <FxPage id="developers" pf="sangam">
      <FxHero name="Developers" eyebrow="Developers"
        title="Build on the record the platforms use."
        lede="Animals, places, programmes and claims as one governed record, with the source of every value and the permissions of whoever is asking. Take it out as open files today. Governed APIs are being built."
        actions={<><a href="#today" className="sy-btn is-ink">What works today</a><a href="#explore" className="sy-btn is-line">Explore the record</a></>}
        visual={<DvHero />} />

      <div className="dv-early" role="note">
        <div className="sy-wrap">
          <span className="sy-st is-ahead">Early</span>
          <p><b>There is no public API yet.</b> Requests on this page preview the governed API that is in development, and are marked as previews. Exports, imports, the open dataset and the embed run on real records today.</p>
        </div>
      </div>

      <FxSec name="Available today" id="today" eyebrow="Works today" title="Every record leaves in an open format."
        lede="Reports and registers export with their source attached, built from what the signed-in person may read and nothing else. Open a file to see its shape."
        more={<><Go href="/research/catalogue">The dataset catalogue</Go><Go href="/docs">Product guide</Go></>}>
        <Wrap>
          <DvFiles />
          <ul className="dv-fmt" aria-label="Export formats">{FORMATS.map((f) => <li key={f}>{f}</li>)}</ul>
          <FxPoints cols={3} items={[
            ["Bring registers in", "Excel and CSV registers are read in, matched to animals already on record, and labelled with their file and batch."],
            ["Embed your own work", "A public widget of an organisation's recorded work, by rounded area, to place on its own site."],
            ["Request data for research", <>Partner records are released for a stated purpose only when the organisation that recorded them approves. <Go href="/research/access">Request access</Go></>],
          ]} />
        </Wrap>
      </FxSec>

      <FxSec name="The record" id="explore" tone="tint" eyebrow="The record" title="Thirteen object types. One way to ask for each."
        lede="The ontology that the platforms share is the contract an integration would read. Choose a type to see its fields, its links and who may read it.">
        <Wrap><DvExplorer types={TYPES} /></Wrap>
      </FxSec>

      <FxSec name="Permissions" eyebrow="Governed access" title="The reader decides the response."
        lede="Access is checked in the database on every read, by organisation and role. An export, a research extract and an answer from Kaju can never show more than the person asking may open."
        side={<DvRoles />}
        more={<Go href="/data-governance">Data governance and security</Go>} />

      <FxSec name="Events" tone="tint" eyebrow="Events" title="Every action is already an event."
        lede="Sign-offs, evidence, claims and decisions are written in order, with who made them. Delivering that stream to a system of your own is in development: nothing is pushed anywhere today.">
        <Wrap><DvStream source={<Crop art="centre" focus={[0.47, 0.42]} zoom={2.1} ratio="4 / 3" />} /></Wrap>
      </FxSec>

      <FxDark name="What exists" eyebrow="Where it stands" title="Exactly what you can plan against."
        lede="Stages are stated the way the rest of the site states them. Nothing in development has a date, and none of it should be planned against until its stage changes here."
        more={<><Btn href="/platform" night line>Technology and architecture</Btn><Btn href="/platforms/sangam" night line>Sangam</Btn></>}>
        <div className="dv-stand">
          <div className="is-live"><p><i aria-hidden />Live</p><ul>{["File exports in seven formats", "Register imports from Excel and CSV", "Published survey dataset, open CSV", "Organisation embed", "Research access requests"].map((x) => <li key={x}><b>{x}</b></li>)}</ul></div>
          <div className="is-building"><p><i aria-hidden />In development</p><ul>{AHEAD.map((a) => <li key={a.name}><b>{a.name}</b><span>{a.line}</span></li>)}</ul></div>
          <div className="is-none"><p><i aria-hidden />Not available</p><ul>
            <li><b>Public API and API keys</b><span>The application&apos;s own endpoints are internal and can change without notice.</span></li>
            <li><b>Webhooks and SDK</b><span>Nothing is pushed to other systems. A WhatsApp intake channel is built and not connected.</span></li>
            <li><b>Government system integration</b><span>None is connected. One would be built only at a department&apos;s request.</span></li>
          </ul></div>
        </div>
      </FxDark>

      <FxCta title="Tell us what you need to connect." lede="Say which system and which records. It shapes what is built first.">
        <Btn href="/contact?subject=Integration%20and%20data%20access">Write to us</Btn><Btn href="/platform" line>See the architecture</Btn>
      </FxCta>
    </FxPage>
  );
}

/* /developers: the developer landing page. It says what can be taken out
   of Junewell today (file exports, a published dataset, an embed, approved
   extracts), shows the real shape of those files, and names what is in
   development (governed APIs) without describing it as available.

   The file shapes below follow the code that writes them:
   src/lib/files/native.ts (CSV preamble, GeoJSON features),
   src/lib/files/reports.ts (columns), src/sp4/research/server.ts
   (published survey columns). Values are placeholders and marked so. */

import { Btn, Caps, Close, Facts, Go, Hero, Page, Sec, Stands, app, type Cap } from "./parts";

const FORMATS = ["PDF", "DOCX", "XLSX", "CSV", "PPTX", "GeoJSON", "KML"];

function Csv() {
  return (
    <div className="sy-cd" role="group" aria-label="The shape of a CSV export, with placeholder values">
      <div className="sy-cd-top"><b>open-cases.csv</b><span className="sy-st is-demo">Placeholder values</span></div>
      <pre tabIndex={0}>{[
        <i key="1">Junewell | Open cases | Your organisation{"\n"}</i>,
        <i key="2">Generated 8 December 2026, 10:42 am from Junewell records{"\n"}</i>,
        "\n",
        <b key="3">Case,Title,Place,Status,Opened,Assigned to{"\n"}</b>,
        "C-1067,Limping near the tank,Tank road,open,2026-12-02,Unassigned\n",
        "C-1071,Post-operative check,Ward 12,open,2026-12-05,A. Coordinator\n",
      ]}</pre>
      <p className="sy-cd-note">Two lines say what the file is and when it was made. The header row follows a blank line.</p>
    </div>
  );
}

const Q = (v: string) => `"${v}"`;
const K = (v: string, n = 0) => <u key={`${v}${n}`}>{Q(v)}</u>;

function Geo() {
  return (
    <div className="sy-cd" role="group" aria-label="The shape of a GeoJSON export, with placeholder values">
      <div className="sy-cd-top"><b>animals.geojson</b><span className="sy-st is-demo">Placeholder values</span></div>
      <pre tabIndex={0}>{[
        "{\n ", K("type"), ": ", <b key="b">{Q("FeatureCollection")}</b>, ",\n ",
        K("name"), `: ${Q("Animals")},\n `,
        K("features"), ": [{\n  ",
        K("type", 1), `: ${Q("Feature")},\n  `,
        K("geometry"), `: { ${Q("type")}: ${Q("Point")}, ${Q("coordinates")}: [`, <i key="g">lng, lat</i>, "] },\n  ",
        K("properties"), ": {\n",
        `   ${Q("name")}: ${Q("SP-D-4K7M2Q")},\n`,
        `   ${Q("sterilisation")}: ${Q("sterilised")},\n`,
        `   ${Q("vaccination")}: `, <b key="i">{Q("unknown")}</b>, "\n  }\n }]\n}\n",
      ]}</pre>
      <p className="sy-cd-note">Only records with real coordinates are written. An unknown status is exported as unknown, never as a negative.</p>
    </div>
  );
}

function Survey() {
  return (
    <div className="sy-cd" role="group" aria-label="The published survey dataset, its citation line and its columns">
      <div className="sy-cd-top"><b>published-surveys.csv</b><span className="sy-st is-live on-night">Open</span></div>
      <pre tabIndex={0}>{[
        <i key="1"># Junewell published survey results. Retrieved 2026-12-08. Cite as: …{"\n"}</i>,
        <b key="2">survey_id,organisation,city,state,survey,method,area,{"\n"}starts_on,ends_on,animals,sterilised,not_sterilised,{"\n"}sterilisation_unknown,vaccinated,not_vaccinated,{"\n"}vaccination_unknown,sterilised_pct_of_checked,{"\n"}vaccinated_pct_of_checked,observations,collectors,published_at{"\n"}</b>,
      ]}</pre>
      <p className="sy-cd-note">Aggregate rows only, with no personal data and no exact coordinates. Proportions are of animals checked, not of the population. The file has no rows until an organisation chooses to publish a survey.</p>
    </div>
  );
}

const TODAY: Cap[] = [
  { name: "File exports", stage: "live", pf: "sangam", line: "Reports and registers leave as PDF, DOCX, XLSX, CSV, PPTX, GeoJSON or KML, built from the signed-in person's own records." },
  { name: "Register imports", stage: "live", pf: "sangam", line: "Excel and CSV registers are read in, matched to animals already on record, and labelled with their file and batch." },
  { name: "Published survey dataset", stage: "live", pf: "sangam", line: "One open CSV of aggregate survey results, with a citation line. Published only when the surveying organisation chooses." },
  { name: "Organisation embed", stage: "live", pf: "drishti", line: "A public widget of an organisation's recorded work, by rounded area, to place on its own site." },
  { name: "Research access requests", stage: "live", pf: "sangam", line: "Partner records can be requested for research, with a stated purpose. Nothing is released unless the organisation that recorded them approves." },
];

const NOT: [string, string][] = [
  ["No public API", "There is no versioned, documented API for third parties, and no API keys are issued. The application's own endpoints are internal and can change without notice."],
  ["No webhooks or SDK", "Nothing is pushed to other systems, and there is no client library. A WhatsApp intake channel is built and not connected."],
  ["No government integration", "No municipal or state system is connected. One would be built only at a department's request."],
];

export function DevelopersPage() {
  return (
    <Page id="developers">
      <Hero name="Developers" aside={<Csv />}
        title="What you can take out today, and what is being built."
        lede="Junewell has no public API yet. What exists is plainer and already useful: governed file exports in open formats, an open dataset, and an embed. Governed APIs are in development, and this page will say when that changes.">
        <a href="#today" className="sy-btn is-ink">What exists today</a><a href="#ahead" className="sy-btn is-line">What is in development</a>
      </Hero>

      <Sec n={2} name="Available today" note="Runs on real records" id="today"
        title="Five ways records come in and go out."
        lede="Each one runs under the same permissions as the application. An export contains what the person downloading it may read, and nothing else.">
        <Caps items={TODAY} />
        <p className="sy-data-more"><Go href="/research/catalogue">The dataset catalogue</Go><Go href="/docs">Product guide</Go></p>
      </Sec>

      <Sec n={3} name="Data formats" note="As the code writes them" tone="night"
        title="Open formats, with the source attached."
        lede="A file from Junewell says what it is. Spreadsheets open on an About sheet. A CSV begins with two lines naming the report and when it was generated. Map files carry only records that have real coordinates.">
        <ul className="sy-pg-fmt" aria-label="Export formats" style={{ marginBottom: 22 }}>{FORMATS.map((f) => <li key={f} style={{ background: "transparent", borderColor: "var(--sy-on-night-line)" }}>{f}</li>)}</ul>
        <div className="sy-pg-split is-even"><Geo /><Survey /></div>
      </Sec>

      <Sec n={4} name="Governed access" title="One set of rules for people, for exports and for AI."
        lede="Access is decided in the database, by organisation and role, on every read. That is why an export, a research extract and an answer from Kaju can never show more than the person asking is allowed to open.">
        <Facts items={[
          ["By session, not by key", "Exports and tools run as the signed-in person. There are no shared service credentials to leak or over-share."],
          ["Owner decides release", <>Partner records are released to a researcher only when the organisation that recorded them approves. <Go href="/research/access" small>Request access</Go></>],
          ["Public means rounded", "Anything public shows an area, never an exact location, and never a reporter's identity."],
        ]} />
      </Sec>

      <Sec n={5} name="In development" note="Not available yet" tone="tint" id="ahead"
        title="Governed APIs are being built. They do not exist yet."
        lede="The applications below are in development in Sangam. None has a date, and none should be planned against until its stage changes here.">
        <Caps items={[app("sangam", "Data Exchange and Governed APIs"), app("sangam", "Ontology Manager"), app("sangam", "Data Pipelines"), app("sangam", "Record Explorer")]} />
        <Stands stage="building">The intended shape: records delivered to another system under a contract and the recording organisation&apos;s permission, described by the shared ontology, with every delivery logged. This is a direction, not a specification.</Stands>
        <ul className="sy-pg-not" style={{ marginTop: "clamp(30px, 4vw, 52px)" }}>{NOT.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ul>
      </Sec>

      <Close n={6} title="Tell us what you need to connect."
        lede="If your institution needs records delivered to a system of its own, say which system and which records. It shapes what is built first.">
        <Btn href="/contact?subject=Integration%20and%20data%20access">Write to us</Btn><Btn href="/platform" line>Technology and architecture</Btn>
      </Close>
    </Page>
  );
}

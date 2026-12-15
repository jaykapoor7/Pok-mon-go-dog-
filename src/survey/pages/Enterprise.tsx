/* /solutions/enterprise. For an organisation whose work spans several
   sites, teams and contractors. Junewell has no enterprise customers,
   and the page says so once, in the design-partner section. The hero is
   a work-order list on sample data; then what can be connected today,
   how roles, audit and export work, and how a first engagement is
   scoped. */

import { Btn, FxCta, FxDark, FxHero, FxPage, FxPoints, FxSec, FxWindow, Go, Wrap } from "../fx/parts";
import { Availability } from "./avail";
import { EnControl } from "./en-control";
import { EnScope } from "./en-scope";
import "../platform/pf-ui.css";
import "./en.css";

type Row = [id: string, site: string, task: string, due: string, state: "open" | "returned" | "accepted", note: string];
const ORDERS: Row[] = [
  ["WO-1042", "Site B", "Inspect pump P-07", "3 Sep", "returned", "Returned: photograph missing"],
  ["WO-1041", "Depot", "Monthly fire-safety check", "5 Sep", "accepted", "Verified by site manager"],
  ["WO-1039", "Site A", "Replace filter, line 2", "6 Sep", "open", "With contractor"],
  ["WO-1038", "Site B", "Inspect pump P-07", "28 Aug", "open", "Overdue, with field team"],
  ["WO-1036", "Site A", "Calibrate scale 4", "9 Sep", "accepted", "Verified by site manager"],
];

function Orders() {
  return (
    <FxWindow title="Work orders, all sites" tag="Sample data" className="pfu en-win">
      <table className="pfu-q">
        <thead><tr><th scope="col">Order</th><th scope="col">Site</th><th scope="col">Due</th><th scope="col">Status</th></tr></thead>
        <tbody>
          {ORDERS.map(([id, site, task, due, state, note]) => (
            <tr key={id} className={`is-${state}`}>
              <th scope="row">{id}<small>{task}</small></th><td>{site}</td><td>{due}</td><td><i aria-hidden />{note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </FxWindow>
  );
}

export function EnterprisePage() {
  return (
    <FxPage id="enterprise">
      <FxHero name="Enterprise" eyebrow="Enterprise"
        title="Junewell for multi-site operations"
        lede="An operations team records inspections, work orders and contractor work against the sites and assets they concern, with the photograph, location and sign-off each task requires. Managers review the same records by site, and auditors read them with their history."
        actions={<><Btn href="#design-partner">Become a design partner</Btn><Btn href="/platform" line>Platform architecture</Btn></>}
        visual={<Orders />} />

      <FxSec name="Sources" tone="tint" eyebrow="Sources" title="What can be connected"
        more={<Go href="/technology#architecture">Data architecture</Go>}>
        <Wrap>
          <FxPoints cols={3} items={[
            ["Spreadsheets and registers", "Excel and CSV files such as site lists, asset registers and rate cards pass through a staged import that labels every row with its file and batch."],
            ["Field capture", "Teams record inspections on a phone with a photograph, a location and a time. Records are held on the device and synchronised when it has signal."],
            ["Matching across sources", "Rows that carry the same identifier are resolved to one record on import, and each value keeps the source it came from."],
          ]} />
          <p className="en-avail"><Availability>Read-only connections to databases such as maintenance, ticketing and finance systems are planned and are built with a design partner.</Availability></p>
        </Wrap>
      </FxSec>

      <FxDark name="Control" eyebrow="Roles, audit and export" title="Roles, audit trail and export"
        lede="An administrator assigns each member a role, and the database checks that role on every read and write. Changes are appended to a history with the person and the time, and the full record can be exported in open formats."
        more={<><Btn href="/data-governance" night line>Data governance and security</Btn></>}>
        <EnControl />
      </FxDark>

      <FxSec name="Design partners" id="design-partner" eyebrow="Design partnership" title="Scope of a first engagement"
        lede="Junewell is deployed in animal health and has no enterprise customers. A design partner starts with one operation at a few sites, and the scope, roles, success measure and price are agreed before work begins.">
        <Wrap><EnScope /></Wrap>
      </FxSec>

      <FxCta title="Describe the operation you would start with" lede="Tell us which sites, teams and systems hold the work today.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/contact?subject=Design%20partner" line>Write to us</Btn>
      </FxCta>
    </FxPage>
  );
}

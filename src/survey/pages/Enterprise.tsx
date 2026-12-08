/* /solutions/enterprise. The same four platforms, for any organisation
   whose work spans many sites, teams and systems. Junewell has no
   enterprise customers: its deployments are in animal health and public
   programmes, with partner organisations. So this page shows the
   technology and how it would be applied, in general operational terms,
   says once where Junewell runs today, and invites design partners. No
   industries, customers or figures are claimed; every panel is demo data. */

import Link from "next/link";
import type { CSSProperties } from "react";
import { arc } from "../geo";
import { Btn, FxCta, FxDark, FxFaq, FxHero, FxPage, FxSec, Wrap } from "../fx/parts";
import { Scene, thing } from "../fx/Scene";
import { EnConnect } from "./en-connect";
import { EnControl } from "./en-control";
import { EnDemos } from "./en-demos";
import { EnScope } from "./en-scope";
import "./en.css";

const OPEN: [string, number][] = [["Site A", 3], ["Site B", 5], ["Depot", 2], ["In the field", 4]];
const i = (n: number) => ({ "--i": n } as CSSProperties);

function OpsCard() {
  const total = OPEN.reduce((n, [, v]) => n + v, 0);
  return (
    <div className="sy-card en-card">
      <header><b>Operations today</b><span className="en-card-tag">Demo data</span></header>
      <p className="en-card-big"><b>{total}</b><span>work orders open</span></p>
      <ul>{OPEN.map(([n, v], k) => <li key={n}><span>{n}</span><i style={{ "--v": v / 5, "--i": k } as CSSProperties} /><b>{v}</b></li>)}</ul>
      <p className="en-card-foot"><span>3 inspections due</span><span>2 approvals waiting</span></p>
    </div>
  );
}

export function EnterprisePage() {
  return (
    <FxPage id="enterprise">
      <FxHero name="Enterprise" eyebrow="Junewell for enterprise"
        title="One foundation for complex operations."
        lede="Sites, assets, field teams and the systems that track them, connected into one record your whole organisation can see, run and ask."
        actions={<><Btn href="#design-partner">Become a design partner</Btn><Btn href="/platform" line>How it is built</Btn></>}
        visual={
          <Scene art="plate" eager sizes="(max-width: 960px) 120vw, 64vw" className="en-hero" card={<OpsCard />}
            pins={(m) => [
              { at: [thing(m, "office").at[0], thing(m, "office").at[1] - 8], text: "Site A", tone: "id", i: 1 },
              { at: [thing(m, "hospital").at[0], thing(m, "hospital").at[1] - 8], text: "Site B", tone: "id", i: 2 },
              { at: [thing(m, "abc").at[0] + 60, thing(m, "abc").at[1] - 6], text: "Depot", tone: "id", i: 3 },
              { at: [thing(m, "team-1").at[0], thing(m, "team-1").at[1] - 8], text: "Field team", i: 6 },
              { at: [thing(m, "market").at[0] + 20, thing(m, "market").at[1] - 22], text: "Inspection due", tone: "flame", i: 8 },
            ]}>
            {(m) => { const van = thing(m, "van"), team = thing(m, "team-1"), mk = thing(m, "market"), bus = thing(m, "bus"), abc = thing(m, "abc"); return <>
              <polygon className="en-fence" points={(abc.poly ?? []).map((p) => p.join(",")).join(" ")} />
              <path className="fx-route is-blue" pathLength={1} d={arc(van.base, team.base, 0.2)} />
              <path className="fx-route is-blue" style={i(2)} pathLength={1} d={arc(team.base, bus.base, 0.24)} />
              <path className="fx-route is-blue" style={i(4)} pathLength={1} d={arc(team.base, mk.base, 0.22)} />
              <ellipse className="fx-ring is-fill" style={i(2)} cx={van.base[0]} cy={van.base[1]} rx="9" ry="5.6" />
              <ellipse className="fx-ring" style={i(6)} cx={team.base[0]} cy={team.base[1]} rx="30" ry="18.6" />
              <ellipse className="fx-ring" style={i(10)} cx={bus.base[0]} cy={bus.base[1]} rx="26" ry="16" />
              <ellipse className="fx-ring is-flame" style={i(14)} cx={mk.base[0]} cy={mk.base[1]} rx="30" ry="18.6" />
            </>; }}
          </Scene>
        } />

      <FxSec name="Connected" tone="night" eyebrow="Your systems, connected" title="Every source. One record. Four ways to use it."
        lede="Keep the systems you run. Junewell reads them into one governed record, and every map, work order and answer is built on it.">
        <Wrap><EnConnect /></Wrap>
        <div className="sy-wrap"><p className="fx-cap"><span>Spreadsheet and register imports run today</span><span>Connectors to other systems are built with each design partner</span></p></div>
      </FxSec>

      <FxSec name="Four platforms" tone="tint" center eyebrow="Connect, see, run, ask" title="Four platforms you can try right here."
        lede="Each one is a product in its own right. Together they turn scattered operational data into work that gets done and checked.">
        <Wrap><EnDemos /></Wrap>
        <div className="sy-wrap"><p className="fx-cap en-cap-c"><span>Demo data throughout</span></p></div>
      </FxSec>

      <FxDark name="Control" eyebrow="Deployment and control" title="Your data stays yours. Here is how."
        lede="Roles decide who opens what, every change is kept, and the whole record exports in open formats. Junewell holds no ISO 27001 or SOC 2 report and has had no external audit yet. What is in place today is drawn below."
        more={<><Btn href="/data-governance" night line>Data governance and security</Btn></>}>
        <EnControl />
      </FxDark>

      <FxSec name="Design partners" id="design-partner" eyebrow="Start as a design partner" title="Begin with one operation, not a transformation."
        lede="Junewell runs today with partner organisations in animal health and public programmes. For other kinds of operation we work with design partners, starting narrow and proving it on real work.">
        <Wrap><EnScope /></Wrap>
      </FxSec>

      <FxSec name="Questions" eyebrow="FAQ" title="Questions before a first call">
        <FxFaq items={[
          ["Do we have to replace the systems we run?", "No. Junewell sits beside them. Spreadsheets and registers are read in and labelled by source today, and the record exports to spreadsheet, CSV, PDF and GeoJSON. Connectors to other systems are built with a design partner when the work needs them."],
          ["What does a design partner commit to?", "One operation, a named owner on your side and candid feedback. Scope, roles, what success means and price are agreed before any work begins."],
          ["Where is our data hosted, and who owns it?", "In a managed Postgres database behind a hosted web application, both over TLS. The database is not in an Indian region today, so tell us if your contract requires that. You own the record. Hosting it gives Junewell no right to sell, license or reuse it."],
          ["What can Kaju do with our data?", "Kaju reads only what the person asking may read, names the records behind every answer and keeps each step it took. Anything that would change a record is a preview until a person confirms it."],
          ["How mature is each platform?", <>It varies by application, and each platform page lists every one as live, in staging, in development or research. Start with <Link href="/platform">the technology overview</Link>.</>],
        ]} />
      </FxSec>

      <FxCta title="Bring us your hardest operation." lede="Tell us where the work is scattered across sites, teams and systems. We will show you what one record would look like.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/contact?subject=Design%20partner" line>Write to us</Btn>
      </FxCta>
    </FxPage>
  );
}

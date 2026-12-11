/* ════════════════════════════════════════════════════════════════════
   Chapter 3, product capabilities: the Studio itself, small and live,
   with the three places a visitor can go and use something.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Btn } from "../fx/parts";
import { StudioPreview } from "../studio/preview";
import "../workspace/de.css";
import "./capabilities.css";

const WAYS = [
  { href: "/capabilities/data-exploration", name: "Data exploration", line: "Load CSV files, style map layers, query the data in SQL and pin the results to a dashboard." },
  { href: "/gallery", name: "Data gallery", line: "Ten worked examples across health, cold chain, laboratory and municipal data, each open to inspect." },
  { href: "/capabilities/application-development", name: "Application development", line: "Define a form, its workflow and its approvers, and preview the field application it produces." },
];

export function Capabilities() {
  return (
    <section className="cw-sec cap2" id="capabilities" data-sy-sheet="" data-sy-name="Capabilities" aria-labelledby="cap-h">
      <div className="sy-wrap">
        <div className="cap2-head">
          <div>
            <h2 id="cap-h" className="fx-h2">Open the product in your browser</h2>
            <p className="fx-p">Junewell Studio is the workspace for datasets, maps, SQL, models and dashboards. It runs here on sample data or a file of your own, and projects are saved in the browser.</p>
          </div>
          <Btn href="/studio">Try Junewell</Btn>
        </div>
        <div className="cap2-stage"><StudioPreview /></div>
        <ul className="cap2-ways">
          {WAYS.map((w) => (
            <li key={w.href}>
              <Link href={w.href}><b>{w.name}<ArrowRight size={15} aria-hidden /></b><span>{w.line}</span></Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

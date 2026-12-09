/* ════════════════════════════════════════════════════════════════════
   How Junewell compounds, and where the same infrastructure is applied.

   A loop with four stations: deployments leave a record, the record
   becomes intelligence, intelligence improves decisions, and better
   decisions bring the next deployment. Then four applications of the one
   foundation, each marked with how far along it is.
   ════════════════════════════════════════════════════════════════════ */

import { Crop, FxSec, FxTiles, Go } from "./fx/parts";

const STATIONS = ["Institutions deploy", "Data accumulates", "Intelligence emerges", "Decisions improve"];

export function Flywheel() {
  return (
    <FxSec name="How it compounds" tone="tint" eyebrow="How it compounds" title={<>Every deployment<br />sharpens the next decision.</>}
      lede="Government software is where we start. The record it leaves behind is what compounds."
      more={<Go href="/platform">How it is built</Go>}
      side={
        <div className="sy-loop">
          <svg viewBox="0 0 200 200" aria-hidden focusable="false">
            <circle className="sy-loop-ring" pathLength={1} cx="100" cy="100" r="86" />
            <circle className="sy-loop-run" cx="100" cy="100" r="86" pathLength={1} transform="rotate(-90 100 100)" />
            {[[100, 14], [186, 100], [100, 186], [14, 100]].map(([x, y]) => <circle key={`${x}-${y}`} className="sy-loop-dot" cx={x} cy={y} r="4.5" />)}
          </svg>
          <div className="sy-loop-core"><Crop art="ward" focus={[0.47, 0.46]} zoom={2.6} ratio="1 / 1" /></div>
          <ol>{STATIONS.map((t, i) => <li key={t}><small>0{i + 1}</small>{t}</li>)}</ol>
        </div>
      } />
  );
}

const tag = (t: string) => <span className="sy-apps-tag">{t}</span>;

export function Applications() {
  return (
    <FxSec name="Applications" eyebrow="Applications" title="One infrastructure. Many applications."
      lede="Starting with animal and public health.">
      <FxTiles cols={4} ratio="4 / 3" items={[
        { art: "office", focus: [0.5, 0.52], zoom: 1.6, title: "Government", line: <>Fund programmes. Verify the work.<br />{tag("In staging")}</>, href: "/for-governments" },
        { art: "centre", focus: [0.42, 0.44], zoom: 1.6, title: "Animal health", line: <>Every animal, every ward.<br />{tag("Live with partners")}</>, href: "/abc-operations" },
        { art: "tank", focus: [0.5, 0.5], zoom: 1.5, title: "Scientific research", line: <>Data you can cite.<br />{tag("In development")}</>, href: "/research" },
        { art: "hospital", focus: [0.52, 0.5], zoom: 1.6, title: "Pharmaceutical intelligence", line: <>Field evidence for vaccines and treatments.<br />{tag("Planned")}</> },
      ]} />
    </FxSec>
  );
}

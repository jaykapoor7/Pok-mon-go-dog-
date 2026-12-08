"use client";

/* What leaves Junewell today, as the files themselves. Five real kinds
   of export, each drawn as it opens: a CSV with its two naming lines, a
   spreadsheet that opens on its About sheet, a PDF report, a GeoJSON
   layer and the open survey dataset. Shapes follow the code that writes
   them (src/lib/files); the values are placeholders. */

import { useState, type ReactNode } from "react";

type FileId = "csv" | "xlsx" | "pdf" | "geo" | "open";
const FILES: { id: FileId; name: string; ext: string; what: string; note: string }[] = [
  { id: "xlsx", name: "abc-register", ext: "XLSX", what: "Spreadsheet", note: "Every spreadsheet opens on an About sheet that says what it holds, who made it and when." },
  { id: "csv", name: "open-cases", ext: "CSV", what: "Plain rows", note: "Two lines name the report and when it was generated. The header row follows a blank line." },
  { id: "pdf", name: "september-report", ext: "PDF", what: "Report", note: "Built from the signed-in person's own records, ready for the file." },
  { id: "geo", name: "animals", ext: "GeoJSON", what: "Map layer", note: "Only records with real coordinates are written. An unknown status is exported as unknown, never as a negative." },
  { id: "open", name: "published-surveys", ext: "CSV", what: "Open dataset", note: "Aggregate rows only, with a citation line. No personal data, no exact coordinates, and no rows until an organisation chooses to publish." },
];
const COLS = ["survey_id", "organisation", "city", "state", "survey", "method", "area", "starts_on", "ends_on", "animals", "sterilised", "not_sterilised", "sterilisation_unknown", "vaccinated", "not_vaccinated", "vaccination_unknown", "sterilised_pct_of_checked", "vaccinated_pct_of_checked", "observations", "collectors", "published_at"];

function View({ id }: { id: FileId }): ReactNode {
  if (id === "csv") return (
    <pre className="dv-pre"><i>Junewell | Open cases | Your organisation{"\n"}Generated 8 December 2026, 10:42 am from Junewell records{"\n"}</i>{"\n"}<b>Case,Title,Place,Status,Opened,Assigned to{"\n"}</b>C-1067,Limping near the tank,Tank road,open,2026-12-02,Unassigned{"\n"}C-1071,Post-operative check,Ward 12,open,2026-12-05,A. Coordinator</pre>
  );
  if (id === "xlsx") return (
    <div className="dv-sheet">
      <table>
        <tbody>
          <tr><th>1</th><td className="is-h">Junewell</td><td /></tr>
          <tr><th>2</th><td>Report</td><td>Animal birth control register</td></tr>
          <tr><th>3</th><td>Organisation</td><td>Your organisation</td></tr>
          <tr><th>4</th><td>Generated</td><td>8 December 2026, 10:42 am</td></tr>
          <tr><th>5</th><td>Rows</td><td>From your own records</td></tr>
        </tbody>
      </table>
      <p className="dv-tabs"><b>About</b><span>Register</span><span>Evidence</span></p>
    </div>
  );
  if (id === "pdf") return (
    <div className="dv-pdf">
      <p className="dv-pdf-t">September report</p>
      <p className="dv-pdf-s">Generated 8 December 2026 from Junewell records</p>
      <ul>{[86, 64, 72, 48].map((w, i) => <li key={i} style={{ width: `${w}%` }} />)}</ul>
      <svg viewBox="0 0 220 60" aria-hidden focusable="false">{[22, 30, 26, 38, 44, 41].map((h, i) => <rect key={i} x={6 + i * 36} y={58 - h} width="24" height={h} rx="1.5" />)}</svg>
    </div>
  );
  if (id === "geo") return (
    <pre className="dv-pre">{"{ "}<u>&quot;type&quot;</u>: <b>&quot;FeatureCollection&quot;</b>, <u>&quot;name&quot;</u>: &quot;Animals&quot;,{"\n  "}<u>&quot;features&quot;</u>: [{"{\n    "}<u>&quot;geometry&quot;</u>: {"{ "}&quot;type&quot;: &quot;Point&quot;, &quot;coordinates&quot;: [<i>lng, lat</i>]{" },\n    "}<u>&quot;properties&quot;</u>: {"{\n      "}&quot;name&quot;: &quot;SP-D-4K7M2Q&quot;,{"\n      "}&quot;sterilisation&quot;: &quot;sterilised&quot;,{"\n      "}&quot;vaccination&quot;: <b>&quot;unknown&quot;</b>{"\n    }\n  }]\n}"}</pre>
  );
  return (
    <div className="dv-open">
      <pre className="dv-pre"><i># Junewell published survey results. Retrieved 2026-12-08. Cite as: …</i></pre>
      <ul>{COLS.map((c) => <li key={c}>{c}</li>)}</ul>
    </div>
  );
}

export function DvFiles() {
  const [sel, setSel] = useState<FileId>("xlsx");
  const f = FILES.find((x) => x.id === sel)!;
  return (
    <div className="dv-files">
      <ul className="dv-deck" aria-label="Files Junewell writes today">
        {FILES.map((x, i) => (
          <li key={x.id} style={{ ["--i" as string]: i }}>
            <button type="button" className={`dv-file is-${x.id}`} aria-pressed={sel === x.id} onClick={() => setSel(x.id)}>
              <span className="dv-file-ext">{x.ext}</span>
              <span className="dv-file-lines" aria-hidden><i /><i /><i /></span>
              <b>{x.name}</b><small>{x.what}</small>
            </button>
          </li>
        ))}
      </ul>
      <div className="dv-open-pane" aria-live="polite">
        <div className="dv-pane-bar"><b>{f.name}.{f.ext.toLowerCase()}</b><span>{f.id === "open" ? "Open data" : "Placeholder values"}</span></div>
        <div className="dv-pane-body" key={sel}><View id={sel} /></div>
        <p className="dv-pane-note">{f.note}</p>
      </div>
    </div>
  );
}

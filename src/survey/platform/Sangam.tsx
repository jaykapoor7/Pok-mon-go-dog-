/* /platforms/sangam. Data integration and ontology.

   Opens on the product's own ontology registry, then states what Sangam
   does capability by capability, as the audit in
   docs/PLATFORM-ROADMAP.md records it, and shows one example from the
   first deployment: a surgery register read in line by line. */

import { ONTOLOGY } from "@/lib/ontology/registry";
import { PfPage } from "./pf-page";
import { SgToday } from "./sg-scenes";
import { SgOntology, type OgType } from "./sg-ontology";
import "./sangam.css";

const KIND: Record<string, string> = { text: "Text", date: "Date", datetime: "Date and time", number: "Number", status: "Status", code: "Identifier", bool: "Yes or no", money: "Amount", list: "List" };
const TYPES: OgType[] = ONTOLOGY.map((t) => {
  const seen = new Set<string>();
  const fields = t.sources.flatMap((s) => s.props).filter((p) => { if (seen.has(p.label)) return false; seen.add(p.label); return true; }).slice(0, 7).map((p) => ({ label: p.label, kind: KIND[p.kind ?? "text"] }));
  const links = t.links.filter((l, i, a) => l.to !== t.id && a.findIndex((x) => x.to === l.to) === i).map((l) => ({ to: l.to, name: ONTOLOGY.find((x) => x.id === l.to)!.name, label: l.label }));
  return { id: t.id, name: t.name, means: t.means, fields, links, access: t.access };
});

export function SangamPage() {
  return (
    <PfPage pf="sangam" title="Data integration and ontology"
      lede="Sangam reads records from spreadsheets, field devices and documents into one typed store, resolves them to shared entities, and keeps the source and the read permission of every value."
      visual={<SgOntology types={TYPES} first="claim" />}
      does={{ title: "What Sangam does", lede: "Six capabilities sit between a source file and a record that another application, an analyst or Kaju can rely on." }}
      caps={[
        { name: "File ingestion", line: "Excel and CSV registers pass through a staged import: columns are matched to a dictionary, rows are validated, and each accepted row keeps the file and batch it arrived in. Records leave as PDF, DOCX, XLSX, CSV, PPTX, GeoJSON and KML." },
        { name: "Schemas and ontology", line: `${ONTOLOGY.length} object types, among them organisations, locations, events, evidence, contracts and claims, are defined once in a registry with their properties, links and read rules. Every application reads through that registry.` },
        { name: "Entity resolution", line: "Incoming rows are matched to existing records by identifier and by exact duplicate. Photo similarity proposes further candidates, and a coordinator confirms each merge." },
        { name: "Transformations", line: "Imports run as fixed pipelines of parse, validate, match and commit. Located records are rolled up to H3 cells at resolution 8 for spatial analysis in Drishti." },
        { name: "Lineage", line: "Each value carries its provenance: the source, the import batch and the person or device that wrote it. Changes are appended to an audit log, so earlier values remain readable." },
        { name: "Governance", line: "Row-level security in Postgres applies organisation and role to every read and write, including exports and AI queries. Public and research outputs suppress small counts.", href: "/data-governance", go: "Data governance" },
      ]}
      ahead="On the roadmap: read-only connections to Postgres, BigQuery and Sheets, entity types an organisation defines for itself, and transformations that users write and version."
      example={{ title: "A surgery register, read in line by line",
        lede: "A birth control centre keeps its surgeries in a paper register. Each line with a legible tag joins the animal record that tag names, and the remaining lines wait for a coordinator. Select a line to see what it became.",
        art: <SgToday /> }}
      cta={{ title: "See Sangam on your own registers", lede: "A demo starts from one programme and the files it already keeps.", second: ["Platform architecture", "/platform"] }} />
  );
}

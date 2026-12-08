/* ════════════════════════════════════════════════════════════════════
   Junewell's shared ontology, as a registry.

   Thirteen object types every platform speaks about: what each one is,
   which existing table holds it for each kind of organisation, the
   properties shown, how it links to the others, where its values come
   from and who may read it.

   This file describes the database as it is. It creates nothing: no
   table, column or policy is added for it, and every read it drives goes
   through the signed-in person's own session, so row-level security in
   Postgres decides what comes back. A type that an organisation's kind
   has no table for is listed as "not held", never filled with samples.

   Sangam's Record Explorer and Ontology pages read this registry; a new
   object type or link is added here and appears in both.
   ════════════════════════════════════════════════════════════════════ */

export type ObjectTypeId = "animal" | "organisation" | "location" | "procedure" | "vaccination" | "evidence" | "programme" | "contract" | "claim" | "verification" | "user" | "event" | "dataset";
export type WorkspaceKind = "ngo" | "government" | "healthcare" | "research";
export type PropKind = "text" | "date" | "datetime" | "number" | "status" | "code" | "bool" | "money" | "list";
export type Prop = { key: string; label: string; kind?: PropKind; hide?: "s" };

/** How rows are limited to the organisation, on top of row-level security. */
export type Scope =
  | { kind: "column"; col: string }            // table.col = organisation id
  | { kind: "joined"; col: string }            // a column on an inner-joined parent, e.g. dogs.ngo_id
  | { kind: "policy" }                         // the table's own policy is the whole rule
  | { kind: "rpc"; fn: string; arg: string };  // read through a function that takes the organisation id

export type Source = {
  /** Which organisations read this type from here. `office` narrows government to a reviewing office (true) or a programme body (false). */
  for: WorkspaceKind[]; office?: boolean;
  table: string; id: string; select: string; scope: Scope;
  where?: [string, "eq" | "neq", string][];
  order: [string, boolean];
  /** Columns tried in order for the record's title and its second line. Dots reach into a joined parent. */
  title: string[]; sub?: string[]; search?: string[];
  /** The four or five columns of the explorer's table, then everything shown on the record. */
  cols: Prop[]; props: Prop[];
  /** The working page for this record in its own platform, when there is one. */
  open?: { path: string; key: string; platform: "Chakra" | "Drishti" | "Sangam" };
};

/** A link from this type to another: rows of `to` whose `foreign` column equals this record's `local` value. */
export type Link = { to: ObjectTypeId; label: string; local: string; foreign: string; many: boolean };

export type ObjectType = {
  id: ObjectTypeId; name: string; plural: string; means: string;
  provenance: string; access: string;
  sources: Source[]; links: Link[];
};

const NGO: WorkspaceKind[] = ["ngo"];
const PROGRAMME_SIDE: WorkspaceKind[] = ["government", "healthcare", "research"];
const ALL: WorkspaceKind[] = ["ngo", "government", "healthcare", "research"];

export const ONTOLOGY: ObjectType[] = [
  {
    id: "animal", name: "Animal", plural: "Animals",
    means: "One animal an organisation has recorded, with the identity it keeps across visits and programmes.",
    provenance: "Each animal keeps how it entered the record (field capture or an imported register) and the batch it came in with.",
    access: "Readable by members of the organisation that recorded it. Reviewing offices see an animal only inside a package submitted to them.",
    sources: [{
      for: NGO, table: "dogs", id: "id", scope: { kind: "column", col: "ngo_id" }, order: ["last_seen", false],
      select: "id,name,code,straypaw_id,species,sex,zone,city,sterilisation_status,vaccination_status,identity_state,provenance,last_seen,created_at,ngo_id,campaign_id,import_batch_id",
      title: ["name", "code", "straypaw_id"], sub: ["straypaw_id", "zone"], search: ["name", "code", "straypaw_id", "zone"],
      cols: [{ key: "straypaw_id", label: "Junewell ID", kind: "code" }, { key: "zone", label: "Area", hide: "s" }, { key: "sterilisation_status", label: "Sterilisation", kind: "status", hide: "s" }, { key: "last_seen", label: "Last seen", kind: "date" }],
      props: [{ key: "straypaw_id", label: "Junewell ID", kind: "code" }, { key: "code", label: "Operator code", kind: "code" }, { key: "species", label: "Species" }, { key: "sex", label: "Sex" }, { key: "zone", label: "Area" }, { key: "city", label: "City" }, { key: "sterilisation_status", label: "Sterilisation", kind: "status" }, { key: "vaccination_status", label: "Vaccination", kind: "status" }, { key: "identity_state", label: "Identity", kind: "status" }, { key: "provenance", label: "Source", kind: "status" }, { key: "last_seen", label: "Last seen", kind: "datetime" }, { key: "created_at", label: "Recorded", kind: "datetime" }],
      open: { path: "/ngo/animals/", key: "id", platform: "Chakra" },
    }],
    links: [
      { to: "event", label: "Cases and events", local: "id", foreign: "dog_id", many: true },
      { to: "procedure", label: "Procedures", local: "id", foreign: "dog_id", many: true },
      { to: "vaccination", label: "Vaccinations", local: "id", foreign: "dog_id", many: true },
      { to: "evidence", label: "Evidence", local: "id", foreign: "dog_id", many: true },
      { to: "programme", label: "Programme", local: "campaign_id", foreign: "id", many: false },
      { to: "dataset", label: "Imported with", local: "import_batch_id", foreign: "id", many: false },
      { to: "organisation", label: "Recorded by", local: "ngo_id", foreign: "id", many: false },
    ],
  },
  {
    id: "event", name: "Event", plural: "Events",
    means: "Something that happened and was worked on: a rescue, a sterilisation case, a follow-up. Each has a status, an owner and a history.",
    provenance: "A case keeps whether it was captured in the field or imported, and every change is written to the audit log with who made it.",
    access: "Readable by members of the organisation that owns the case.",
    sources: [{
      for: NGO, table: "cases", id: "id", scope: { kind: "column", col: "ngo_id" }, order: ["last_activity_at", false],
      select: "id,case_code,title,category,status,stage,severity,zone,city,assignee_name,next_action,due_at,last_activity_at,created_at,resolved_at,provenance,dog_id",
      title: ["title", "case_code"], sub: ["case_code", "category"], search: ["title", "case_code", "zone"],
      cols: [{ key: "case_code", label: "Code", kind: "code" }, { key: "category", label: "Kind", kind: "status", hide: "s" }, { key: "status", label: "Status", kind: "status" }, { key: "last_activity_at", label: "Last activity", kind: "date", hide: "s" }],
      props: [{ key: "case_code", label: "Code", kind: "code" }, { key: "category", label: "Kind", kind: "status" }, { key: "status", label: "Status", kind: "status" }, { key: "stage", label: "Stage", kind: "status" }, { key: "severity", label: "Severity", kind: "status" }, { key: "zone", label: "Area" }, { key: "city", label: "City" }, { key: "assignee_name", label: "Assigned to" }, { key: "next_action", label: "Next action" }, { key: "due_at", label: "Due", kind: "datetime" }, { key: "provenance", label: "Source", kind: "status" }, { key: "created_at", label: "Opened", kind: "datetime" }, { key: "resolved_at", label: "Resolved", kind: "datetime" }],
      open: { path: "/ngo/cases/", key: "id", platform: "Chakra" },
    }],
    links: [
      { to: "animal", label: "Animal", local: "dog_id", foreign: "id", many: false },
      { to: "procedure", label: "Procedures", local: "id", foreign: "case_id", many: true },
      { to: "vaccination", label: "Vaccinations", local: "id", foreign: "case_id", many: true },
      { to: "evidence", label: "Evidence", local: "id", foreign: "case_id", many: true },
      { to: "claim", label: "Claims", local: "id", foreign: "case_id", many: true },
    ],
  },
  {
    id: "procedure", name: "Procedure", plural: "Procedures",
    means: "A clinical act recorded on an animal, such as a sterilisation surgery or a treatment, with the date and who performed it.",
    provenance: "Entered by the operator's clinical staff or read from an imported surgery register. A veterinarian's sign-off is a separate, named attestation.",
    access: "Readable by members who may read the animal or its case.",
    sources: [{
      for: NGO, table: "medical_events", id: "id", scope: { kind: "joined", col: "dogs.ngo_id" }, where: [["kind", "neq", "vaccination"]], order: ["event_date", false],
      select: "id,kind,event_date,notes,performed_by,created_at,dog_id,case_id,dogs!inner(ngo_id,name,code,straypaw_id)",
      title: ["kind"], sub: ["dogs.name", "dogs.code", "dogs.straypaw_id"],
      cols: [{ key: "dogs.straypaw_id", label: "Animal", kind: "code", hide: "s" }, { key: "performed_by", label: "Performed by", hide: "s" }, { key: "event_date", label: "Date", kind: "date" }],
      props: [{ key: "kind", label: "Kind", kind: "status" }, { key: "event_date", label: "Date", kind: "date" }, { key: "performed_by", label: "Performed by" }, { key: "notes", label: "Notes" }, { key: "created_at", label: "Recorded", kind: "datetime" }],
    }],
    links: [{ to: "animal", label: "Animal", local: "dog_id", foreign: "id", many: false }, { to: "event", label: "Case", local: "case_id", foreign: "id", many: false }],
  },
  {
    id: "vaccination", name: "Vaccination", plural: "Vaccinations",
    means: "A vaccine dose given to an animal on a date, by a named person.",
    provenance: "Entered at the point of care or read from an imported register. A dose with no record is shown as not recorded, never assumed.",
    access: "Readable by members who may read the animal or its case.",
    sources: [{
      for: NGO, table: "medical_events", id: "id", scope: { kind: "joined", col: "dogs.ngo_id" }, where: [["kind", "eq", "vaccination"]], order: ["event_date", false],
      select: "id,kind,event_date,notes,performed_by,created_at,dog_id,case_id,dogs!inner(ngo_id,name,code,straypaw_id)",
      title: ["dogs.name", "dogs.code", "dogs.straypaw_id"], sub: ["notes"],
      cols: [{ key: "dogs.straypaw_id", label: "Animal", kind: "code", hide: "s" }, { key: "performed_by", label: "Given by", hide: "s" }, { key: "event_date", label: "Date", kind: "date" }],
      props: [{ key: "event_date", label: "Date", kind: "date" }, { key: "performed_by", label: "Given by" }, { key: "notes", label: "Notes" }, { key: "created_at", label: "Recorded", kind: "datetime" }],
    }],
    links: [{ to: "animal", label: "Animal", local: "dog_id", foreign: "id", many: false }, { to: "event", label: "Case", local: "case_id", foreign: "id", many: false }],
  },
  {
    id: "evidence", name: "Evidence", plural: "Evidence",
    means: "A photograph, document or note attached to an animal or a case to show that work was done.",
    provenance: "Each item keeps when and where it was captured, how it entered the record, and its review state.",
    access: "Readable by the organisation that captured it. An office sees it only inside a package submitted to that office.",
    sources: [{
      for: NGO, table: "evidence_items", id: "id", scope: { kind: "column", col: "ngo_id" }, order: ["created_at", false],
      select: "id,kind,title,captured_at,location_text,provenance,verification_state,created_at,dog_id,case_id",
      title: ["title", "kind"], sub: ["kind", "location_text"], search: ["title", "location_text"],
      cols: [{ key: "kind", label: "Kind", kind: "status", hide: "s" }, { key: "verification_state", label: "Review", kind: "status" }, { key: "captured_at", label: "Captured", kind: "date", hide: "s" }],
      props: [{ key: "kind", label: "Kind", kind: "status" }, { key: "verification_state", label: "Review state", kind: "status" }, { key: "captured_at", label: "Captured", kind: "datetime" }, { key: "location_text", label: "Place" }, { key: "provenance", label: "Source", kind: "status" }, { key: "created_at", label: "Added", kind: "datetime" }],
    }],
    links: [{ to: "animal", label: "Animal", local: "dog_id", foreign: "id", many: false }, { to: "event", label: "Case", local: "case_id", foreign: "id", many: false }],
  },
  {
    id: "programme", name: "Programme", plural: "Programmes",
    means: "A body of funded work with a purpose, a period and participants: an animal birth control drive, a vaccination round, a district rabies programme.",
    provenance: "Created by the organisation that runs or oversees it. Targets are entered by that organisation and are shown as targets, not results.",
    access: "An operator reads its own drives. Programme bodies, facilities and researchers read the programmes they take part in.",
    sources: [
      {
        for: NGO, table: "campaigns", id: "id", scope: { kind: "column", col: "ngo_id" }, order: ["created_at", false],
        select: "id,name,kind,starts_on,ends_on,zone,notes,created_at,archived_at",
        title: ["name"], sub: ["kind", "zone"], search: ["name", "zone"],
        cols: [{ key: "kind", label: "Kind", kind: "status" }, { key: "zone", label: "Area", hide: "s" }, { key: "starts_on", label: "Starts", kind: "date", hide: "s" }, { key: "ends_on", label: "Ends", kind: "date", hide: "s" }],
        props: [{ key: "kind", label: "Kind", kind: "status" }, { key: "zone", label: "Area" }, { key: "starts_on", label: "Starts", kind: "date" }, { key: "ends_on", label: "Ends", kind: "date" }, { key: "notes", label: "Notes" }, { key: "created_at", label: "Created", kind: "datetime" }, { key: "archived_at", label: "Archived", kind: "datetime" }],
        open: { path: "/ngo/programmes/", key: "id", platform: "Chakra" },
      },
      {
        for: PROGRAMME_SIDE, table: "oh_programmes", id: "id", scope: { kind: "policy" }, order: ["created_at", false],
        select: "id,name,slug,status,summary,vaccination_target,parent_id,created_at",
        title: ["name"], sub: ["status"], search: ["name"],
        cols: [{ key: "status", label: "Status", kind: "status" }, { key: "vaccination_target", label: "Vaccination target", kind: "number", hide: "s" }, { key: "created_at", label: "Created", kind: "date", hide: "s" }],
        props: [{ key: "status", label: "Status", kind: "status" }, { key: "summary", label: "Summary" }, { key: "vaccination_target", label: "Vaccination target", kind: "number" }, { key: "created_at", label: "Created", kind: "datetime" }],
      },
    ],
    links: [
      { to: "animal", label: "Animals", local: "id", foreign: "campaign_id", many: true },
      { to: "dataset", label: "Data requests", local: "id", foreign: "programme_id", many: true },
    ],
  },
  {
    id: "contract", name: "Contract", plural: "Contracts",
    means: "The terms an office and an operator agreed: what is paid for, at what rate, and on what evidence.",
    provenance: "Entered from the signed source terms, one version at a time. Earlier versions are kept.",
    access: "Readable by the operator and by the office that are party to it.",
    sources: [
      {
        for: NGO, table: "operations_contracts", id: "id", scope: { kind: "column", col: "ngo_id" }, order: ["created_at", false],
        select: "id,name,version,reference,starts_on,ends_on,currency,created_at,ngo_id,office_id",
        title: ["name"], sub: ["reference"], search: ["name", "reference"],
        cols: [{ key: "version", label: "Version", kind: "number" }, { key: "reference", label: "Reference", kind: "code", hide: "s" }, { key: "starts_on", label: "From", kind: "date", hide: "s" }, { key: "ends_on", label: "To", kind: "date", hide: "s" }],
        props: [{ key: "version", label: "Version", kind: "number" }, { key: "reference", label: "Reference", kind: "code" }, { key: "starts_on", label: "From", kind: "date" }, { key: "ends_on", label: "To", kind: "date" }, { key: "currency", label: "Currency" }, { key: "created_at", label: "Entered", kind: "datetime" }],
      },
      {
        for: ["government"], office: true, table: "operations_contracts", id: "id", scope: { kind: "column", col: "office_id" }, order: ["created_at", false],
        select: "id,name,version,reference,starts_on,ends_on,currency,created_at,ngo_id,office_id",
        title: ["name"], sub: ["reference"], search: ["name", "reference"],
        cols: [{ key: "version", label: "Version", kind: "number" }, { key: "reference", label: "Reference", kind: "code", hide: "s" }, { key: "starts_on", label: "From", kind: "date", hide: "s" }, { key: "ends_on", label: "To", kind: "date", hide: "s" }],
        props: [{ key: "version", label: "Version", kind: "number" }, { key: "reference", label: "Reference", kind: "code" }, { key: "starts_on", label: "From", kind: "date" }, { key: "ends_on", label: "To", kind: "date" }, { key: "currency", label: "Currency" }, { key: "created_at", label: "Entered", kind: "datetime" }],
      },
    ],
    links: [{ to: "organisation", label: "Operator", local: "ngo_id", foreign: "id", many: false }],
  },
  {
    id: "verification", name: "Verification", plural: "Verifications",
    means: "A package of claimed work submitted to an office for a period, with the office's review and its named decision.",
    provenance: "Built by the operator from its own cases. The office's decisions are recorded per item with the officer's name. A decision is a verification, not a payment.",
    access: "Readable by the operator that submitted it and the office it was submitted to.",
    sources: [
      {
        for: NGO, table: "report_packages", id: "id", scope: { kind: "column", col: "ngo_id" }, order: ["created_at", false],
        select: "id,title,period_start,period_end,status,submitted_at,decided_by_name,decided_at,created_at,ngo_id,office_id",
        title: ["title"], sub: ["status"], search: ["title"],
        cols: [{ key: "status", label: "Status", kind: "status" }, { key: "period_start", label: "From", kind: "date", hide: "s" }, { key: "period_end", label: "To", kind: "date", hide: "s" }, { key: "submitted_at", label: "Submitted", kind: "date", hide: "s" }],
        props: [{ key: "status", label: "Status", kind: "status" }, { key: "period_start", label: "Period from", kind: "date" }, { key: "period_end", label: "Period to", kind: "date" }, { key: "submitted_at", label: "Submitted", kind: "datetime" }, { key: "decided_by_name", label: "Decided by" }, { key: "decided_at", label: "Decided", kind: "datetime" }, { key: "created_at", label: "Created", kind: "datetime" }],
        open: { path: "/ngo/submissions/", key: "id", platform: "Chakra" },
      },
      {
        for: ["government"], office: true, table: "report_packages", id: "id", scope: { kind: "column", col: "office_id" }, order: ["created_at", false],
        select: "id,title,period_start,period_end,status,submitted_at,decided_by_name,decided_at,created_at,ngo_id,office_id",
        title: ["title"], sub: ["status"], search: ["title"],
        cols: [{ key: "status", label: "Status", kind: "status" }, { key: "period_start", label: "From", kind: "date", hide: "s" }, { key: "period_end", label: "To", kind: "date", hide: "s" }, { key: "submitted_at", label: "Submitted", kind: "date", hide: "s" }],
        props: [{ key: "status", label: "Status", kind: "status" }, { key: "period_start", label: "Period from", kind: "date" }, { key: "period_end", label: "Period to", kind: "date" }, { key: "submitted_at", label: "Submitted", kind: "datetime" }, { key: "decided_by_name", label: "Decided by" }, { key: "decided_at", label: "Decided", kind: "datetime" }, { key: "created_at", label: "Created", kind: "datetime" }],
        open: { path: "/gov/verification/", key: "id", platform: "Chakra" },
      },
    ],
    links: [{ to: "claim", label: "Claims", local: "id", foreign: "package_id", many: true }, { to: "organisation", label: "Operator", local: "ngo_id", foreign: "id", many: false }],
  },
  {
    id: "claim", name: "Claim", plural: "Claims",
    means: "One unit of work an operator asks an office to accept under a contract rate: one animal, one procedure, one line.",
    provenance: "Generated from a case when a package is built, at the contract's rate. The amount is what is claimed. Junewell does not disburse money and holds no record of payment unless an office enters one.",
    access: "Readable by the two parties to the package it belongs to.",
    sources: [
      {
        for: NGO, table: "operations_package_claims", id: "id", scope: { kind: "joined", col: "report_packages.ngo_id" }, order: ["id", true],
        select: "id,units,unit_rate,package_id,case_id,rate_id,report_packages!inner(title,status,ngo_id,office_id)",
        title: ["report_packages.title"], sub: ["report_packages.status"],
        cols: [{ key: "units", label: "Units", kind: "number" }, { key: "unit_rate", label: "Rate", kind: "money" }, { key: "report_packages.status", label: "Package", kind: "status", hide: "s" }],
        props: [{ key: "units", label: "Units", kind: "number" }, { key: "unit_rate", label: "Rate claimed", kind: "money" }, { key: "report_packages.title", label: "Package" }, { key: "report_packages.status", label: "Package status", kind: "status" }],
      },
      {
        for: ["government"], office: true, table: "operations_package_claims", id: "id", scope: { kind: "joined", col: "report_packages.office_id" }, order: ["id", true],
        select: "id,units,unit_rate,package_id,case_id,rate_id,report_packages!inner(title,status,ngo_id,office_id)",
        title: ["report_packages.title"], sub: ["report_packages.status"],
        cols: [{ key: "units", label: "Units", kind: "number" }, { key: "unit_rate", label: "Rate", kind: "money" }, { key: "report_packages.status", label: "Package", kind: "status", hide: "s" }],
        props: [{ key: "units", label: "Units", kind: "number" }, { key: "unit_rate", label: "Rate claimed", kind: "money" }, { key: "report_packages.title", label: "Package" }, { key: "report_packages.status", label: "Package status", kind: "status" }],
      },
    ],
    links: [{ to: "verification", label: "Package", local: "package_id", foreign: "id", many: false }, { to: "event", label: "Case", local: "case_id", foreign: "id", many: false }],
  },
  {
    id: "organisation", name: "Organisation", plural: "Organisations",
    means: "An institution on the record: an operator, a municipal body, a hospital, a laboratory, a research unit.",
    provenance: "An organisation's own profile is entered by its administrators. Verification of an operator is a Junewell review and is shown as such.",
    access: "An operator reads its own profile. Programme participants read the organisations in the programmes they share.",
    sources: [
      {
        for: NGO, table: "ngos", id: "id", scope: { kind: "column", col: "id" }, order: ["created_at", false],
        select: "id,name,slug,city,state,verified,registration_no,created_at",
        title: ["name"], sub: ["city", "state"],
        cols: [{ key: "city", label: "City" }, { key: "verified", label: "Verified", kind: "bool", hide: "s" }, { key: "created_at", label: "Joined", kind: "date", hide: "s" }],
        props: [{ key: "city", label: "City" }, { key: "state", label: "State" }, { key: "registration_no", label: "Registration", kind: "code" }, { key: "verified", label: "Verified by Junewell", kind: "bool" }, { key: "created_at", label: "Joined", kind: "datetime" }],
      },
      {
        for: PROGRAMME_SIDE, table: "oh_organisations", id: "id", scope: { kind: "policy" }, order: ["name", true],
        select: "id,name,short_name,kind,area_id,illustrative,created_at",
        title: ["name"], sub: ["kind"], search: ["name", "short_name"],
        cols: [{ key: "kind", label: "Kind", kind: "status" }, { key: "short_name", label: "Short name", hide: "s" }, { key: "created_at", label: "Added", kind: "date", hide: "s" }],
        props: [{ key: "kind", label: "Kind", kind: "status" }, { key: "short_name", label: "Short name" }, { key: "illustrative", label: "Illustrative record", kind: "bool" }, { key: "created_at", label: "Added", kind: "datetime" }],
      },
    ],
    links: [{ to: "location", label: "Area", local: "area_id", foreign: "id", many: false }],
  },
  {
    id: "location", name: "Location", plural: "Locations",
    means: "A named place in the administrative hierarchy: state, district, city, zone, ward or locality.",
    provenance: "Each area names the source its outline and code came from. Analysis areas drawn on maps are not wards unless a matching boundary is held.",
    access: "Readable by any signed-in member. Areas are reference data and identify no person or animal.",
    sources: [{
      for: ALL, table: "oh_areas", id: "id", scope: { kind: "policy" }, order: ["name", true],
      select: "id,name,level,code,parent_id,source,illustrative,created_at",
      title: ["name"], sub: ["level"], search: ["name", "code"],
      cols: [{ key: "level", label: "Level", kind: "status" }, { key: "code", label: "Code", kind: "code", hide: "s" }, { key: "source", label: "Source", hide: "s" }],
      props: [{ key: "level", label: "Level", kind: "status" }, { key: "code", label: "Code", kind: "code" }, { key: "source", label: "Source" }, { key: "illustrative", label: "Illustrative record", kind: "bool" }, { key: "created_at", label: "Added", kind: "datetime" }],
    }],
    links: [
      { to: "location", label: "Part of", local: "parent_id", foreign: "id", many: false },
      { to: "location", label: "Contains", local: "id", foreign: "parent_id", many: true },
      { to: "organisation", label: "Organisations here", local: "id", foreign: "area_id", many: true },
    ],
  },
  {
    id: "user", name: "User", plural: "People",
    means: "A person who is a member of an organisation, with the role that decides what they may open and change.",
    provenance: "Membership is granted by the organisation's administrators. Every action a member takes is written with their name.",
    access: "Members read the names and roles of people in their own organisation. Nothing else about a person is held here.",
    sources: [{
      for: ALL, table: "nx_org_people", id: "user_id", scope: { kind: "rpc", fn: "nx_org_people", arg: "p_org" }, order: ["name", true],
      select: "user_id,name,role", title: ["name"], sub: ["role"],
      cols: [{ key: "role", label: "Role", kind: "status" }], props: [{ key: "role", label: "Role", kind: "status" }],
    }],
    links: [],
  },
  {
    id: "dataset", name: "Dataset", plural: "Datasets",
    means: "A bounded set of records with a known origin: a register an operator imported, or an extract a programme agreed to share for study.",
    provenance: "An import keeps its file name, row counts and the rows still needing review. An extract keeps the request, the variables and the period it was approved for.",
    access: "An operator reads its own imports. Requests and extracts are readable by the programme and the requesting organisation. Hosting a dataset gives Junewell no ownership of it.",
    sources: [
      {
        for: NGO, table: "import_batches", id: "id", scope: { kind: "column", col: "ngo_id" }, order: ["created_at", false],
        select: "id,source_filename,source_kind,status,rows_total,rows_imported,rows_needing_review,created_at,completed_at",
        title: ["source_filename", "source_kind"], sub: ["source_kind"], search: ["source_filename"],
        cols: [{ key: "status", label: "Status", kind: "status" }, { key: "rows_imported", label: "Rows read", kind: "number", hide: "s" }, { key: "rows_needing_review", label: "Need review", kind: "number", hide: "s" }, { key: "created_at", label: "Imported", kind: "date" }],
        props: [{ key: "source_kind", label: "Kind of source", kind: "status" }, { key: "status", label: "Status", kind: "status" }, { key: "rows_total", label: "Rows in file", kind: "number" }, { key: "rows_imported", label: "Rows read", kind: "number" }, { key: "rows_needing_review", label: "Rows needing review", kind: "number" }, { key: "created_at", label: "Imported", kind: "datetime" }, { key: "completed_at", label: "Completed", kind: "datetime" }],
      },
      {
        for: PROGRAMME_SIDE, table: "nx_data_requests", id: "id", scope: { kind: "policy" }, order: ["created_at", false],
        select: "id,title,status,period_from,period_to,variables,created_at,programme_id,requester_org",
        title: ["title"], sub: ["status"], search: ["title"],
        cols: [{ key: "status", label: "Status", kind: "status" }, { key: "period_from", label: "From", kind: "date", hide: "s" }, { key: "period_to", label: "To", kind: "date", hide: "s" }],
        props: [{ key: "status", label: "Status", kind: "status" }, { key: "period_from", label: "Period from", kind: "date" }, { key: "period_to", label: "Period to", kind: "date" }, { key: "variables", label: "Variables", kind: "list" }, { key: "created_at", label: "Requested", kind: "datetime" }],
      },
    ],
    links: [
      { to: "animal", label: "Animals read from it", local: "id", foreign: "import_batch_id", many: true },
      { to: "programme", label: "Programme", local: "programme_id", foreign: "id", many: false },
      { to: "organisation", label: "Requested by", local: "requester_org", foreign: "id", many: false },
    ],
  },
];

export const objectType = (id: string) => ONTOLOGY.find((t) => t.id === id) ?? null;

/** The table an organisation reads this type from, or null when its kind of organisation holds none. */
export function sourceFor(type: ObjectType, org: { workspace: WorkspaceKind; source?: string } | null): Source | null {
  if (!org) return null;
  const office = org.source === "review_office";
  return type.sources.find((s) => s.for.includes(org.workspace) && (s.office === undefined || s.office === office)) ?? null;
}

/** A value by key; dots reach into a joined parent row. */
export function valueOf(row: Record<string, unknown>, key: string): unknown {
  let v: unknown = row;
  for (const part of key.split(".")) { if (v === null || typeof v !== "object") return null; v = (v as Record<string, unknown>)[part]; if (Array.isArray(v)) v = v[0]; }
  return v ?? null;
}
export function titleOf(row: Record<string, unknown>, keys: string[], none: string): string {
  for (const k of keys) { const v = valueOf(row, k); if (typeof v === "string" && v.trim()) return v; if (typeof v === "number") return String(v); }
  return none;
}

/** Whether a link can be followed for this organisation: both ends must be held, and the far end must carry the column. */
export function linkUsable(link: Link, from: Source, org: { workspace: WorkspaceKind; source?: string }): Source | null {
  const far = objectType(link.to); if (!far) return null;
  const src = sourceFor(far, org); if (!src) return null;
  const has = (s: Source, col: string) => col === s.id || s.select.split(",").some((c) => c.trim() === col);
  return has(from, link.local) && has(src, link.foreign) ? src : null;
}

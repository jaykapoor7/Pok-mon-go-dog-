# Four platforms: audit and implementation roadmap

Source of truth for the direction: the owner's brief of 8 Dec 2026 (Sangam, Drishti, Chakra, Kaju on one foundation).
This file maps what the authenticated product already does onto the four platforms and orders the work.
It was written from a read of the code on that date; check a path before relying on it.

## Stages used here and on the public site

| Stage | Meaning |
|---|---|
| Live | Runs in the product on real records for signed-in members |
| In staging | Runs on the demonstration site with sample records; no institution uses it yet |
| In development | Being built |
| Research | Needs scientific or engineering work not yet done; no date |

The public site reads its stages from `src/survey/platforms.ts`. They were set conservatively and need an owner pass:
the code below is often further along than the public label (for example municipal review exists for reviewing
offices, but no office has accepted a package, so the site says "In staging").

## What exists, by platform

The signed-in app is `src/app/(work)` in the frame `src/nx/Shell.tsx`, with navigation data in `src/nx/nav.ts`.
Most pages read `useLive()` (`src/nx/live.tsx`): members read Supabase under their own session; visitors see labelled samples.

### Sangam: data infrastructure
- Animal register and record: `/ngo/animals`, `/ngo/animals/[id]`; identifiers (`add_animal_identifier`), IDs `SP-D-XXXXXX` (`src/lib/animal-name.ts`).
- Photo matching that proposes candidates for a person to decide: `src/lib/animalid.ts`.
- Imports with batches and provenance: `/ngo/import`, `src/lib/master-import/*`. Exports: `/api/files/export`.
- Data requests and approved extracts: `/gov/data-requests`, `/research/datasets`.
- Connections: `src/lib/connections/*`, `/api/connections/*`.
- Gaps (see `docs/DATA-INFRASTRUCTURE-AUDIT-2026-11-09.md`): no unified encounter view, no structured observations, implicit value status, sparse location accuracy, no ontology layer, no versioned public API.

### Drishti: spatial and scientific intelligence
- Maps at area level: `/research/maps`, `src/nx/AnimalMap.tsx`, `src/lib/spatial/*`, `/api/spatial/*` (H3 cells, drawn round).
- Insights and surveillance: `/gov/overview`, `/gov/surveillance`, `/health/surveillance`, `pages/gov/AreaIntel.tsx`.
- Studies and reports: `/research/studies`, `/research/reports`, `/research/explore`.
- Gaps: no layer model, no saved views or dashboard composition, no analysis methods library, no modelling.

### Chakra: institutional operations
- Municipal review and contracts: `/gov/verification`, `/gov/reports` (Contracts tab), `/gov/programmes`, `/gov/partners`.
- Animal birth control evidence and packages: `pages/abc/AbcEvidence.tsx`, `src/lib/abc.ts`, `src/lib/machines/*`.
- NGO and field work: `/ngo/operations`, `/ngo/field` (offline sync), `/ngo/cases`, `/ngo/inbox`, `/ngo/today`, `/ngo/team`.
- Health and laboratory workflows: `pages/health/*`, `Health.tsx`, `Vet.tsx`.
- Audit: `operational_audit_log`.
- Gaps: tenders, work orders, budgets, resource allocation, a command centre across programmes.

### Kaju: artificial intelligence platform
- Workspace, missions, automations, approvals, history, rules: `/kaju/*`, `src/nx/kaju/*`.
- About 33 tools (`src/sp3/ai/tools.ts`): read tools plus `propose_*` tools that save nothing.
- Confirmation: `POST /api/ai/act` with `confirmed: true`, written as the person, read back and logged (`kaju_action_log`).
- Model use fails closed (`src/lib/ai/inference.ts`, `STRAYPAW_AI_MODE` defaults to `tools_only`).
- Gaps: evaluations, model catalogue, agent and workflow builders, output as maps and charts rather than text.

### Shared foundation
- Present: Supabase auth, row-level security by organisation and role, SECURITY DEFINER write RPCs, public views with rounded locations, audit and receipt tables, state machines, 252 database checks.
- Missing: one ontology (types, links, actions) that the four platforms and Kaju all read.

## Platform switching: the design

One frame, four platforms, no second product.

- **Where:** the rail in `src/nx/Shell.tsx` (`FrameBody`) and its phone equivalent `src/nx/Phone.tsx`; grouping data in `src/nx/nav.ts`.
- **What changes:** every existing destination gains a `platform` field in `nav.ts`. The rail shows the four platform glyphs (the same ones as the public site, `src/survey/PlatformBits.tsx`) above the organisation's destinations; choosing one filters the sidebar to that platform's applications for the current organisation. Kaju stays docked on every screen.
- **What does not change:** routes, permissions, the organisation menu (`src/nx/OrgMenu.tsx`), command search, tokens and components. A workspace (ngo, gov, health, research) remains who you are; a platform is what you are doing.
- **Empty platforms are honest:** where an organisation has no application in a platform yet, the sidebar says so and links to the roadmap rather than showing a mock.
- **Ship behind a flag** (`NEXT_PUBLIC_PLATFORM_RAIL`), default off, with the existing e2e suite run in both states.

This is designed, not built: it touches the frame every signed-in page uses and should be reviewed before it is written.

## Order of work

1. **Ontology v0 (foundation).** A typed registry (`src/lib/ontology/`) of object types, links and actions that names what the database already holds. No schema change. Kaju's tool definitions and the Record Explorer read it.
2. **Platform rail** as designed above, behind its flag.
3. **Sangam: Record Explorer** on real records: any animal, event, organisation or claim and what it links to, using the ontology registry and existing RLS. The public site's explorer (`src/survey/RecordExplorer.tsx`) is the interaction model.
4. **Sangam: unified encounters and structured observations** (P1 and P2 of the data audit). Requires migrations: owner approval first.
5. **Chakra: contracts as first-class records** (rates and required evidence drive package checks), then work orders.
6. **Drishti: layers and saved views** on the existing spatial engine; Kaju answers that return a map layer or chart.
7. **Kaju: evaluations** (fixed question sets with known answers) before any model is switched on for an institution.
8. **Research track, not scheduled:** entity resolution and re-identification, population and transmission models, intervention simulation and optimisation, outcome evaluation. Each ships with its method, validation and uncertainty, or does not ship.

## Rules that hold throughout
- No fabricated contracts, partners, accuracy figures, discoveries or outcomes. Imported records are labelled as imported.
- Public demonstrations use illustrative records and say so.
- Institutions own their records; use is set by contract and enforced by permission.
- No migration, production deploy or workflow change without the owner asking for it.

## Implemented in the signed-in app (December 2026, Junewell)

The company is Junewell; StrayPaw is the legacy name. This section records what the four-platform work added to
the authenticated product. It is behind a flag, so production is unchanged until the flag is set.

**Flag.** `NEXT_PUBLIC_PLATFORMS=on`, or any build with `MARKETING_EXPERIENCE=survey` (`next.config.mjs`). Off: the
frame is exactly as before and `e2e/platforms.spec.ts` skips.

**One frame, four platforms** (`src/nx/platforms.ts`, `src/nx/Shell.tsx`, `src/nx/platforms.css`).
- The rail's platform switcher: Sangam, Drishti, Chakra, Kaju, each with its glyph and accent. It replaces the old
  Workspace and Kaju rail buttons. On a phone the same four sit at the top of the Menu sheet.
- A page belongs to one platform, decided by its path (`pfOf`). No URL changed:
  - Sangam: `/sangam…`, `/ngo/import`, `/research/datasets`, `/gov/data-requests`
  - Drishti: `/drishti`, `/research/maps|explore|studies|reports`, `/gov/overview`, `/gov/surveillance`, `/health/surveillance`
  - Kaju: `/kaju…`
  - Chakra: everything else (programmes, cases, contracts, verification, submissions, clinical and laboratory work)
- The sidebar lists the open workspace's pages for the current platform, so it is the same organisation, role
  rules and records throughout. An organisation with no Chakra pages (a research unit) is not shown Chakra.
- Shared across platforms and unchanged: organisation menu, ⌘K search (now also finds Sangam and Drishti pages),
  notifications, work tabs (Sangam records become tabs), channels, the contextual Kaju panel (⌘J).

**Shared ontology** (`src/lib/ontology/registry.ts`, checked by `scripts/test-ontology.ts`).
Thirteen object types (Animal, Organisation, Location, Procedure, Vaccination, Evidence, Programme, Contract,
Claim, Verification, User, Event, Dataset) mapped onto the tables that already exist, per kind of organisation,
with properties, links, provenance and access notes. No table, column, policy or migration was added.

**Sangam.**
- Record Explorer `/sangam`: object types with counts, a searchable paged table, and a record panel with
  properties, provenance and linked records grouped by relationship. Following a link moves the selection, so a
  person can walk animal → case → claim → package. All reads go through the browser client under the member's own
  session; row-level security decides the result. Signed out it shows no records and no sample table.
- Record page `/sangam/[type]/[id]`, Ontology `/sangam/ontology`, Sources and lineage `/sangam/sources`.

**Drishti.** `/drishti`: an operator gets its animals on the existing MapLibre map (`AnimalMap`, `org_animals`)
with the register's filters as layers; programme bodies, facilities and research units get the existing programme
area map. No model, forecast or estimate was added.

**Chakra.** The existing programme, contract, verification and submission pages, grouped under one platform.
Claims and packages are verification records; Junewell does not process payments.

**Kaju.** Unchanged engine, tools and confirmation gate. The record selected in Sangam is passed as Kaju's subject.

**Not verified.** No test credentials were available in the build session, so the Record Explorer and the
operator map were exercised signed out and by the registry test only. They need a signed-in pass on staging for
each kind of organisation before the flag is set anywhere real.

**Departures from DESIGN.md.** DESIGN.md describes the legacy public site (one face, DM Sans, no serif). The
Junewell public site uses Newsreader for display with Hanken Grotesk for text, on purpose, to give the company a
voice distinct from the product; the signed-in app keeps its own single sans face and tokens. The app's shell is a
rail and sidebar (already true before this work), not the single ink bar DESIGN.md describes for the older shell.
Platform accents are limited to the switcher, the breadcrumb and selection marks.

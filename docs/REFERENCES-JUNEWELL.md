# Reference product patterns for Junewell

Researched 2026-12-08. **Method limit:** direct page fetches were blocked by the session network for every host tried (palantir.com, docs.atlan.com, docs.dagster.io, docs.databricks.com, help.felt.com, docs.carto.com, docs.n8n.io). Everything below comes from web-search excerpts of the linked documentation pages, not from reading the full pages or using the products. Items marked *not verified* had no documentation excerpt.

## Positioning / shell (Palantir, Anduril, Databricks, Snowflake, Scale AI)

- Snowflake Snowsight: one left navigation with grouped categories (e.g. Catalog » Explorer, Ingestion, Manage); account menu at the bottom for role switching; up to three pages can be pinned. https://docs.snowflake.com/en/user-guide/ui-snowsight-navigation
- Anduril Lattice: data model is entities (assets, tracks, geos, sensors) plus a separate Tasks API; every entity event is a state change in one shared operating picture. https://www.elastic.co/docs/reference/integrations/anduril_lattice (third-party integration doc)
- Scale GenAI Platform: evaluation combines automated evaluators with human reviewers. https://scale.com/evaluation/enterprise
- Foundry workspace sidebar/app portal, Databricks sidebar and workspace switcher: *not verified*.

## Sangam (Foundry Ontology, Atlan, Dagster, Unity Catalog)

- Foundry Object Explorer: one search bar over the whole ontology returns objects, object types, saved explorations and lists; a saved exploration stores search terms, filters and layout, is private by default, and is reopened from an "Explorations" dropdown in the top bar. https://palantir.com/docs/foundry/object-explorer/search-objects/ , https://palantir.com/docs/foundry/object-explorer/save-explorations/
- Foundry Object Views: every object type gets an automatic standard view; prominent properties at the top; linked objects grouped by link type with inline property preview and a side-panel preview of a single linked object; views exist in "full" and "panel" forms. https://palantir.com/docs/foundry/object-views/standard-object-views/ , https://www.palantir.com/docs/foundry/object-views/config-overview
- Foundry action types: parameters (inputs) → rules (edits) → submission criteria (conditions, including group membership, that must all pass before submit). Action log stores each submitted action as an object (decision record); edit history separately records user edits per object and must be enabled. https://palantir.com/docs/foundry/action-types/submission-criteria/ , https://palantir.com/docs/foundry/action-types/action-log/ , https://palantir.com/docs/foundry/object-edits/user-edit-history/
- Atlan: discovery page has a left filter menu (certificate: Verified / Draft / Deprecated / none; owner; tags); asset profile overview shows description, certificate, owner, lineage preview and related assets; a right sidebar has Overview, Lineage and other tabs, configurable per persona. Lineage graph expands upstream or downstream; "View impact" lists affected assets. https://docs.atlan.com/product/capabilities/discovery/concepts/what-are-asset-profiles , https://docs.atlan.com/product/capabilities/discovery/how-tos/use-the-filters-menu , https://docs.atlan.com/product/capabilities/lineage/how-tos/view-lineage
- Dagster: global asset lineage across all code locations, reachable from the catalog or an asset's Lineage tab. Run details page = stats (ID, status, duration) + step timeline (failed step in red) + event log; "Re-execute from failure" skips completed steps. https://docs.dagster.io/guides/build/assets/asset-catalog , https://docs.dagster.io/concepts/webserver/ui
- Databricks Catalog Explorer: per-table tabs include Columns, Sample Data, Details, History, Insights (frequent queries and users), Lineage; the lineage graph opens at one level and expands per node with "+". https://docs.databricks.com/aws/en/catalog-explorer/ , https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-lineage

## Drishti (Felt, CARTO, Hex, ArcGIS Map Viewer)

- Felt: the legend is the left panel; each layer's panel has Style, Filter, Components and Data tabs; filters hide features without altering data; viewer-facing filter components live in the legend. Dashboard components (statistic, bar, line, histogram, time series) cross-filter: selecting a bar filters the map and the other charts. https://help.felt.com/getting-started/tour-the-interface , https://help.felt.com/layers/filters , https://help.felt.com/dashboards-and-apps/components
- Felt AI: styles layers, adds filters and dashboard components, drafts editable SQL and popup code. https://help.felt.com/felt-ai/getting-started-with-felt-ai
- CARTO Builder: widgets compute either for the viewport or for the full source (global); some widgets cross-filter layers and other widgets. SQL parameters are named placeholders linked to SQL sources, set by viewers in a parameter bar above the map; the editor chooses which controls are published. https://docs.carto.com/carto-user-manual/maps/widgets , https://docs.carto.com/carto-user-manual/maps/sql-parameters
- ArcGIS Map Viewer: two vertical toolbars — Contents (dark; map-level: layers, basemap, legend) and Settings (light; options for the selected layer: pop-ups, filter, clustering, labels). https://doc.arcgis.com/en/arcgis-online/get-started/get-started-with-mv.htm
- Hex: inputs are defined in the Notebook view and optionally placed in the App; the App builder auto-generates a layout from the notebook; input values can be set through URL parameters. https://learn.hex.tech/docs/share-insights/apps/app-builder

## Chakra (OpenGov Procurement, Workshop, Retool)

- OpenGov Procurement: one system from solicitation drafting and posting, through vendor questions and evaluation, to published award recommendation and contract management (source: City of Phoenix FAQ, not OpenGov docs). https://phoenix.gov/administration/departments/finance/procurement/new-procurement-portal-faqs.html . Stage-gate UI, approval routing and scorecard screens: *not verified*.
- Foundry Workshop "inbox" pattern: Object Table + Filter List + Object View + action-backed Button Group; the table outputs an active object (highlighted row) and selected objects (checked rows) that drive the other widgets. https://www.palantir.com/docs/foundry/workshop/getting-started/ , https://palantir.com/docs/foundry/workshop/widgets-object-table/
- Workshop has Action Log Timeline and Edit History widgets for showing history on a record. https://palantir.com/docs/foundry/workshop-widgets/action-log-timeline/
- Retool: a User Task block pauses a workflow and creates a task with a direct URL, optional expiry and permissions; tasks can be completed, reassigned or cancelled. Apps keep a version/release history with revert. https://docs.retool.com/workflows/guides/user-tasks , https://docs.retool.com/docs/release-management

## Kaju (Palantir AIP, Dust, n8n)

- AIP Logic: functions are built from blocks (Use LLM, apply action, execute function, create variable, loops, conditionals). The LLM can only request tools; the platform executes them under the invoking user's permissions. Ontology edits are either applied automatically or staged as proposals for human review. A Run panel shows recent runs and unit tests. https://palantir.com/docs/foundry/logic/concepts , https://palantir.com/docs/foundry/logic/getting-started/
- AIP Evals internals and Agent Studio (now named Chatbot Studio) screens: *not verified*. https://www.palantir.com/docs/foundry/aip/aip-features
- Dust: an agent = instructions + tools + knowledge; knowledge modes are search, include whole documents, query tables, extract data; an agent is usable only by members of every Space it draws on. https://docs.dust.tt/docs/quickstart-agent
- n8n: executions list across workflows and per workflow, filtered by status (Failed, Running, Success, Waiting) and start time; failed executions can be retried; "Send and wait for response" pauses a run for Approve/Disapprove and can gate AI Agent tool calls. https://docs.n8n.io/workflows/executions/all-executions , https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-langchain.chat

## Patterns to adopt

1. **Shell:** one left rail with the platform switcher at the top (Sangam, Drishti, Chakra, Kaju), grouped navigation per platform, account/role menu at the bottom, up to three user-pinned pages.
2. **Global search:** one search box returning records, record types and saved views, grouped by kind; hidden types never appear.
3. **Saved views:** a saved view stores query + filters + layout, is private by default and shareable, and is listed in a top-bar dropdown.
4. **Record view:** header with type, title, status badge and key properties; then linked records grouped by relationship type with counts; every record type gets this view automatically from the ontology.
5. **Two sizes:** every record view has a full page and a side-panel form; lists and maps open the panel, the panel links to the page.
6. **Explorer layout:** left filter column (status, owner, tags, type), results table in the middle, record panel on the right.
7. **Changes as actions:** every write is a named action with inputs, validation conditions shown before submit, and a stored decision record (who, when, inputs).
8. **Two histories:** on each record show "Decisions" (action timeline) separately from "Edits" (field-level changes), and label pipeline-driven changes as such.
9. **Lineage:** open at one level around the record, expand per node, with an "impact" list of downstream records.
10. **Drishti panels:** left panel = layers and legend with per-layer Style / Filter / Data tabs; right panel = settings or record for the current selection; filters never modify data.
11. **Drishti widgets:** each widget states whether it counts the viewport or the whole dataset; selecting a chart segment filters the map and other widgets; filter state lives in the URL.
12. **Chakra work queue:** table + filters + record panel + action buttons; stage shown as an ordered stepper (solicitation → evaluation → award → contract); approvals are tasks with assignee, due date, direct link and reassign.
13. **Kaju approvals:** agents only request tools; tools run with the requesting user's permissions; any write becomes a proposal with Approve/Reject before it is applied.
14. **Kaju runs:** runs list with status filter (failed, running, succeeded, waiting for review), per-run step timeline and log, retry from the failed step.

## What was built from these references

| Pattern (reference) | Where it is in Junewell |
|---|---|
| Platform switcher at the top of a persistent left rail (Foundry, Databricks) | `src/nx/Shell.tsx` rail, `src/nx/platforms.ts` |
| Object explorer: types on the left, table in the middle, record panel on the right (Foundry Object Explorer, Atlan) | `/sangam`, `src/nx/pages/sangam/Explorer.tsx` |
| Record view: header, key properties, then linked records grouped by relationship with counts; side panel and full page (Foundry object views) | `RecordBody` in `src/nx/pages/sangam/parts.tsx`, `/sangam/[type]/[id]` |
| Ontology as a registry of types, properties and links, shown as a graph beside its definition (Foundry Ontology Manager) | `src/lib/ontology/registry.ts`, `/sangam/ontology` |
| Lineage and governance stated per asset (Atlan, Dagster asset catalog) | `/sangam/sources`, provenance and access on every record |
| Map takes the page, layers and legend on the left (Felt, CARTO) | `/drishti` |
| Review queue with stage, exceptions and a named decision (OpenGov, Foundry operational apps) | existing Chakra verification pages, kept and grouped |
| AI proposes, a person approves; steps are shown (AIP, Dust) | existing Kaju confirmation gate; Sangam passes the selected record as context |

Not adopted: pipeline builders, notebook-style analysis and agent builders. They are listed on the public site as
in development or research, and nothing in the app pretends to be them.

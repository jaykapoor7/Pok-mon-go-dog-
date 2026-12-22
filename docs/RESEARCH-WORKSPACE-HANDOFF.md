# Research workspace: handoff

Branch `research-workspace-wvs`, 22 December 2026. This repository is public: never commit access codes, invitees' email
addresses, meeting notes or partner records. The owner gives the invitees' details in the prompt.

## Goal

A demonstration workspace, "WVS Research & Intelligence", inside the existing signed-in app, for two invited
epidemiology and field-operations researchers. They explore it alone. It must read as mature scientific and geospatial
infrastructure, show methods and uncertainty openly, and claim no partnership (no WVS logo, no "integration" that is live).

## Decisions already made

1. **Data.** Simulated field dataset plus openly published survey data. No record of a partner agreeing to share
   animal-level records was found, so none is used; only programme totals already on the public site appear.
   Every screen, map and export says "Simulated".
2. **Areas** are 20 invented areas on a 12 by 9 km grid placed at Coimbatore. The database has no Coimbatore ward boundaries.
   Never call them municipal wards.
3. **Tenancy.** A `research` organisation in `oh_organisations`; members have the existing `analyst` role.
4. **Sign-in.** The existing email and six-character code, with an expiry, a landing page and a "managed" mark.
   Managed codes are never emailed, renamed or revived by the public forms. Hand out `/sign-in?code=1`.
5. **Kaju** answers under `/research/workspace` from the dataset by written rules. No language model runs, and the reply says so.
6. **Honesty about models.** No transmission model, deterministic or agent-based, exists. `population-projection` is
   described, not built. `reidentification-traits` has hand-set weights: call it a rule-based score, not trained machine
   learning, whatever the registry's `kind` says. Photo matching (AnimalID) has no measured accuracy. All evaluations are
   on simulated data; nothing is validated in the field.

## Done (type-checks; not yet run end to end)

| File | What it is |
|---|---|
| `supabase/migrations/20261222100000_research_workspaces.sql` | `research_datasets` (select-only under RLS), code expiry, and issue, claim and revoke functions for the server only |
| `src/research/simulate.ts`, `types.ts` | Seeded dataset and its contract |
| `src/research/analysis.ts` | Every figure: area rows, totals, attention rules, completeness, months, recency, hotspots, clusters, duplicate pairs, plan, strategies, sensitivity, forecast, check against truth |
| `src/research/ingest.ts` | CSV reading, column mapping, normalising, placing, repeats, matching, export, and an example file |
| `src/research/published.ts` | Published surveys with sources and licences |
| `src/research/answers.ts`, `server.ts` | Kaju's grounded answers and the server read |
| `src/research/export.ts`, `src/app/api/research/areas/route.ts` | Area results as JSON, CSV or GeoJSON with the caller's token |
| `scripts/research/build-seed.ts`, `supabase/seed/research_workspace_demo.sql` | The organisation and both datasets |
| `src/app/api/{join,access/start,access/request,ai}/route.ts`, `AuthProvider.tsx`, `Enter.tsx` | Managed codes, landing page and the research branch of Kaju |

Figures to expect from `areaRows` and `totals` with no filter: 20 areas, 15 surveyed, 11 of them usable; 1,335 registered; estimate
3,048 (2,922 to 3,300); coverage 49.4% (479 of 970 seen); 1,261 bites; 22 confirmed, 19 negative, 46 suspected.
Simulated truth: 12 of 15 population intervals contain it; usable surveys average 5.4% low.

## To build

Routes `/research/workspace` and `/research/workspace/[section]`, with a client layout that reads the datasets once
(`unpackField`) and holds the filters, so they survive moving between sections. Components in `src/nx/pages/lab/`.
Use only functions from `src/research/analysis.ts` for figures. Follow DESIGN.md 4.0 (type and 8-point scales, calm surfaces).

1. **Overview.** Map first: MapLibre with `underlay` from `src/components/map/basemap.ts` and the ground used in
   `src/nx/AnimalMap.tsx`. Area shading by a chosen measure, hatching for unknown, layers per record type, click an area to
   filter, a permanent "Simulated data" mark. Filters for area, dates and record type. Totals, monthly trend, completeness,
   attention list with reasons, area table, suggested questions.
2. **Population.** Recorded against estimated, intervals per area, density, clusters, survey coverage, unsurveyed areas,
   possible duplicates side by side (decisions stay in the tab), check against simulated truth, published surveys.
   The total's interval is sampling error only and misses shared bias: say so.
3. **Vaccination.** Coverage only where a survey exists, otherwise "No valid denominator". Rounds, recency, repeat doses,
   the share of doses linked to an animal, underserved areas.
4. **Surveillance.** Bites over time, Gi* hotspots, suspected, confirmed and negative kept apart, return matrix (missing is
   unknown, not zero), testing gaps, coverage against bite rate with "no causal claim", forecast shown beside its naive
   comparison, which it does not beat.
5. **Scenarios.** Teams, days, rate, target and population bound; three strategies; sensitivity grid; areas excluded and why.
6. **Models and methods.** For every method: input data, methodology, parameters, assumptions, outputs, limits, validation
   status, provenance. Separate deterministic rules, statistical models, optimisation, AI agent and simulation. State plainly
   what does not exist. Accept `?model=<id>`.
7. **Data and integration.** The ingestion steps run live on the example file or a file the person picks (it stays in the
   browser), editable mapping, held rows with reasons, quality, provenance, downloads, API. Label it "Demonstration, not a
   live integration". `h3-js` supplies `cellOf`.
8. **Proposed studies.** Six, labelled proposed: ward population estimation, coverage assessment, surveillance completeness,
   spatial prioritisation, identity resolution, comparative epidemiological modelling. Each with question, data, method, outputs.

Shell work: a research organisation that holds a dataset gets this section list as its sidebar and phone tabs, opens at
`/research/workspace`, and is sent there from `/home` and the other `/research/*` pages. Hide places that would be empty for it
(platform switcher, channels, global search, settings, full Kaju page, voice). Add `QUESTIONS` to `startersFor` in
`src/nx/kaju/here.ts`. Signed out, show sign-in; when access has ended, say so.

## To verify, before calling it finished

- Add the migration to `scripts/db-tests/run.mjs` and test as different people: a member reads; a non-member, an anonymous
  caller, an expired and a revoked member do not; nobody can insert, update or delete; clients cannot call issue, claim or revoke.
- Add tests for the figures above, for `ingest`, and for every `QUESTIONS` answer.
- Run both sign-ins separately in a browser against a real local stack, not mocks: PostgreSQL 16, PostgREST (v13.0.4) and
  Supabase Auth (v2.177.0) publish Linux binaries on GitHub. Test the landing page, wrong code, another person's code, expiry and revocation.
- Playwright on desktop and Pixel 7: every filter, layer, link and control; axe; dark theme; no dead controls.
- Existing sign-in, `/api/access/*` and Kaju on other pages still work. `tsc`, eslint, `test:db`, `test:models`, `test:routes`, build.
- Check that `check_own_rate_limit` accepts the action name `research-areas`.

## Release: ask the owner first

CLAUDE.md forbids production deploys and migrations unless specifically asked. Preview links need a Vercel login, so invitees can only use
the production domain. When everything passes, ask once, listing these steps, then do them **in this order**:

1. Apply the migration. It must precede the code: the new sign-in code reads the new columns.
2. Load `supabase/seed/research_workspace_demo.sql`.
3. Merge and deploy; wait for `/api/health` to report the commit.
4. Issue each code with `research_access_issue` (30 days unless told otherwise), made with a cryptographic generator from
   `ABCDEFGHJKMNPQRSTUVWXYZ23456789`. Keep codes out of files, commits, logs and URLs; give them to the owner once, privately.
5. Check both sign-ins in production, then reissue nothing and email nobody.

Final report to the owner: URL, both credentials, capabilities, provenance and limits, methods, a short walkthrough to
share, test results, and what remains unverified.

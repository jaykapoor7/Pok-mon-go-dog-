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

## Data, analysis and access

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

Figures to expect with no filter: 20 areas, 15 surveyed, 11 of them usable; 1,335 registered. Estimates cover the 11 usable areas
only: 2,563 dogs (2,452 to 2,750), coverage 50.5% (47.4% to 53.5%), 513 dogs short of the target; 1,261 bites; 22 confirmed, 19 negative,
46 suspected. Simulated truth for those areas: 2,782 dogs and 46.9%, both just outside. Why: `docs/RESEARCH-METHODS-AUDIT.md`.

`findings.ts` turns the figures into findings (what, why, how sure, what to do), `kinds.ts` holds the four labels every number carries,
and `evaluation.json` is written by `scripts/research-evaluate.ts`. Rerun that script after any change to an estimator or the simulator.

## Built

`/research/workspace` and seven sections (`population`, `vaccination`, `surveillance`, `scenarios`, `methods`, `data`, `studies`),
in `src/nx/pages/lab/`. `Frame.tsx` reads the datasets once, holds the filters and says why nothing is shown when access is
closed. Figures come only from `src/research/analysis.ts`; methods, studies and suggested questions from the files of those names
in `src/research/`. A research organisation that holds a dataset sees only these sections.

Changed on the way, and why:
- **Simulator 1.1.0.** The search for a dog's position started at the grid corner, so one area's dogs were stacked there. Positions
  moved; every count and estimate is unchanged. Suggested duplicate pairs are now 119 (52 right of 55 real), animal groups 2.
- **Expiry follows the account**, not only its email address (`claimed_by`), and a replacement code ends the old membership.
- **`research_access()`** tells the app whether the signed-in person's access is open and until when, never the code.
- **The API uses the limiter's `file-export` action** (20 in ten minutes). The limiter refuses names it does not know, so
  `research-areas` would always have been refused.
- **Ear notch is no longer guessed from a "sterilised" column** when a file is imported.

### How the pages are laid out

One idea on screen at a time. Each section opens on a short view and the rest sit behind a selector (`Views` in `ui.tsx`), kept in the address as `?view=`; old `#part` links still land on the right view. A finding shows its claim, its picture and what to do; why, and how sure, fold underneath (`Reasons`). Longer tables fold in `More`. What is never folded: the kind of every number, "Simulated data" beside each title, the absence of a transmission model, and the line at the foot of every page about field testing. Motion only explains a choice (the selector glides, a view enters from the side it was chosen from) and stops under reduced motion.

## Verified, and how to repeat it

- `npm run test:db`: members read; outsiders, anonymous callers, expired and revoked members do not; nobody writes; clients cannot
  issue, claim or revoke; changing the account's email does not outlive expiry.
- `npm run test:research`: headline figures, Chapman and Wilson worked by hand, programme intervals over 60 simulated programmes, findings, labels on exports, filters, plans, import, every suggested question.
- `e2e/research/`: sign-in limits per address and per person, the API limit, isolation between two organisations, both sign-ins, wrong code, another person's code, expiry, revocation, return with a new code, every filter,
  layer, link and control, axe in both themes, Pixel 7 and 1440 px. They need a local PostgreSQL 16, PostgREST v13.0.4 and Supabase
  Auth v2.177.0 behind one address, given as `RESEARCH_API` and `RESEARCH_SERVICE_KEY`, and are skipped without them.

Not verified: any method against field data; production itself, until release; Safari and Firefox.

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

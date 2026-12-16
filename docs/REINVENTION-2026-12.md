# Junewell website reinvention (December 2026)

Working document for the "one infrastructure, living systems" brief. Recent
decisions override older documents (HOMEPAGE-STORYBOARD.md, PLATFORMS.md).

## What changes and why

- Sangam, Drishti, Chakra and Kaju stop being public product brands. The
  public site presents one system with four capabilities: data
  infrastructure, scientific intelligence, operational infrastructure and an
  integrated agent. Internal identifiers, routes inside the signed-in product,
  database names and APIs keep their names. Old public URLs redirect.
- The painted watercolour language and the painted city are retired from the
  homepage. They read as illustration of a place; the brief asks for the real
  world, measured.
- Dogs appear in one place: the canine-health case study and the first
  applied use case in the application explorer.

## Creative concept: a measured landscape

The site is built from real ground. Each scene is a block of a real
landscape cut out of the Earth, made from Sentinel-2 imagery, terrain
elevation and OpenStreetMap features, set on the page like a specimen. The
same block is read in several ways as the visitor scrolls: as a photograph,
as relief and contours, as vegetation and temperature, as records and their
relationships, as modelled risk over time, and as a plan of action.

Opening alternatives tried (lab renders in the review notes):
1. Specimen on mist, three-quarter view. Clear and scientific; reads small.
2. Plan view descending from above. Reads as a map, not a world.
3. Low, full-bleed view across the plains to the Nilgiri escarpment. Immersive.
Chosen: 3, pulling back into 1 on the first scroll, so the first gesture
turns a landscape into a model of a landscape.

## The hero region

Nilgiris escarpment and Bhavani plains, Tamil Nadu (76.66-77.14 E,
11.17-11.60 N, about 52 x 48 km). One block holds a montane plateau
(Udhagamandalam, Doddabetta 2,637 m), the escarpment, Mudumalai,
Bandipur and Sathyamangalam protected areas, the Bhavanisagar reservoir,
the Moyar and Bhavani rivers, and farmed plains with 195 mapped villages
and the towns of Mettupalayam, Karamadai and Annur. Wildlife, livestock,
water, settlements and people in one frame.

## Data sources and honesty rules

- Imagery: Copernicus Sentinel-2 L2A, 21 February 2025, via the AWS open
  data bucket (sentinel-cogs). Attribution: "Contains modified Copernicus
  Sentinel data 2025".
- Elevation: AWS Terrain Tiles (terrarium), mostly SRTM.
- Features: OpenStreetMap contributors (ODbL), via OpenFreeMap tiles.
- Vegetation (NDVI), water (NDWI) and built-up (NDBI) indices are computed
  from the Sentinel-2 bands.
- Temperature is modelled from elevation with the standard lapse rate
  (6.5 C per km, anchored at 27 C at 300 m). It is shown as a model.
- Livestock populations, health observations, outbreak dynamics and
  interventions in the scenario are simulated, seeded and labelled
  "Illustrative scenario. Simulated data." on screen.
- Vertical exaggeration (2.2x) is stated beside every terrain view.

Pipeline: scripts/atlas (see README there).

## Homepage storyboard

One persistent WebGL stage (`src/atlas/engine`) holds the hero block for the
whole story. Scroll position is a single number `u` in screen-sized units;
camera poses (`src/atlas/home/beats.ts`) and surface states are interpolated
between beats, so the landscape never cuts. Copy lives in
`src/atlas/home/copy.ts`.

| u | Chapter | Camera | Surface |
|---|---|---|---|
| 0 | A better understanding of life. | Low, full-bleed across the plains to the escarpment | Sentinel-2 photograph |
| 1 | Health does not exist in isolation. | Pulls back to the block as a specimen | Photograph, relief |
| 2 to 5.15 | Water, habitat, temperature, villages and herds, where they meet | Orbits to each subject | Water, protected areas, lapse-rate temperature, villages and herds, then the overlap |
| 6.05 to 8.2 | Each institution sees one part. Integrated, related, one history | Settles over the plains | Records appear by source, are matched, linked, and one herd's history reads in order |
| 9.1 | Infrastructure for understanding the living world. | Wide | Six-step loop: observe, integrate, relate, model, act, measure |
| 10.2 | Seeing what was previously invisible. | High over the outbreak | Simulated risk by day, uncertainty hatched, time control |
| 11.35 | From intelligence to action. | Closer | Strategy comparison, plan list by area, approval |
| 12.5 | Intelligence through conversation. | Same ground | The agent answers the brief's question, shows evidence and stops for approval |

Below the story, in normal flow (`Chapters.tsx`, `Applications.tsx`):
one infrastructure, many applications (six real regions, canine "In use",
the rest "Potential application"); evidence and the canine case study;
built for consequential decisions; closing line and three pathways.

## Visual system

- Ground: the real landscape is the only illustration. Mist (#e4e6e1) behind
  specimens, basalt (#121a18) when the story turns analytical.
- Type: Geist for text and headings, Geist Mono for measured values, and
  Newsreader italic only for water and protected-area names, as on a map.
- Marks: points for records, arcs for relationships, DOM labels for names,
  hatching for uncertainty. No icons, no cards in the story.
- Motion: camera travel and surface changes only, eased toward the scroll
  target. Reduced motion jumps between beats and shows a still poster.

## Technical plan and performance

- three.js 0.187 (already a dependency), imported dynamically so the page
  text and poster render before any 3D code loads. No other new libraries.
- Adaptive device pixel ratio, rendering suspended when the stage is off
  screen, regions cached (three at most, imagery released on eviction).
- Elevation stored as 16-bit in WebP with quantised low bits: 1,292 kB to
  537 kB for all regions with steps under 0.6 m.
- Non-WebGL fallback: the poster image and all copy in the document, so the
  page reads in full with scripts or WebGL off.
- Measured on a local production build: desktop transfer before load 972 kB
  to 699 kB; phone (about 6 Mbps, 150 ms latency) 948 kB to 674 kB, load
  1.95 s to 1.59 s; LCP about 0.16 s desktop and 1.0 s phone. The story
  adds 440 to 640 kB once it starts.

## Illustrative scenario

`scripts/atlas/scenario.mjs` writes `public/atlas/hero/scenario.json`,
seeded so every build is identical. Assumptions (also shown on screen):

- Herds placed around the region's real villages, aggregated to H3 res 7.
- A vector-borne disease of cattle, SEIR, latent 7 days, infectious 14.
- Distance-decay transmission (3 km scale, 12 km cap) scaled by vector
  suitability from modelled temperature and Sentinel-2 surface water.
- Cattle trade couples villages sharing a market town.
- 40% of infected herds reported, 2 to 6 days after onset.
- Vaccination 1,500 head a day from day 24, 80% protective after 10 days.
- 48 runs per strategy (none, ring, guided); bands are the 5th to 95th
  percentile.

Nothing in it is observed data, and the screen says so.

## Changes in this pass

- New homepage (`src/atlas`), replacing the painted homepage.
- `/technology` replaces the four platform pages and the platform overview;
  `/platform`, `/platforms/*` and `/ai` redirect to it in the survey build.
- Navigation: Technology, Applications, Science, Company.
- Public copy no longer uses Sangam, Drishti, Chakra or Kaju as brands; the
  signed-in product keeps its names.
- Removed 46 unreachable files (about 334 kB of source) from the old
  homepage, platform pages and an unused workspace prototype.

## Verification (16 December 2026, local production build)

- TypeScript and ESLint clean; `next build` passes.
- End-to-end: 108 passed, 26 skipped (platforms, keyboard, marketing, accessibility).
- axe on 47 routes at desktop and phone width: no serious or critical issues.
- No horizontal overflow on 47 routes at 320, 390, 768 and 1280 px.
- Story reviewed by screenshot at 1440x900, 1280x720, 1024x768, 768x1024
  and 390x844.
- Reduced motion: every beat is reached in one step, no camera travel.
- Keyboard: every stop is on screen and fully visible; focus brings its
  chapter into view, and the outbreak time control follows the loop in tab
  order.

## Limitations

- Disease, herds, reports and interventions are simulated. No WOAH or FAO
  outbreak data is used; fetching WAHIS was blocked earlier and not retried.
- Livestock and other non-canine applications are shown as potential
  applications only.
- The signed-in product was not tested in this pass (no test credentials).
- Tested in Chromium only, with software WebGL; real GPU and Safari
  behaviour are unverified.
- Some inner pages still carry the older painted style.

## Toward a species-agnostic ontology (future engineering, not started)

The operational product is built around dogs:

- The `dogs` table is referenced in over 100 migration lines across 60
  migrations, and read from about 70 places in the app.
- CHECK constraints and enums use canine vocabularies (ABC sterilisation,
  ARV, dog sizes and coat colours).
- ABC programme logic, the import taxonomy and the agent's system prompt
  assume individual dogs.

A general model would add an `animals` concept with a species field and a
`population_units` concept (herd, flock, colony, pond) that animals belong
to, with observations, cases and interventions attachable to either. A
non-destructive path: add the new tables and views alongside `dogs`, map
`dogs` into them through a view, move reads gradually, and keep every
existing identifier. This needs separate approval and is out of scope for
the website.

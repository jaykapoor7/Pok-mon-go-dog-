# Junewell homepage, second direction: the living collection (December 2026)

Supersedes the homepage parts of REINVENTION-2026-12.md. The terrain atlas
read as a geography lesson about one region. This direction starts from the
animals and the institutions that care for them, and shows the technology
acting on them.

## What the visitor should understand

1. In five seconds: Junewell builds data and intelligence infrastructure
   across animal health, agriculture and public health. The domain is broad:
   cattle, poultry, fish, small ruminants, dogs, wildlife.
2. In thirty seconds: how it works. Observations about a real animal become
   a structured record, records connect into populations and places, models
   read the population, and an institution acts on the result.
3. Then: where it applies, what the product looks like, what has been
   demonstrated (canine health in India), and how to work with us.

## Visual language

- Skins (17 December 2026), after the owner asked for real eyes and
  features. Every animal now wears its own scanned or painted texture
  (eyes, markings, comb, scales), one WebP per species beside its model.
  One shared material still carries the sweep, section cut and baked
  ambient occlusion. Herds and crowds shade each instance's skin a little
  differently so they read as many animals (`COATS` in `world.ts`).
- The 3D chapters stand in a landscape, not a void: a sky with a low sun
  behind the animals and thin evening cloud, three ranges of hills (the
  middle one wooded) fading into mist, a matte ground (Lambert, so it never
  reads pale at grazing angles) with grass in patches and drier ground, and
  about 50,000 fine blades of grass around the collection that move in the
  air. Hills and grass sink away for the map chapters; nothing moves under
  reduced motion. A green field at dusk for the opening, a teal map for connect,
  analyse and act, and one landscape per application: pasture, straw, pond,
  terracotta street, dry hills, forest. The world sets `--env` and
  `--env-h` on the section so the reading shade behind the words follows.
- Below the 3D chapters: petrol blue for the product, sandstone for the
  first application, and the closing lineup on a field at dusk
  (`public/specimen/drawer*.webp`, rendered from the same models and
  lights), fading into the deep green footer.
- Data is drawn as instrument marks: hairline contours, section lines,
  callouts and ticks in glacier blue; amber only for a finding that needs
  attention. No glows, no particles.
- Motion is a measuring sweep. A section plane passes over the animals and
  leaves contour lines behind it: things being measured.

## Hero concepts considered

1. Single specimen, scanned. Most dramatic, but one species says "cattle
   company".
2. Specimens standing on the real terrain block. Joins biology and
   geography, but brings back the map-lesson problem and clutters the type.
3. The collection. Six species at real relative scale, grouped like a
   museum hall, receding into the dark, with the headline set in the open
   floor. Breadth is legible at once and the type has room. Chosen.

## Homepage storyboard

| Chapter | What happens | Purpose |
|---|---|---|
| 01 Company | The collection in low raking light. A section sweep passes across it, contouring each animal. | Breadth of the domain; "we measure living systems". |
| 02 Technology | The camera walks to one cow. Observe: the sweep pins five observation types to the body. Structure: the callouts leave the animal and become one record. Connect: the animal becomes a herd on three farms, linked to a clinic and a laboratory. Analyse: the floor becomes a density surface and the herd is read as a population. Act: a plan is prepared and waits for approval. | How the technology works, in one continuous transformation. |
| 03 Applications | One plinth. Six species pass through it by section dissolve: livestock, poultry, aquaculture, canine health, small ruminants, wildlife. Each names the problem, what the infrastructure enables, and its true status. | One infrastructure, many applications. |
| 04 In action | Real screens from the public workspace, in a pinned tour: map, records, model, plan, agent. | What the product is. |
| 05 Evidence | Canine health in India as the first demonstrated application, with agreed figures, the field app and partners. | Credibility. |
| 06 Work with us | Who it is for and three pathways, closing on the collection, now measured. | Conversion. |

Status labels: Canine health is Demonstrated (in use by organisations).
Livestock is Prospective.
Poultry, aquaculture, small ruminants and wildlife are Prospective.

## 3D assets and licences

Models are from Objaverse (Sketchfab uploads with recorded licences),
chosen by rendering candidates in one material and judging them by eye.
Every model is CC BY 4.0 and credited on /art-credits.

| Species | Model | Author | Licence |
|---|---|---|---|
| Cattle | "Cow frame test" | Nyilonelycompany | CC BY 4.0 |
| Poultry | "Chicken" | Nicole Harris (16nharris) | CC BY 4.0 |
| Aquaculture | "Flat Crucian Carp, Carassius cuvieri" | ffish.asia / floraZia.com | CC BY 4.0 |
| Canine | "Dog rigged" | Nyilonelycompany | CC BY 4.0 |
| Small ruminants | "goat animation" | dinomaster | CC BY 4.0 |
| Wildlife | "Deer" | aeonfitzgerald | CC BY 4.0 |
| Swine | "Pig" | Bojan Babic (bokadigimon) | CC BY 4.0 |
| Wildlife | "Bat" | Dzimge | CC BY 4.0 |

Pipeline (scripts kept outside the repo; steps recorded here): pose baked
from the bind pose or first animation frame in a browser, with texture
coordinates and the base colour texture kept; a scan with two texture pages
(the carp) packed side by side. Vertices welded by position and texture
coordinate, oriented head to +X and scaled to real body length, simplified
with meshoptimizer's attribute-aware simplifier to 11-34k triangles (3k for
herd instances) so seams stay intact, normals smoothed across seams,
ambient occlusion baked per vertex with 48 rays (three-mesh-bvh), written as
glTF with meshopt compression. 140-380 KB per model, plus a 1024 px WebP
skin of 50-190 KB.

## Honesty rules

- Observation types on the animal are categories, not readings. The herd,
  farms and density surface in chapter 02 are an illustrative scenario and
  say so.
- Product screens in chapter 04 are the public workspace with its sample
  data, labelled as such.
- Figures in chapter 05 are the agreed ones: 30,000+ animal records across
  28 cities (including imported historical registers), 20 organisations
  onboarded, 2,188 rescue requests in one partner's register.

## Technical plan

- One sticky WebGL canvas behind chapters 01 to 03, driven by scroll
  position (no scroll-jacking). Reuses the atlas Stage (adaptive pixel
  ratio, render only on screen and in a visible tab).
- One shader for every animal (MeshStandardMaterial extended): baked AO,
  wrap lighting, rim, section sweep with contour lines, slice dissolve.
- Herds are InstancedMesh of 3k-triangle versions.
- Hero shows a pre-rendered poster until the first frame is drawn. Models
  load in the order they appear.
- Reduced motion: no sweep animation; scroll moves between stills.
  No WebGL: the posters stand in.
- Mobile: its own camera framing and a shorter sequence; chapter copy sits
  below the stage rather than beside it.

## Delivered (16 December 2026)

- Chapters 01 to 03 run on one WebGL stage (`src/specimen/world.ts`,
  `Collection.tsx`). Chapter 04 is a scroll-driven tour of five real
  screens from the demonstration site, captured 13 November 2026
  (`Product.tsx`); every programme and record on them is invented and the
  caption says so. Chapters 05 and 06 are in `Chapters.tsx`.
- Site metadata, share image (`public/brand/junewell/og.jpg`), manifest
  and JSON-LD describe Junewell at company scale when built with
  `MARKETING_EXPERIENCE=survey`. Other builds keep the earlier copy.
- Model credits (CC BY 4.0, adapted) are listed on `/licences`.
- Retired: the previous atlas homepage code (`src/atlas/home` Story,
  Console, Applications, Chapters, Home, engine, apps; `src/atlas/scenario.ts`).
  `/technology` still uses `copy.ts`, `beats.ts` and the two stylesheets.
- The nav link for disease prevention now points to the homepage
  walkthrough (`/#how`); the old `#outbreak` anchor no longer exists.

## Small movements (17 December 2026)

Studied from vasudevawater.com (recorded frame by frame; patterns only,
no code or assets copied) and applied where they explain something:

- Loading: a hairline progress bar and percent, counting real model and
  texture loads, until the stage is live.
- Hero: the grass parts and brightens under the pointer (mouse only; off
  with reduced motion and once the story leaves the field).
- Next scene: a circle at the stage edge whose ring shows progress
  through the story; hover names the next stop; click scrolls to it.
- Captions: each scene says what is shown and that it is an example or
  illustrative.
- Headings rise word by word as they enter, with a quieter second
  sentence; static under reduced motion or when already on screen.
- Product tour: a magnifier lens over the screenshot (mouse only).
- Buttons: one slow light sweep on hover.
- Navigation: menus open with a wipe and dim the page behind.
- Field partners: a slow left-to-right strip that pauses on hover or
  focus; a static list under reduced motion.

## Verification

- TypeScript and ESLint clean. Production build passes.
- e2e: platforms, keyboard, marketing-experience and accessibility
  suites, 108 passed, 0 failed, 26 skipped (desktop and mobile).
- axe colour contrast: clean at eight scroll positions on desktop
  (1440) and phone (390).
- Rendered at 1440×900 and 390×844 through the whole scroll; also with
  WebGL disabled and reduced motion (posters and HTML carry the story,
  no errors).

## Limitations

- The 3D stage is only measured on a software renderer here; frame rate
  on real phones has not been profiled.
- Application stands are procedural; the animals are scanned community
  models, not commissioned assets.
- The product tour uses still screenshots, not the live product, because
  the demonstration site's sign-in depends on the staging database, which
  was paused when this was built.

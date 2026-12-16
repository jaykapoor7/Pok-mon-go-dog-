# Homepage, third creative direction: one place, in register

December 2026. Supersedes the specimen homepage (`src/specimen`, animal models), which this brief rules out ("no animal characters or unnecessary literal animal models").

## 1. What the references taught

Positioning and content (studied on the rendered sites, captures in the session scratchpad):

| Site | What it does well | What we take |
|---|---|---|
| Leaf | "The unified API for food and agriculture". Concrete data verbs: connect machines, field boundaries, imagery. | Say what is connected, in nouns a farmer or vet would use. |
| Regrow | Field-level intelligence; a programme lifecycle (baseline, plan, act, report). | The institutional loop is the product, not the dashboard. |
| BlueDot | Disease intelligence told through one outbreak and its scale. | One worked example beats a list of features. |
| Airfinity | "Better forecasting." Short claim, then offerings and therapy areas. | Short headings, then the domains. |
| Owkin | Leads with questions in medicine, then data network and partners. | Science framed as questions; partners shown plainly. |
| Planet | "See. Decide. Act." Change detection on real imagery. | Real imagery of real places, no illustration needed. |
| Benchling | Numbers that prove adoption. | Our three agreed figures, nothing invented. |
| EpiVets | Research shown as concrete study titles. | Studies by title and honest status. |
| WAHIS | Events as records with a place and a date. | Every mark on our pictures is a record with a place and a time. |
| EarthSense | "Built on science. Validated against reality." Map, monitor, detect, predict. | Method and uncertainty sit beside every estimate. |
| Palantir | Systems for decisions; institutional confidence. | One system, described by what institutions do with it. |

Visual execution:

| Site | What it does well | What we take |
|---|---|---|
| Felt | Light cartography, product UI over real maps, an exploded stack of layers in one band. | Real geography and real UI, quiet type, much white space. |
| Vizzio | Satellite to model as an exploded layer stack with steps. | One stack, used once, where it explains integration. |
| Isomorphic Labs | Light, airy science; volumetric forms; generous space. | A pale, mineral ground and slow, deliberate motion. |
| Stripe | Product shown as product; one strong numbers row. | The product chapter uses real screens. |
| Lusion | Objects framed and lit as objects. | The hero is an object on a ground, lit, with shadow. |
| Polyarix Felsen | Camera travels into the subject; a cross-section explains the inside; indexable text. | Scroll moves the camera through one object; words stay in the HTML. |
| Mapbox scrollytelling | A sticky map with chapters that move the camera. | The sticky stage with chapters that pose it. |

## 2. Hero: three directions

1. **The overlay stack (chosen).** Six thin plates hang above a pale ground, each holding one record of the same real place (Bhavani plains and Nilgiris, Tamil Nadu): satellite imagery, elevation, vegetation, water and roads, the farm register, clinic and laboratory reports. Light passes through them and their shadows fall on the ground. It is the method Ian McHarg drew by hand on acetate in 1969, the start of overlay analysis in GIS, and it says what Junewell does without a word: many records of one place, brought into register.
2. **The relief specimen.** A cut block of real terrain. Rejected: it was the previous homepage, and the brief asks not to be held to it.
3. **Descent from orbit.** A slow fall onto a real aquaculture landscape. Rejected: beautiful, but it shows a place, not what we do with it, and it makes the page one more map.

The stack changes state through the story, so the hero becomes the next chapter instead of handing over to a template.

## 3. Storyboard

One sticky WebGL stage carries chapters 1 to 5. The words scroll over it and stay in the HTML.

| # | Heading | Line | Stage |
|---|---|---|---|
| 1 | A better understanding of life. | Data and intelligence infrastructure for animal health, livestock and agriculture, animal welfare and public health. | The stack in three-quarter view, slow drift; pointer tilts it a few degrees. Caption: the place and the sources. |
| 2 | Every institution holds part of the picture. | Clinics, field teams, laboratories, registers and satellites record the same place in their own formats, scales and calendars. Nothing lines up. | Plates separate, slip out of register (offset, turned, rescaled), some with gaps. Each is tagged with who keeps it and how. One herd appears on three plates in three places. |
| 3 | Junewell brings it into one frame. | Every record is aligned to a place, a time and an identity, and keeps its source. | Plates slide into register and close up. The herd's three marks meet as one. |
| 4 | Each observation joins a history. | Records accumulate into the histories of animals, herds and places: the long-run data science needs. | Threads rise from every herd, one per herd, time going up, beads for visits, tests and reports. A space-time cube. |
| 5 | Patterns become measurable. | Models estimate what cannot be counted directly, with the method and the uncertainty shown. | Threads settle into a surface with contour lines; hatching where data is thin. |
| 6 | Understanding becomes a plan. | Teams are assigned, visits are verified, and every visit is a new observation. | Camera goes overhead over the same village cluster; priority areas outlined; routes drawn. The product chapter follows directly beneath. |
| 7 | The same work, in the product. | Junewell as it runs today for canine health and rabies prevention. | Four real screens from the demonstration site, pinned; scrolling moves the camera across each screen to the part that matters. On phones the screen is shown at 2.9 times width and panned, so text stays legible. |
| 8 | The same system, wherever animals and people meet. | Six landscapes, six units of life. | A round lens of real Sentinel-2 imagery with OpenStreetMap features for each application, chosen from a list. Status shown: in use or prospective. |
| 9 | Canine health and rabies prevention in India | The first application, with the agreed figures, the field app and partners; research archive and studies with honest status. | Editorial. |
| 10 | Work with Junewell | Three paths. | Quiet close. |

## 4. Claims audit

| Claim | Status on the page |
|---|---|
| Canine health and rabies prevention | In use. 30,000+ animal records across 28 cities (includes imported historical registers), 20 organisations onboarded, rescue requests from the published partner register. |
| Dairy, poultry, aquaculture, pastoral livestock, wildlife | Prospective. Places are real; nothing claims a deployment there. |
| Records on the plates (herds, clinic and laboratory reports) | Illustrative, generated over real villages (`scenario.json`), labelled on the stage. |
| Imagery, elevation, indices, roads, water, villages | Real: Copernicus Sentinel-2, AWS Terrain Tiles, OpenStreetMap; credited in the caption and on /licences. |
| Research | Studies listed by their catalogue status (in progress, proposed). Archive datasets named with their holders, not called partnerships. |
| Re-identification | 63% top-1 on simulated data, preliminary. |
| AI | Described as part of the system, reading only what a person may see; never as a brand. |

## 5. Visual system

- Ground `#e6e8e3` chalk, a cool mineral grey, not cream. Paper `#f3f4f0`.
- Ink `#17201d`, a green-black. Graphite `#4b5551` for secondary text (AA on chalk).
- Data teal `#2c6a62`; ochre `#a9711b` for attention only; water `#4f8aa0`.
- Geist for everything read; tabular figures for numbers; no all-caps labels, no mono chrome.
- Motion: scroll-driven, eased per frame, nothing ambient except a slow drift in the hero that stops under reduced motion.

## 6. Technical plan

- `src/exhibit/`: `Home.tsx` (server), `Story.tsx` (client, sticky canvas, scroll to `u`, chapters 1 to 6), `scene.ts` (plates, shadows, threads, surface, plan, camera poses per screen shape), `timeline.ts`, `copy.ts` (all story words), `Product.tsx` (product tour), `Places.tsx` (applications), `Chapters.tsx` (first deployment and closing), `home.css`.
- The previous animal-model homepage (`src/specimen`, `public/specimen`) was removed with this change; it is in git history.
- Reuses `@/atlas/engine/stage` (Stage, poses, adaptive pixel ratio, render only on screen) and `@/atlas/engine/region` (real data loader). Three.js is already a dependency; nothing new is installed.
- Plates: plane meshes with one shader each (imagery, contours from the height texture, NDVI ramp, vectors drawn to canvas, point marks). The ground shader computes soft shadows of every plate from uniforms, so plates can move freely.
- Threads: one LineSegments and one Points object for all herds, grown by a uniform.
- Surface: a displaced plane whose height is the illustrative estimate, with contour and hatch in the shader.
- Phones get their own poses and a smaller stack; without WebGL or with reduced motion, rendered stills stand in for the stage.
- No production data is read by the homepage.

## 7. Assets and sources

| Asset | Source |
|---|---|
| Imagery on the plates and lenses | Copernicus Sentinel-2, captured between November 2024 and February 2025 per place (`public/atlas/<id>/region.json` lists each date). |
| Elevation | AWS Terrain Tiles, from SRTM and other public sources. |
| Roads, water, settlements | OpenStreetMap contributors, ODbL, via OpenFreeMap. |
| Herds, clinic visits, laboratory results, routes | Illustrative, generated for this page (`scenario.json`), labelled on the stage. |
| Product screens | Captured from the demonstration site; the programme and its records are invented and the caption says so. |
| Stills (`public/exhibit/still-*`, `hero-*`) | Rendered from the page itself for no-WebGL, reduced motion and first paint. |
| Partner logos | Approved files already in the repository, unedited. |

Credits are on /licences and in the stage caption.

## 8. Verification

- Rendered and inspected at 1440x900, 1280x800, 1024x768, 768x1024, 390x844 and 360x780, at every chapter of the story and through the rest of the page.
- End-to-end suite for marketing, keyboard, platforms and accessibility: run against a production build.
- Contrast scanned with axe at sixteen scroll positions on desktop and phone.
- No WebGL and reduced motion: the canvas is replaced by a still for each chapter; all words remain.
- No horizontal overflow at any size tested.

## 9. Limitations

- Frame rate was measured only with a software renderer in the test container, not on real phones or GPUs.
- On phones a chapter heading is briefly low contrast while it fades between chapters; at rest every heading passes AA.
- The demonstration site uses the staging database, which is paused; the product chapter therefore uses screenshots, not a live embed.
- Six applications are shown; only canine health is in use. The other five are labelled prospective and claim no deployment.

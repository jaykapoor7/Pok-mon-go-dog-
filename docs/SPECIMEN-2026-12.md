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

- One material for every animal: a bone-white cast, lit like a museum
  object. The species differ, the treatment does not, so the collection
  reads as one body of work rather than an asset pack. Ambient occlusion is
  baked into each model at build time, so the shading costs nothing at run
  time.
- Deep mineral ground (basalt green-black) for the 3D chapters; mist for the
  editorial chapters. The page "lights up" when it moves from the
  collection to the product.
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
| Poultry | "Chicken" | Funderbird | CC BY 4.0 |
| Aquaculture | "Flat Crucian Carp, Carassius cuvieri" | ffish.asia / floraZia.com | CC BY 4.0 |
| Canine | "Dog rigged" | Nyilonelycompany | CC BY 4.0 |
| Small ruminants | "goat animation" | dinomaster | CC BY 4.0 |
| Wildlife | "Deer" | Elroy (DayWith) | CC BY 4.0 |
| Swine | "Pig" | icenvain | CC BY 4.0 |
| Wildlife | "Bat" | Dzimge | CC BY 4.0 |

Pipeline (scripts kept outside the repo; steps recorded here): pose baked
from the bind pose or first animation frame, vertices welded, oriented head
to +X and scaled to real body length, simplified with meshoptimizer to
30-40k triangles (3k for herd instances), normals recomputed, ambient
occlusion baked per vertex with 48 rays (three-mesh-bvh), written as glTF
with meshopt compression and quantisation. 190-360 KB per model.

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

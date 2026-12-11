# Junewell homepage: references, storyboard and build plan

Final creative direction, 11 December 2026. Supersedes every earlier landing brief. Six sections, no more.

Junewell is a data and intelligence company for animal welfare, scientific
research and public health. Canine health and rabies prevention are where it
starts. Three offerings reinforce each other: institutional software produces
longitudinal real-world data, the data supports scientific and computational
models, and the models improve institutional decisions.

## 1. What each reference does well

**Owkin** (owkin.com, read in full; its images sit on a CDN this environment
cannot reach, so the study is of structure and wording).
- States the problem before the technology: "300 million people are waiting for
  a cure that doesn't yet exist", then one sentence on why.
- Explains the advantage as three numbered pillars that are a real sequence:
  data network, AI scientist, wet-lab validation. Each insight "feeds back",
  so the pillars read as a loop, not a feature list.
- Leads the data pillar with one concrete scale figure (patients, hospitals)
  and a precise adjective set: multimodal, longitudinal, AI-ready.
- "Open questions" lists therapeutic areas as plain questions with a link to
  progress, instead of an industry icon grid.
- Partners are named plainly; validation is something the company does, not a
  badge.
- Applied to Junewell: problem first, a data advantage told as a loop, open
  questions instead of industries, and an honest distinction between what is
  validated and what is a research direction.

**BlueDot** (bluedot.global, second homepage section studied frame by frame).
- One claim as the section headline ("Infectious diseases present a growing
  threat..."), then one sourced statistic underneath it.
- A year-by-year timeline chart of outbreaks, then two named mechanisms,
  SPILLOVER (from animals) and AMPLIFICATION (cities and travel), each a full
  frame with an image that moves to a wider scale.
- Ends on the response: "Identify. Anticipate. Respond."
- The text changes with the visual; each frame holds a single idea.
- Applied to Junewell: a held visual that moves from the microscopic to the
  national scale while short steps scroll past, each with one sourced figure,
  ending on why fragmented information stops institutions acting.

**Felt** (felt.com and its platform, AI, integrations and gallery pages,
studied earlier in this project).
- Alternates geography, people, real software and analytical output.
- Painted cartography with ragged watercolour edges, generous whitespace, one
  calm type family, small product fragments set into paintings.
- Motion is tied to a reader's progress and stops when they stop.
- Applied to Junewell: kept as the standard for craft; the painted city and its
  four-layer reveal stay as the platform section.

**Palantir** (palantir.com, Foundry, AIP, offerings and health pages, studied
earlier).
- Separates the company, its platforms, capabilities, industries and real
  deployments, each with its own place in the navigation.
- Shows how data, ontology, models and applications connect once, then lets
  each platform page carry the detail.
- Applied to Junewell: the navigation is Platforms, Data and models,
  Solutions, Our work, Company; the homepage shows the architecture once.

## 2. Sourced facts used on the homepage

| Figure | Source |
|---|---|
| Over 60% of existing and 75% of emerging human infectious diseases are zoonotic | WOAH One Health policy brief, 2024 |
| More than 20% of global animal production is lost to disease each year | WOAH, State of the World's Animal Health 2026 |
| Animal health receives as little as 0.6% of global health spending | WOAH, State of the World's Animal Health 2026 |
| Livestock supports the livelihoods of at least 1.3 billion people | FAO, Animal Production |
| Bacterial antimicrobial resistance directly caused 1.27 million deaths in 2019 | WHO antimicrobial resistance fact sheet (GRAM study) |
| About 60% of known human infectious diseases, and about 75% of emerging ones, come from animals | UNEP, Frontiers 2016 report; CDC zoonotic disease fact sheet |
| About 59,000 people die of rabies each year | WHO rabies fact sheet |
| Dogs cause up to 99% of human rabies cases | WHO rabies fact sheet |
| India accounts for about 36% of the world's human deaths from dog-mediated rabies | WHO news release, 25 October 2021 (India launches NAPRE) |
| 15.3 million street dogs in India in 2019 | 20th Livestock Census 2019, Ministry of Fisheries, Animal Husbandry and Dairying (PIB) |
| Vaccinating at least 70% of dogs in a community interrupts transmission; coverage of 30 to 50% is common and too low | WHO, animal rabies and veterinary vaccines pages |
| Zero human deaths from dog-mediated rabies by 2030 | Global goal set in 2015; adopted in India's NAPRE, 2021 |
| Outbreak timeline (Nipah 1999 and 2018, West Nile 1999, SARS 2003, H5N1 2004 and 2024, H1N1 2009, MERS 2012, Ebola 2014, COVID-19 2020, lumpy skin disease in India 2022, mpox 2022) and which were WHO emergencies | WHO Disease Outbreak News and IHR emergency committee statements |

Junewell figures, labelled as such: 20 NGOs onboarded and three organisations
using it daily (founder-reported); about 30,000 animal records across 28 cities
in the historical dataset, including imported records (founder-reported; the
archived public register shows 30,288); partner count and cities computed from
verified partner records; Coimbatore areas from one partner's register.

## 3. References added for the final direction

- **Felt web GIS and cloud sources.** Each capability is one sentence and one
  piece of real software: sources drawn as named connectors running into a
  map, a SQL panel whose result becomes a layer, a spatial-analysis dialog
  sitting on the map it changes. Applied: section 04 shows Junewell's own
  workspace doing those things, limited to what Studio really does.
- **Owkin data access.** Data is sold as products: a named cohort, how many
  records, which modalities, where it comes from, and a path to scope a
  bespoke one. "Most data" against "our data" in four plain attributes.
  Applied: section 04's real-world data panel lists our data as products, with
  the public reference data we connect to it named as public.
- **Palantir ontology.** Data, logic, action and security as layers of one
  system, drawn as a single object rather than four boxes. Applied: section
  03's exploded stack, with Kaju drawn as a thread through every layer.

## 4. Storyboard

One camera, one geography. The world, lab and farm paintings share ground
coordinates (src/survey/art/*.json), so the opening can fly from the whole
world into one building and back out to a herd without changing place.

**01 Company identity** (shares a pinned stage with 02)
- Full-bleed world painting, cropped past its ragged edge so it fills the
  screen. The headline sits on the open sand at top left, on a soft paper mist,
  not in a box. Ambient motion: light moving down the river, cloud shadows,
  data moving along the routes between institutions. Off with reduced motion.
- Scroll pushes the camera into the research campus; the lab painting, drawn
  at four times the detail and aligned to the same ground, takes over; a
  circular lens closes on the main building.

**02 The scientific problem** (same stage)
1. Inside the lens: a watercolour field of cells and virus particles.
   Headline: "The living world is connected. Its data isn't."
2. The lens shrinks onto a cow in the farm painting: animals, people, water and
   fields. 75%: of emerging human infectious diseases originate in animals.
3. Pull back through the farm to the whole world painting, every animal and
   institution marked. 20%+: of global animal production losses are linked to
   disease.
4. The painting gives way to a real map (MapLibre, Natural Earth with India's
   official boundaries) centred on India, then the world. 0.6%: as little as
   this share of global health spending goes towards animal health.
5. Data and time: livestock populations by country from FAOSTAT, and animal
   disease events from WOAH WAHIS once that data is cleared for use. Species,
   disease, region and period controls; map, chart and timeline move together.
   No value is drawn as hatching, never as zero. Regional totals use only
   countries with a value in every year of the period, and say how many.
6. Closing line on its own: "Understanding life requires connecting the
   information that describes it." Fragments of record (a register, a lab
   sheet, a census table, a field form) drift together into one point, which
   becomes the ward painting of section 03.

**03 Our platforms**
- No introduction. The ward painting holds still while four statements pass:
  Sangam, Drishti, Chakra, Kaju, in the brief's words, each switching on its
  own layer over the same streets.
- The ward then lifts into the exploded plate: ground, Sangam's records,
  Drishti's areas, Chakra's decisions. Kaju is a cyan thread through all four,
  touching each layer where it reads, models or drafts. Each layer's name is a
  link to its platform page. No other copy.

**04 From data to discovery**
- One stage that changes as the page scrolls through three offerings (tabs on
  a phone): connected records, then analytical outputs, then the workspace.
- Real-world data: observations from five kinds of source joining into three
  longitudinal histories (a herd, a dog, a ward), with sources and coverage;
  a drop zone reads a visitor's CSV in the browser and shows how its columns
  would become entities, places and dates. Data products listed Owkin-style.
- Scientific models: choose a sample dataset, a model and its parameters; the
  model runs in the browser (src/lib/models) and redraws.
- Institutional software: a Felt-style workspace with layers, a filter, a
  chart, a model run and a Kaju question that visibly changes the map and
  drafts a plan for a person to approve, then a field form.

**05 Our work**
- "Putting intelligence to work." A portfolio with one entry, "01 / Canine
  health", built to hold more. Three figures with plain descriptions and one
  quiet source line. Product screens, the field painting, partner logos in a
  measured grid, and the current initiatives stated as what they are.

**06 Work with us**
- One line, one sentence, two buttons, a quiet painted horizon, the footer.

## 5. Components

| Section | Component | Status |
|---|---|---|
| 01 and 02 | home/Opening.tsx (camera, scenes), home/Micro.tsx, home/Explorer.tsx | New; replaces Hero, Problem |
| 03 | Hero.tsx CityStory, Stack.tsx | Kept; copy moved into the animation, Kaju thread added |
| 04 | home/Discovery.tsx | New; replaces Advantage and Questions |
| 05 | home/Field.tsx | Reworked |
| 06 | home/Pathways.tsx | Reworked |

Data: public/data/one-health/world.geojson (Natural Earth 1:10m, India point
of view, simplified with mapshaper), livestock.json (FAOSTAT QCL stocks,
2005 to 2024, with FAO's own flags).

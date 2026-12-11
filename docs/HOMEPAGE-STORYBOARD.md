# Junewell homepage: references, storyboard and build plan

Brief of December 2026. Supersedes the earlier landing briefs.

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
| About 60% of known human infectious diseases, and about 75% of emerging ones, come from animals | UNEP, Frontiers 2016 report; CDC zoonotic disease fact sheet |
| About 59,000 people die of rabies each year | WHO rabies fact sheet |
| Dogs cause up to 99% of human rabies cases | WHO rabies fact sheet |
| India accounts for about 36% of the world's human deaths from dog-mediated rabies | WHO news release, 25 October 2021 (India launches NAPRE) |
| 15.3 million street dogs in India in 2019 | 20th Livestock Census 2019, Ministry of Fisheries, Animal Husbandry and Dairying (PIB) |
| Vaccinating at least 70% of dogs in a community interrupts transmission; coverage of 30 to 50% is common and too low | WHO, animal rabies and veterinary vaccines pages |
| Zero human deaths from dog-mediated rabies by 2030 | Global goal set in 2015; adopted in India's NAPRE, 2021 |

Junewell figures, labelled as such: 20 NGOs onboarded and three organisations
using it daily (founder-reported); about 30,000 animal records across 28 cities
in the historical dataset, including imported records (founder-reported; the
archived public register shows 30,288); partner count and cities computed from
verified partner records; Coimbatore areas from one partner's register.

## 3. Storyboard

**01 Hero.** "A better understanding of life." One sentence: "Data and
intelligence infrastructure for animal welfare, scientific research and public
health." Two actions: Explore our platforms, Work with us. The connected-world
painting fills the frame (city, river, farms, laboratory, hospital) with no
cards over it; a faint line of data travels between institutions once on load.

**02 The problem.** "The living world is connected. Its data isn't." A held
drawing on the right, six short steps on the left. The drawing changes scale:
1. Microscopic: rabies virions at a cell membrane, ink and wash, 100 nm scale
   bar. Most human infections begin in animals (60% and 75%).
2. One animal and one person: an archived register photograph in a lens.
   59,000 deaths a year; up to 99% from dog bites.
3. A population: the lens shrinks into one dot among 1,530 (one per 10,000 of
   India's 15.3 million street dogs). Dots fill to show 30 to 50% coverage
   against the 70% threshold.
4. A city: the dots settle into Coimbatore's real localities from one
   partner's register, sized by open requests.
5. A country: India's outline, the partner cities, and a timeline of the
   sourced milestones (2015, 2019, 2021, 2030). India carries about 36% of
   deaths.
6. Fragmented: the layers separate into the institutions that hold them
   (hospital registers, municipal records, field spreadsheets, laboratories,
   the census), with nothing joining them. The last frame narrows to one ward,
   which is where section 03 opens.

**03 Our infrastructure.** "Four platforms. A shared understanding." The
painted ward and its four layers, unchanged in motion, with the brief's names:
Sangam, data infrastructure; Drishti, spatial and scientific intelligence;
Chakra, institutional operations; Kaju, artificial intelligence. Each links to
its page. Ends on the exploded view. Not repeated later.

**04 Our data and scientific advantage.** "Intelligence grounded in the real
world." Five steps of a loop (access, connected longitudinal records, model
development and evaluation, real-world application and validation, continued
evidence), drawn as a single ring that the reader can step through. Beside it,
the conditions that make it trustworthy: permission, provenance, quality,
validation. The relationship is stated directly: government software is the
entry, longitudinal data the asset, scientific and commercial intelligence the
product.

**05 Applied intelligence.** "Questions we're working to answer." Five
questions as an open list. Each opens to the dataset it needs, the method, the
workflow it serves, its domains, and its status (result on sample data,
evaluated on simulation, research direction). Model outputs come from the
model library and run in the page.

**06 Our work and partners.** "Putting intelligence to work." India, canine
health and rabies prevention first. Company figures and verified figures kept
apart, partner logos, the phones, links to deployments, case studies and
partners. Municipal pilots are described as opportunities.

**07 Work with us.** "Let's build a better understanding of life." Four
pathways: governments and institutions, scientific collaborators,
pharmaceutical and commercial data partners, animal health and field
organisations.

## 4. Components

- Preserve: `Hero` (copy and actions change; the world painting stays, its
  question cards come off), `CityStory`, `Stack`, the partner belt, `Phones`,
  the model library and charts.
- New: `home/Problem.tsx` (section 02), `home/Advantage.tsx` (04),
  `home/Questions.tsx` (05), `home/Pathways.tsx` (07).
- Replace on the homepage: `Capabilities`, `Applied`, `AppSwitch`, `FxCta`
  (their pages and routes stay).
- Navigation: Platforms; Data and models; Solutions; Our work; Company; then
  Sign in and Work with us.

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

import type { PublishedData } from "./types";

/* Published field data, as already held in the atlas (atlas_area_metrics, licence checked per source in data_sources).
   Values are the authors'; nothing is recomputed or combined. The Coimbatore lines are the totals the partner's own
   programmes already show on the public site; its animal-level records are not part of this workspace. */
const T = "tiwari-2019", C = "cunha-silva-2025", B = "bbmp-2023", G = "gcc-2024";
const route = (r: string, unique: number, sightings: number, from: string, to: string) => ({ route: r, unique, sightings, from, to });
export const PUBLISHED: PublishedData = {
  rows: [
    { place: "Guwahati, market site", year: 2023, method: "Photographic capture-recapture, Huggins closed model, 5 surveys", observed: 183, estimate: 252, low: 235, high: 269, sterilised: null, note: "48 dogs notched (26%), 74 seen once only.", source: C },
    { place: "Guwahati, gated campus", year: 2023, method: "Photographic capture-recapture, Huggins closed model, 8 surveys", observed: 141, estimate: 164, low: 156, high: 172, sterilised: null, note: "65 dogs notched (46%), 34 seen once only.", source: C },
    { place: "Bengaluru, city", year: 2023, method: "Sight-resight on a 20% sample of 0.5 km² micro-zones", observed: null, estimate: 279335, low: null, high: null, sterilised: 0.7185, note: "No interval is published with the city figure.", source: B },
    { place: "Chennai, city", year: 2024, method: "City street-dog survey", observed: null, estimate: 180000, low: null, high: null, sterilised: 0.27, note: "Run by the Corporation with the Tamil Nadu Animal Welfare Board and Worldwide Veterinary Service. No interval is published.", source: G },
  ],
  routes: [
    route("Industrial Area Part 1", 168, 452, "2016-10-03", "2016-10-06"), route("Tracks 1 and 5", 148, 308, "2016-09-12", "2016-09-16"), route("Industrial Area Part 2", 144, 451, "2016-10-08", "2016-10-11"),
    route("Track 2", 127, 313, "2016-10-06", "2016-10-08"), route("Track 16", 114, 277, "2016-09-25", "2016-10-01"), route("Track 8", 112, 250, "2016-09-16", "2016-09-24"), route("Track 9", 97, 280, "2016-09-15", "2016-09-20"),
    route("Track 18", 92, 183, "2016-09-10", "2016-09-12"), route("Track 12", 86, 199, "2016-10-12", "2016-10-15"), route("Track 6", 85, 164, "2016-09-09", "2016-09-14"), route("Track 7", 69, 192, "2016-09-07", "2016-09-11"),
    route("Budhanpur, Indira and Rajiv Colonies", 69, 140, "2016-09-21", "2016-09-25"), route("Track 17", 60, 136, "2016-09-16", "2016-09-18"), route("Track 8 perimeter", 37, 120, "2016-09-08", "2016-09-15"),
  ],
  sources: [
    { id: T, title: "Demographic characteristics of free-roaming dogs in rural and urban India following a photographic sight-resight survey", by: "Tiwari, Robertson, O'Dea and Vanak, 2019", licence: "CC BY 4.0", url: "https://doi.org/10.1038/s41598-019-52992-y" },
    { id: C, title: "Demographics of free-roaming dogs in Guwahati, India", by: "Cunha Silva et al., 2025", licence: "CC BY 4.0", url: "https://doi.org/10.1016/j.prevetmed.2025.106773" },
    { id: B, title: "BBMP Street Dogs Survey Results 2023", by: "Bruhat Bengaluru Mahanagara Palike", licence: "Public domain", url: "https://data.opencity.in/dataset/bbmp-street-dogs-survey-results-2023" },
    { id: G, title: "Chennai street-dog survey and ABC programme disclosures", by: "Greater Chennai Corporation", licence: "Official public disclosure", url: "https://chennaicorporation.gov.in/gcc/veterinary/about/" },
  ],
  coimbatore: [
    { name: "Rescue and treatment register", from: "2024-01-01", to: "2026-09-15", animals: 2188, what: "rescue requests, 2,029 with a closed outcome in the source" },
    { name: "Rabies and vaccination care", from: "2024-01-11", to: "2026-09-06", animals: 67, what: "animals with a vaccination explicitly recorded" },
    { name: "Chiloo sterilisation drive", from: "2026-01-31", to: "2026-08-12", animals: 61, what: "sterilisations from the field register" },
  ],
};

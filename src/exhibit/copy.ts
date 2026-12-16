/* Words for the homepage stage and the applications lens. The place, its
   imagery, elevation, vegetation, water and roads are real. Herds, clinic
   visits, laboratory results and the estimate drawn from them are
   illustrative and labelled as such wherever they are shown. */

export type PlateKey = "imagery" | "elevation" | "land" | "register" | "clinic" | "lab";

/** Bottom to top. `real` marks layers made from public data. */
export const PLATES: { key: PlateKey; name: string; how: string; real: boolean }[] = [
  { key: "imagery", name: "Satellite imagery", how: "10 m pixels, every five days", real: true },
  { key: "elevation", name: "Elevation", how: "A 30 m grid, contoured every 100 m", real: true },
  { key: "land", name: "Land and water", how: "Vegetation index, rivers, reservoirs, roads", real: true },
  { key: "register", name: "Farm register", how: "Herds by village, counted once a year", real: false },
  { key: "clinic", name: "Clinic visits", how: "Paper forms, filed by owner's name", real: false },
  { key: "lab", name: "Laboratory results", how: "Sample numbers, by date received", real: false },
];

export const PLACE = {
  name: "Bhavani plains and the Nilgiris, Tamil Nadu",
  size: "52 by 48 km",
};

export type Chapter = { key: "hero" | "apart" | "register" | "history" | "pattern" | "plan"; title: string; text: string };

export const CHAPTERS: Chapter[] = [
  { key: "apart", title: "Every institution holds part of the picture.", text: "Clinics, laboratories, farm registers and satellites record the same place in their own formats, scales and calendars. Nothing lines up, so nobody sees the whole." },
  { key: "register", title: "Junewell brings it into one frame.", text: "Every record is aligned to a place, a time and an identity, and keeps its source. A herd recorded three times becomes one herd." },
  { key: "history", title: "Each observation joins a history.", text: "Visits, tests and reports accumulate into the histories of animals, herds and places: the long-run data that research and policy depend on." },
  { key: "pattern", title: "Patterns become measurable.", text: "Models estimate what cannot be counted directly, such as risk, coverage and population, with their method and uncertainty shown." },
  { key: "plan", title: "Understanding becomes a plan.", text: "Programmes assign the work, field teams record what they did, and every visit becomes a new observation." },
];

export const LEGEND = {
  marks: [
    { kind: "visit", label: "Clinic visit" },
    { kind: "test", label: "Laboratory test" },
    { kind: "report", label: "Reported case" },
  ],
  estimate: "Estimated risk of spread",
  thin: "Too few records to estimate",
  priority: "Priority areas",
  routes: "Field team routes",
};

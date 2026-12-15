/* Words for the homepage story, kept apart from the rendering. */

import { U } from "./beats";

export type Step = { u: number; id: string; kind: "hero" | "chapter" | "layer"; title: string; body?: string; note?: string; place?: "left" | "right" | "low" };

export const STEPS: Step[] = [
  { u: U.specimen, id: "isolation", kind: "chapter", title: "Health does not exist in isolation.", body: "One landscape holds wildlife, water, cattle and people. Each shapes the health of the others.", note: "Nilgiris and Bhavani plains, Tamil Nadu. 52 by 48 km. Sentinel-2 image of 21 February 2025. Height exaggerated 2.2 times.", place: "left" },
  { u: U.water, id: "water", kind: "layer", title: "Water", body: "The Moyar and Bhavani rivers and the Bhavanisagar reservoir, where people, cattle and wildlife drink.", note: "Mapped from OpenStreetMap.", place: "left" },
  { u: U.habitat, id: "habitat", kind: "layer", title: "Habitat", body: "The Mudumalai, Bandipur and Sathyamangalam reserves meet farmland along the escarpment.", place: "left" },
  { u: U.climate, id: "climate", kind: "layer", title: "Temperature", body: "Air cools about 6.5 °C for each kilometre of height: near 27 °C on the plains, 15 °C on the plateau.", note: "Modelled from elevation.", place: "left" },
  { u: U.people, id: "people", kind: "layer", title: "Villages and herds", body: "195 mapped villages, and the herds around them that trade through three market towns.", note: "Herds and their movements are illustrative.", place: "left" },
  { u: U.meet, id: "meet", kind: "layer", title: "Where they meet", body: "A vector-borne disease of cattle needs warmth, water and dense herds. Together, the layers show where it could take hold.", note: "Vector suitability times cattle, per 5 km² cell. Illustrative.", place: "left" },
  { u: U.records, id: "records", kind: "chapter", title: "Each institution sees one part.", body: "A dispensary, a laboratory, a census, a dairy and a forest office each hold a piece of the same outbreak, in their own formats.", place: "left" },
  { u: U.integrate, id: "integrate", kind: "layer", title: "Integrated", body: "Records are matched to the same animals, places and dates, and their formats reconciled.", place: "left" },
  { u: U.relate, id: "relate", kind: "layer", title: "Related", body: "Links between herds, villages, samples and sightings are kept, each with its source.", place: "left" },
  { u: U.history, id: "history", kind: "layer", title: "One history", body: "The herd's record now reads in order, from census to laboratory result, for everyone permitted to see it.", place: "left" },
];

export const LOOP = {
  u: U.loop,
  title: "Infrastructure for understanding the living world.",
  body: "One system, from observation to outcome. Every action is recorded and becomes the next observation.",
  steps: [
    ["Collect", "Field forms, clinic and laboratory systems, sensors, files and public data."],
    ["Integrate", "Standardised, matched and verified, with the source of every value kept."],
    ["Relate", "Animals, herds, places, people and events, linked over time."],
    ["Model", "Epidemiological, spatial and statistical models, with their uncertainty."],
    ["Act", "Plans, tasks, field teams and approvals."],
    ["Measure", "Outcomes recorded, and models checked against them."],
  ] as [string, string][],
};

export const CONSOLE = {
  see: { u: U.see, title: "Seeing what was previously invisible.", body: "Shading shows the share of 48 simulated runs in which each cell is infected by the day shown. Hatching marks cells where the runs disagree." },
  act: { u: U.act, title: "From intelligence to action.", body: "Compare interventions before committing teams and vaccine. Then plan, assign and verify the work." },
  ask: { u: U.ask, title: "Intelligence through conversation.", body: "Ask a question. The agent works through the same data, models and permissions, shows its evidence and stops for approval." },
};

/** Records as each institution keeps them: different formats for the same outbreak. */
export const SLIPS = [
  { id: "clinic", at: "Karamadai", dx: -0.03, dy: 0.0, src: "Veterinary dispensary", rows: [["Case", "VD-2291"], ["Date", "14/03/25"], ["Animal", "Cow, 4 y"], ["Signs", "Nodules, fever 40.1"]], fix: [["Date", "2025-03-14"], ["Animal", "Cattle, female, 4 years"]] },
  { id: "lab", at: "Udhagamandalam", dx: 0.02, dy: 0.02, src: "State laboratory", rows: [["Sample", "S/25/0417"], ["Received", "19 Mar 2025"], ["Species", "Bovine"], ["Result", "Positive"]], fix: [["Received", "2025-03-19"], ["Species", "Cattle"]] },
  { id: "census", at: "Karamadai", dx: 0.06, dy: 0.05, src: "Livestock census", rows: [["Village", "Code 0417-22"], ["Year", "2019"], ["Cattle", "1,180"], ["Buffalo", "46"]], fix: [["Village", "Karamadai block, village 22"]] },
  { id: "dairy", at: "Mettupalayam", dx: 0.0, dy: -0.04, src: "Dairy cooperative", rows: [["Route", "7"], ["Week", "11"], ["Milk", "-18% on week 10"]], fix: [["Week", "2025-03-10 to 03-16"]] },
  { id: "weather", at: "Annur", dx: -0.04, dy: -0.03, src: "Weather model", rows: [["Cell", "11.25N 77.05E"], ["Mean", "29.4 °C"], ["Humidity", "71%"]], fix: [["Cell", "H3 cell 87618…"]] },
  { id: "forest", at: "Sathyamangalam", dx: 0, dy: 0, src: "Forest division", rows: [["Sighting", "Gaur, 6"], ["Date", "16th March"], ["Place", "Fringe village"]], fix: [["Date", "2025-03-16"]] },
];

/** One herd's history once the records are joined. */
export const HISTORY = [
  ["2019", "Census", "1,180 cattle in the village"],
  ["2023-11", "Vaccination", "Herd vaccinated, routine"],
  ["2025-03-11", "Dairy", "Milk from route 7 falls 18%"],
  ["2025-03-14", "Dispensary", "Cow with nodules and fever"],
  ["2025-03-19", "Laboratory", "Sample positive"],
  ["2025-03-20", "Plan", "Ring vaccination proposed"],
];

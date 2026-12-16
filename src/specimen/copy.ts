/* Words for the first three chapters. The record, herd and plan in the
   technology chapter are an illustrative example and are labelled as one. */

import type { Species } from "./catalog";

export type Obs = { key: string; label: string; value: string; source: string };

/** One example animal: each observation comes from a different source. */
export const RECORD: { id: string; title: string; obs: Obs[] } = {
  id: "IN-0412",
  title: "Cow, 4 years, Farm C",
  obs: [
    { key: "id", label: "Identity", value: "Ear tag IN-0412", source: "Livestock registry" },
    { key: "vax", label: "Vaccination", value: "Foot-and-mouth, 12 Mar", source: "Veterinary clinic" },
    { key: "bcs", label: "Body condition", value: "3 of 5", source: "Field app" },
    { key: "milk", label: "Milk yield", value: "11.2 litres a day", source: "Collection centre" },
    { key: "lab", label: "Brucellosis test", value: "Negative, 2 Apr", source: "Laboratory" },
    { key: "loc", label: "Location", value: "Farm C", source: "GPS" },
  ],
};

export const STEPS: { key: string; at: string; title: string; text: string }[] = [
  { key: "observe", at: "observe", title: "Observe", text: "Every animal, herd and place is observed by someone: a vet, a field worker, a laboratory, a sensor." },
  { key: "structure", at: "structure", title: "Structure", text: "Observations from different sources become one record, with the source of every value kept." },
  { key: "connect", at: "connect", title: "Connect", text: "Records link animals to herds, farms, clinics and laboratories, over time and on the map." },
  { key: "analyse", at: "analyse", title: "Analyse", text: "Scientific models read the population: where risk is rising, and how certain that is." },
  { key: "act", at: "act", title: "Act", text: "The finding becomes a plan, assigned to teams and approved by a person, and its outcome is recorded." },
];

export type App = { species: Species; name: string; problem: string; enables: string; status: "In use" | "Prospective" };

export const APPS: App[] = [
  { species: "cow", name: "Livestock", problem: "Foot-and-mouth disease, brucellosis and mastitis cost herds their milk and are reported late, if at all.", enables: "Herd records joined with clinic, laboratory and milk collection data. Outbreak risk by village. Vaccination planned and verified.", status: "Prospective" },
  { species: "hen", name: "Poultry", problem: "Avian influenza moves between farms and wild birds faster than reports do.", enables: "Mortality and production signals compared across flocks. Movements and biosecurity linked. Early warning by district.", status: "Prospective" },
  { species: "carp", name: "Aquaculture", problem: "Disease in ponds shows first in water quality and feeding, and only later in deaths.", enables: "Water temperature, oxygen and stocking records joined to health events. Risk by pond and by season.", status: "Prospective" },
  { species: "dog", name: "Canine health", problem: "Rabies kills about 59,000 people a year, most after dog bites, and vaccination coverage is rarely measured.", enables: "Individual dogs, vaccinations, sterilisations and bites recorded by place. Coverage and gaps by ward. Programmes verified.", status: "In use" },
  { species: "goat", name: "Small ruminants", problem: "Peste des petits ruminants and goat pox travel with flocks across districts.", enables: "Flock movements, vaccination and outbreaks on one map. Campaigns aimed where coverage is lowest.", status: "Prospective" },
  { species: "deer", name: "Wildlife", problem: "Most emerging diseases begin in animals, and wildlife is where observation is thinnest.", enables: "Wildlife sightings, habitat and environmental data joined with livestock and human health records where they meet.", status: "Prospective" },
];

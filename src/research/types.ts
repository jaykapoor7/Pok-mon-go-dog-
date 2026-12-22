/* The research workspace's data contract. A dataset is one document an organisation may read (research_datasets);
   everything shown is computed from it in the browser or on the server by the same functions (analysis.ts). */

export type Sex = "male" | "female" | "unknown";
export type Size = "small" | "medium" | "large";
/** A survey area. `cells` are [column, row] on the dataset's 1 km grid. */
export type Area = { code: string; name: string; cells: [number, number][]; km2: number; geometry: { type: "MultiPolygon"; coordinates: number[][][][] }; lng: number; lat: number };
export type Animal = { id: string; area: string; x: number; y: number; sex: Sex; size: Size; colours: string[]; notch: boolean | null; collar: boolean | null; first: string; last: string };
/** One dog vaccinated. `animal` is null when the team did not identify the dog, which is usual at scale. */
export type Vaccination = { id: string; area: string; x: number; y: number; date: string; round: string; animal: string | null };
export type Sterilisation = { id: string; area: string; x: number; y: number; date: string; animal: string };
/** A sighting survey after a round: one pass along fixed routes, counting dogs and how many carried the round's mark. */
export type Survey = { id: string; area: string; date: string; round: string; km: number; hours: number; observers: number; seen: number; marked: number };
export type Bite = { id: string; area: string; x: number; y: number; date: string; category: "I" | "II" | "III" };
export type CaseStatus = "suspected" | "confirmed" | "negative";
/** A suspect rabid animal. "suspected" means no laboratory result; only a positive test makes it "confirmed". */
export type SuspectCase = { id: string; area: string; x: number; y: number; date: string; status: CaseStatus; sampled: boolean };
/** Whether an area sent its monthly bite return. A missing return is unknown, never zero. */
export type Return = { area: string; month: string; received: boolean };

export type FieldData = {
  asOf: string; from: string; origin: { lat: number; lng: number }; grid: { cols: number; rows: number; cellKm: number };
  target: number;
  areas: Area[]; animals: Animal[]; vaccinations: Vaccination[]; sterilisations: Sterilisation[]; surveys: Survey[];
  bites: Bite[]; cases: SuspectCase[]; returns: Return[];
  rounds: { id: string; label: string; from: string; to: string }[];
  /** Known only because the data is simulated: used to check estimates, never to make them. */
  truth: { dogs: Record<string, number>; vaccinated: Record<string, number>; duplicates: [string, string][] };
  seed: number;
};
export type PublishedRow = { place: string; year: number; method: string; observed: number | null; estimate: number | null; low: number | null; high: number | null; sterilised: number | null; note: string; source: string };
export type PublishedSource = { id: string; title: string; by: string; licence: string; url: string };
export type RouteRow = { route: string; unique: number; sightings: number; from: string; to: string };
export type PublishedData = { rows: PublishedRow[]; routes: RouteRow[]; sources: PublishedSource[]; coimbatore: { name: string; from: string; to: string; animals: number; what: string }[] };

/** Tables travel as columns once and rows as arrays, which keeps the document small. */
export type Packed = { cols: string[]; rows: unknown[][] };
export const pack = <T extends object>(rows: T[]): Packed => { const cols = rows.length ? Object.keys(rows[0]) : []; return { cols, rows: rows.map((r) => cols.map((c) => (r as Record<string, unknown>)[c])) }; };
export const unpack = <T,>(p: Packed): T[] => p.rows.map((r) => Object.fromEntries(p.cols.map((c, i) => [c, r[i]])) as T);
const TABLES = ["animals", "vaccinations", "sterilisations", "surveys", "bites", "cases", "returns"] as const;
export const packField = (d: FieldData) => ({ ...d, ...Object.fromEntries(TABLES.map((t) => [t, pack(d[t] as object[])])) });
export const unpackField = (p: Record<string, unknown>): FieldData => ({ ...(p as unknown as FieldData), ...(Object.fromEntries(TABLES.map((t) => [t, unpack(p[t] as Packed)])) as unknown as Pick<FieldData, (typeof TABLES)[number]>) });

export type Dataset = { slug: string; title: string; kind: "simulated" | "published" | "partner"; version: string; provenance: Record<string, string> };

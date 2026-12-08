/* The illustrative ward's records. One small, consistent set, so the dog
   in the opening picture is the dog in the record, in Kaju's answer and
   in the claim the ward office returns.

   None of this is real: the ward is a painting, and every panel that
   shows these records says "Illustrative records". The identifier and
   the reference follow the product's real formats (SP-D-XXXXXX for a
   dog). The wording of each check mirrors src/sp3/ai/packageCheck.ts and
   the evidence names mirror EVIDENCE_LABEL in src/lib/abc.ts; the real
   modules are not imported because they bring the data layer with them. */

export const DOG = {
  id: "SP-D-4K7M2Q",
  what: "Dog, female, adult",
  coat: "Brown, white chest",
  place: "The banyan, market street",
  sterilised: "2 Sep 2026",
  vaccinated: "2 Sep 2026",
  due: "Sep 2027",
  released: "5 Sep 2026",
};

export const EVIDENCE = ["Capture photo", "Surgery record", "Ear-notch photo", "Release photo", "Release location"] as const;
export type Evidence = (typeof EVIDENCE)[number];

/** What the review checks on every claim, in the order the product checks it. */
export const CHECKS = [
  "Required evidence is present",
  "Veterinary authorisation is recorded",
  "A coordinator reviewed the evidence",
  "The claim is linked to an animal record",
  "The contract has a rate for the procedure",
  "The amount equals units × rate",
  "One sterilisation per animal",
  "Not claimed twice in this package",
] as const;

export const RATE = 1650;
export const PACKAGE = { ref: "PKG-2026-09", period: "September 2026", from: "Animal birth control centre", to: "Ward office" };

export type Claim = { ref: string; animal: string; date: string; amount: number; missing: Evidence[]; fails: number | null; issue: string | null };

const ok = (ref: string, animal: string, date: string): Claim => ({ ref, animal, date, amount: RATE, missing: [], fails: null, issue: null });

export const CLAIMS: Claim[] = [
  ok("ABC-0921", "SP-D-7C2WFN", "1 Sep"),
  ok("ABC-0922", "SP-D-M38KQT", "1 Sep"),
  ok("ABC-0923", "SP-D-9T3HXA", "2 Sep"),
  { ref: "ABC-0924", animal: DOG.id, date: "2 Sep", amount: RATE, missing: ["Release photo"], fails: 0, issue: "Missing evidence: Release photo" },
  ok("ABC-0925", "SP-D-R5VJ8E", "4 Sep"),
  ok("ABC-0926", "SP-D-2HNP6C", "4 Sep"),
  { ref: "ABC-0927", animal: "SP-D-X6DQ4L", date: "8 Sep", amount: 1800, missing: [], fails: 5, issue: "Amount does not equal 1 × rate" },
  ok("ABC-0928", "SP-D-F9B3YM", "9 Sep"),
  ok("ABC-0929", "SP-D-K4T7ZG", "11 Sep"),
  ok("ABC-0930", "SP-D-W2CE5J", "15 Sep"),
  { ref: "ABC-0931", animal: "SP-D-9T3HXA", date: "16 Sep", amount: RATE, missing: [], fails: 7, issue: "Same animal and procedure claimed more than once in this package" },
  ok("ABC-0932", "SP-D-P8LS3V", "18 Sep"),
];

export const PASSING = CLAIMS.filter((c) => !c.issue).length;
export const FLAGGED = CLAIMS.length - PASSING;
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/* ── The same ward as connected records (RecordExplorer.tsx) ───────────
   One animal, the events it has been part of, the claim and the contract
   behind the work, and the four institutions that each hold a part. A
   record lists what it is linked to, so any of them can be reached from
   any other; `see` is who may open it. Illustrative, like the rest. */

export type RecId = "animal" | "visit" | "surgery" | "vaccine" | "bite" | "claim" | "contract" | "team" | "centre" | "hospital" | "office";
export type Role = "office" | "operator" | "hospital" | "public";
export type RecRow = { k: string; v: string; from?: string; tone?: "ok" | "warn" | "none"; publicV?: string };
export type Rec = { id: RecId; kind: "Animal" | "Event" | "Claim" | "Contract" | "Institution"; code?: string; title: string; sub: string; rows: RecRow[]; links: RecId[]; see: Role[] };

export const ROLES: { id: Role; label: string; as: string }[] = [
  { id: "office", label: "Ward office", as: "the ward office" },
  { id: "operator", label: "Operator", as: "the operator" },
  { id: "hospital", label: "Hospital", as: "the hospital" },
  { id: "public", label: "Public", as: "the public" },
];

const ALL: Role[] = ["office", "operator", "hospital", "public"];
const CLAIM = CLAIMS.find((c) => c.animal === DOG.id) as Claim;

export const RECORDS: Rec[] = [
  {
    id: "animal", kind: "Animal", code: DOG.id, title: DOG.what, sub: DOG.place, see: ALL, links: ["visit", "surgery", "vaccine", "bite"],
    rows: [
      { k: "Where", v: DOG.place, publicV: "The banyan area. Public views show areas, never exact locations.", from: "Field team" },
      { k: "Sterilised", v: DOG.sterilised, from: "Animal birth control centre", tone: "ok" },
      { k: "Rabies vaccine", v: `${DOG.vaccinated}, next due ${DOG.due}`, from: "Animal birth control centre", tone: "ok" },
      { k: "Release photo", v: "Not recorded", tone: "none" },
    ],
  },
  {
    id: "visit", kind: "Event", title: "Field visit", sub: "28 Aug 2026, the banyan", see: ["office", "operator"], links: ["animal", "team"],
    rows: [
      { k: "Why", v: "A resident's message, 7:42 am", from: "Field team" },
      { k: "Recorded", v: "Photograph, time and place together", from: "A phone, on the street" },
      { k: "Result", v: `New animal record, ${DOG.id}` },
    ],
  },
  {
    id: "surgery", kind: "Event", title: "Sterilisation", sub: `${DOG.sterilised}, animal birth control centre`, see: ["office", "operator"], links: ["animal", "centre", "claim"],
    rows: [
      { k: "Veterinary sign-off", v: "Recorded", from: "Surgery register", tone: "ok" },
      { k: "Evidence", v: `${EVIDENCE.length - CLAIM.missing.length} of ${EVIDENCE.length} pieces on record`, from: "Animal birth control centre", tone: "warn" },
      { k: "Claimed as", v: CLAIM.ref },
    ],
  },
  {
    id: "vaccine", kind: "Event", title: "Rabies vaccination", sub: `${DOG.vaccinated}, animal birth control centre`, see: ALL, links: ["animal", "centre"],
    rows: [
      { k: "Given", v: DOG.vaccinated, from: "Vaccination card", tone: "ok" },
      { k: "Next due", v: DOG.due },
      { k: "Counts toward", v: "Vaccination coverage for the banyan area" },
    ],
  },
  {
    id: "bite", kind: "Event", title: "Bite report", sub: "28 Aug 2026, market street", see: ["hospital", "office"], links: ["hospital", "animal"],
    rows: [
      { k: "Reported by", v: "Government hospital", from: "Hospital bite register" },
      { k: "Patient", v: "Stays in the hospital's own system", tone: "none" },
      { k: "Animal", v: `${DOG.id}, to be confirmed by a coordinator`, tone: "warn" },
    ],
  },
  {
    id: "claim", kind: "Claim", code: CLAIM.ref, title: "Sterilisation, 1 unit", sub: `${PACKAGE.ref}, ${PACKAGE.period}`, see: ["office", "operator"], links: ["surgery", "contract", "office"],
    rows: [
      { k: "Amount", v: `${rupees(CLAIM.amount)}, 1 × the contract rate`, from: "Claim sheet" },
      { k: "Checks", v: `${CHECKS.length - 1} of ${CHECKS.length} pass`, tone: "warn" },
      { k: "Decision", v: "Waiting for the reviewing officer" },
    ],
  },
  {
    id: "contract", kind: "Contract", title: "Animal birth control programme", sub: "Ward office and the operator it funds", see: ["office", "operator"], links: ["office", "centre", "claim"],
    rows: [
      { k: "Rate", v: `${rupees(RATE)} for one sterilisation` },
      { k: "Paid on", v: "Work that passes every check" },
      { k: `Claims, ${PACKAGE.period}`, v: `${CLAIMS.length}, of which ${PASSING} pass` },
    ],
  },
  {
    id: "team", kind: "Institution", title: "Field team", sub: "Records animals where they live", see: ALL, links: ["visit"],
    rows: [{ k: "Writes", v: "Animals, visits, photographs" }, { k: "Reads", v: "The animals in its own area" }],
  },
  {
    id: "centre", kind: "Institution", title: "Animal birth control centre", sub: "The operator a programme funds", see: ALL, links: ["surgery", "vaccine", "contract"],
    rows: [{ k: "Writes", v: "Procedures, evidence, claims" }, { k: "Reads", v: "Its own animals and claims" }],
  },
  {
    id: "hospital", kind: "Institution", title: "Government hospital", sub: "Treats the bite, asks for the animal", see: ALL, links: ["bite"],
    rows: [{ k: "Writes", v: "Bite reports and follow-up requests" }, { k: "Reads", v: "Whether the animal is vaccinated. Never a claim." }],
  },
  {
    id: "office", kind: "Institution", title: "Ward office", sub: "Pays for the programme, reviews the work", see: ALL, links: ["contract", "claim", "bite"],
    rows: [{ k: "Writes", v: "Contracts and payment decisions" }, { k: "Reads", v: "Claims and their evidence. Never a patient." }],
  },
];

/* Six studies the workspace is set up to support. All proposed: none has been agreed, funded, approved or started. */
export type Study = { id: string; name: string; question: string; data: string; method: string; outputs: string; ready: string };
export const STUDIES: Study[] = [
  { id: "population", name: "Ward population estimation", question: "How many free-roaming dogs live in each ward, and how much does the answer depend on the survey design?",
    data: "Official ward boundaries; marks from a vaccination round; at least two survey passes on different days, recording individual dogs where possible.",
    method: "Chapman estimate per ward from one pass, then closed capture-recapture models that allow unequal sightability from repeated passes. Compare the two.",
    outputs: "Estimates with intervals by ward, the size of the bias a single pass hides, and a survey effort table for planning.", ready: "The single-pass estimator runs here now. The unequal-sightability models are not built." },
  { id: "coverage", name: "Coverage assessment", question: "Which wards reached 70% after a round, and how many dogs must be seen to be sure?",
    data: "Post-vaccination surveys with dogs seen and marked, route tracks and hours.", method: "Coverage with intervals by ward, clustering by route allowed for, and a sample-size calculation for the next round.",
    outputs: "Verdict by ward, wards too close to call, dogs to see next time.", ready: "Coverage and verdicts run here now. The clustered interval and sample-size tool are not built." },
  { id: "surveillance", name: "Surveillance completeness", question: "Where does a low count mean few bites, and where does it mean no report?",
    data: "Monthly returns by facility including nil returns, laboratory submissions and results.", method: "Return rates by place and month, submissions per suspect animal, and comparison of two independent bite sources where both exist.",
    outputs: "A reporting map, an adjusted range for bites, and priority places for sample collection.", ready: "Return and testing rates run here now. Two-source comparison is not built." },
  { id: "prioritisation", name: "Spatial prioritisation", question: "With fixed team-days, does choosing areas by coverage gap, bite rate or population make a practical difference?",
    data: "Coverage and population by ward, bites by place, travel times, team records of dogs reached a day.", method: "The three strategies compared under sampled uncertainty in every input, not one value at a time.",
    outputs: "How often each strategy wins, and which input the choice depends on most.", ready: "The three strategies run here now for one input at a time. Travel time and sampled uncertainty are not built." },
  { id: "identity", name: "Identity resolution", question: "How accurately can the same dog be recognised from traits, photographs, or both?",
    data: "Photographs and traits of dogs with a known identity, such as microchipped or individually tagged animals, seen at least twice.", method: "Blind comparison of the trait score, photo similarity and both together against known identity.",
    outputs: "Precision and recall by method, and the error that mistaken identity adds to population estimates.", ready: "The trait score runs here now with hand-set weights. Photo accuracy has never been measured." },
  { id: "modelling", name: "Comparative epidemiological modelling", question: "Do a deterministic and an agent-based rabies model agree on what coverage, delivered where, would interrupt transmission?",
    data: "Dog population and turnover, contact or movement data, laboratory-confirmed cases with dates and places, vaccination by round.", method: "Build both models with a research partner from published structures, fit them to the same data, and compare their answers and their failures.",
    outputs: "Two documented, versioned models, their fit, where they disagree, and what data would settle it.", ready: "Nothing is built. No transmission model exists in this workspace." },
];

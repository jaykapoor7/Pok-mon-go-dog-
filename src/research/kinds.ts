/* What sort of number something is. Shown beside every figure, chart and column, because a count of simulated records, a model's
   estimate and a real published figure can look the same on a page and are not. */
export type Kind = "record" | "estimate" | "truth" | "real";
export const KINDS: Record<Kind, { tag: string; means: string }> = {
  record: { tag: "Simulated record", means: "Counted from invented records. Stands in for what a team would have written down." },
  estimate: { tag: "Model estimate", means: "Worked out from the records by a method, so it has error. The range is given where there is one." },
  truth: { tag: "Simulated truth", means: "The right answer, known only because the data is invented. Used to check estimates, never to make them." },
  real: { tag: "Real, published", means: "Observed in the field by others and published. Never mixed with the simulation." },
};

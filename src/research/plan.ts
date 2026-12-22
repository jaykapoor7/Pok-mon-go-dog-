import type { PlanInput } from "./analysis";
/** Where Scenarios starts, and what Kaju assumes when it is asked for a plan without numbers. */
export const DEFAULT_PLAN: PlanInput = { teams: 3, days: 6, perTeamDay: 30, target: 0.7, population: "estimate" };

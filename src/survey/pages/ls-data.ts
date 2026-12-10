/* The six study areas of the life sciences page, drawn once so the hero
   map and the small multiples show the same places. Nothing here is a
   real place: the shapes are invented, in a 300 by 220 frame. */

export type LsArea = { name: string; d: string; c: [number, number] };

export const LS_AREAS: LsArea[] = [
  { name: "A", d: "M14 18 L96 10 L112 62 L70 92 L18 78 Z", c: [30, 60] },
  { name: "B", d: "M96 10 L196 16 L204 70 L150 84 L112 62 Z", c: [120, 52] },
  { name: "C", d: "M196 16 L286 26 L280 104 L226 112 L204 70 Z", c: [262, 100] },
  { name: "D", d: "M18 78 L70 92 L92 150 L60 204 L12 186 Z", c: [48, 142] },
  { name: "E", d: "M70 92 L112 62 L150 84 L204 70 L226 112 L188 172 L92 150 Z", c: [146, 118] },
  { name: "F", d: "M92 150 L188 172 L226 112 L280 104 L288 196 L170 210 L60 204 Z", c: [222, 168] },
];

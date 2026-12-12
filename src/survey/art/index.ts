/* The paintings, as the page needs to know them: natural size, the widths
   that were encoded, and `s`, pixels per metre at natural size (the
   margin's scale bar reads it). Painted by scripts/survey-art; the
   manifests beside this file say where each painted thing sits. */

export type ArtName = "ward" | "plate" | "banyan" | "centre" | "hospital" | "plot" | "office" | "tank" | "panorama" | "world" | "landscape" | "farm" | "lab" | "loom" | "bench" | "desk" | "lantern";

export const ART: Record<ArtName, { w: number; h: number; s: number; widths: number[] }> = {
  ward: { w: 2400, h: 1700, s: 12, widths: [1000, 1600, 2400] },
  landscape: { w: 2400, h: 1700, s: 5.5, widths: [1000, 1600, 2400] },
  plate: { w: 1900, h: 1320, s: 9, widths: [760, 1200, 1900] },
  banyan: { w: 1500, h: 1100, s: 19, widths: [420, 900, 1500] },
  centre: { w: 1500, h: 1100, s: 15, widths: [420, 900, 1500] },
  hospital: { w: 1500, h: 1100, s: 14, widths: [420, 900, 1500] },
  plot: { w: 1500, h: 1100, s: 21, widths: [420, 900, 1500] },
  office: { w: 1500, h: 1100, s: 17, widths: [420, 900, 1500] },
  tank: { w: 1500, h: 1100, s: 11, widths: [420, 900, 1500] },
  panorama: { w: 3200, h: 1000, s: 10, widths: [1100, 2000, 3200] },
  /* The connected world (a second model): the city, a research campus, a river and farmland. */
  world: { w: 2400, h: 1700, s: 5.5, widths: [1000, 1600, 2400] },
  farm: { w: 1500, h: 1100, s: 14, widths: [420, 900, 1500] },
  lab: { w: 1500, h: 1100, s: 11, widths: [420, 900, 1500] },
  /* Four still lifes, not the city: a worktable, a laboratory bench, a field-office desk, a reading table at dusk.
     Here `s` is pixels per centimetre, so keep them away from the margin's scale bar (`scale={false}`). */
  loom: { w: 1500, h: 1100, s: 8.6, widths: [420, 900, 1500] },
  bench: { w: 1500, h: 1100, s: 8.2, widths: [420, 900, 1500] },
  desk: { w: 1500, h: 1100, s: 8.2, widths: [420, 900, 1500] },
  lantern: { w: 1500, h: 1100, s: 8.4, widths: [420, 900, 1500] },
};

export const artSrc = (name: ArtName, width: number, type: "avif" | "webp" = "avif") => `/survey/art/${name}-full-${width}.${type}`;
export const artSet = (name: ArtName, type: "avif" | "webp") => ART[name].widths.map((w) => `${artSrc(name, w, type)} ${w}w`).join(", ");

/* The collection: one model per species, all treated alike. Models are from
   Objaverse (Sketchfab uploads, CC BY 4.0), rebuilt for the web: pose baked,
   oriented head to +X at real body length in metres, simplified, ambient
   occlusion baked into vertex colours, meshopt-compressed. Credits are
   listed on /art-credits. */

export type Species = "cow" | "hen" | "carp" | "dog" | "goat" | "deer" | "pig";

export const MODELS: Record<Species, { url: string; lo?: string; title: string; author: string; source: string }> = {
  cow: { url: "/specimen/cow.glb", lo: "/specimen/cow-lo.glb", title: "Cow frame test", author: "Nyilonelycompany", source: "https://sketchfab.com/3d-models/c5782e43dcf442718a25b49bed00f582" },
  hen: { url: "/specimen/hen.glb", lo: "/specimen/hen-lo.glb", title: "Chicken", author: "Funderbird", source: "https://sketchfab.com/3d-models/db5af30382ef40bb8622f65ea0beafc0" },
  carp: { url: "/specimen/carp.glb", lo: "/specimen/carp-lo.glb", title: "Flat Crucian Carp, Carassius cuvieri", author: "ffish.asia / floraZia.com", source: "https://sketchfab.com/3d-models/bc26cd19f4ce4f96b08eebb6e28d6f97" },
  dog: { url: "/specimen/dog.glb", lo: "/specimen/dog-lo.glb", title: "Dog rigged", author: "Nyilonelycompany", source: "https://sketchfab.com/3d-models/c421cc55801544d1b40d30478fb9d88f" },
  goat: { url: "/specimen/goat.glb", lo: "/specimen/goat-lo.glb", title: "goat animation", author: "dinomaster", source: "https://sketchfab.com/3d-models/6efcfd71eb54471da0ddeccc79336d80" },
  deer: { url: "/specimen/deer.glb", title: "Deer", author: "Elroy (DayWith)", source: "https://sketchfab.com/3d-models/e1ea4cd3a1a444e6914a858cd09aad75" },
  pig: { url: "/specimen/pig.glb", lo: "/specimen/pig-lo.glb", title: "Pig", author: "icenvain", source: "https://sketchfab.com/3d-models/9d43c477910f443fa524a4e7f86f5f25" },
};

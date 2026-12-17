/* The collection: one model per species, all treated alike. Models are from
   Objaverse (Sketchfab uploads, CC BY 4.0), rebuilt for the web: pose baked,
   oriented head to +X at real body length in metres, simplified with their
   texture coordinates kept, ambient occlusion baked into vertex colours,
   meshopt-compressed. Each keeps its own painted or scanned skin, eyes
   included, as a WebP texture. Credits are listed on /licences. */

export type Species = "cow" | "hen" | "carp" | "dog" | "goat" | "deer" | "pig";

export const MODELS: Record<Species, { url: string; tex: string; lo?: string; title: string; author: string; source: string }> = {
  cow: { url: "/specimen/cow.glb", tex: "/specimen/cow.webp", lo: "/specimen/cow-lo.glb", title: "Cow frame test", author: "Nyilonelycompany", source: "https://sketchfab.com/3d-models/c5782e43dcf442718a25b49bed00f582" },
  hen: { url: "/specimen/hen.glb", tex: "/specimen/hen.webp", lo: "/specimen/hen-lo.glb", title: "Chicken", author: "Nicole Harris (16nharris)", source: "https://sketchfab.com/3d-models/bfc5ba51548b419c94ecf632c0aa9960" },
  carp: { url: "/specimen/carp.glb", tex: "/specimen/carp.webp", lo: "/specimen/carp-lo.glb", title: "Flat Crucian Carp, Carassius cuvieri", author: "ffish.asia / floraZia.com", source: "https://sketchfab.com/3d-models/bc26cd19f4ce4f96b08eebb6e28d6f97" },
  dog: { url: "/specimen/dog.glb", tex: "/specimen/dog.webp", lo: "/specimen/dog-lo.glb", title: "Dog rigged", author: "Nyilonelycompany", source: "https://sketchfab.com/3d-models/c421cc55801544d1b40d30478fb9d88f" },
  goat: { url: "/specimen/goat.glb", tex: "/specimen/goat.webp", lo: "/specimen/goat-lo.glb", title: "goat animation", author: "dinomaster", source: "https://sketchfab.com/3d-models/6efcfd71eb54471da0ddeccc79336d80" },
  deer: { url: "/specimen/deer.glb", tex: "/specimen/deer.webp", title: "Deer", author: "aeonfitzgerald", source: "https://sketchfab.com/3d-models/01f33919650c421e91666908db8c421e" },
  pig: { url: "/specimen/pig.glb", tex: "/specimen/pig.webp", lo: "/specimen/pig-lo.glb", title: "Pig", author: "Bojan Babic (bokadigimon)", source: "https://sketchfab.com/3d-models/6d78fe9cec03483ba6d3e4ff30dc6265" },
};

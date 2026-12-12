/* ════════════════════════════════════════════════════════════════════
   Paints the public site's illustrations.

     node scripts/survey-art/build.mjs            every painting
     node scripts/survey-art/build.mjs ward abc   only these

   paint.js is the painter; this file is the list of pictures to paint
   and the darkroom that prints them. Each picture is the same model of
   the same ward, seen from a different place. Output:

     public/survey/art/<name>-<layer>-<width>.avif | .webp
     src/survey/art/<name>.json    where everything in the picture is

   The run is repeatable: the same seed paints the same picture. Needs
   Chromium (Playwright) and sharp, both already in this repository.
   ════════════════════════════════════════════════════════════════════ */
import { chromium } from "playwright";
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const OUT = path.join(root, "public/survey/art");
const DATA = path.join(root, "src/survey/art");

const soft = { l: 0.16, t: 0.16, r: 0.16, b: 0.16 };

/** name → how to paint it. `keep` says which parts of the model the page needs. */
export const PAINTINGS = {
  /* The opening picture: the heart of the ward, running off the right-hand edge of the page. */
  ward: { w: 2400, h: 1700, s: 12, focus: [18, -6], ax: 0.55, ay: 0.55, fade: { l: 0.3, t: 0.14, r: 0, b: 0.12 }, layers: ["full"], widths: [2400, 1600, 1000], keep: ["places", "animals", "people"] },
  /* A block cut out of the ward: the ground floor of the diagram that lifts records, a picture and a decision out of it. */
  plate: { w: 1900, h: 1320, s: 9, focus: [3, -3], ax: 0.5, ay: 0.55, plate: [-78, -62, 84, 57], layers: ["full"], widths: [1900, 1200, 760], keep: ["places", "animals", "people", "roads", "buildings", "plate"] },
  /* Close studies, one for each part of the story. */
  banyan: { w: 1500, h: 1100, s: 19, focus: [-6, -11], ax: 0.5, ay: 0.56, fade: soft, fringe: 40, layers: ["full"], widths: [1500, 900, 420], keep: ["places", "animals", "people"] },
  centre: { w: 1500, h: 1100, s: 15, focus: [36, 33], ax: 0.5, ay: 0.5, fade: soft, fringe: 40, layers: ["full"], widths: [1500, 900, 420], keep: ["places", "animals", "people"] },
  hospital: { w: 1500, h: 1100, s: 14, focus: [38, -14], ax: 0.5, ay: 0.56, fade: soft, fringe: 40, layers: ["full"], widths: [1500, 900, 420], keep: ["places", "animals", "people"] },
  plot: { w: 1500, h: 1100, s: 21, focus: [-19, 17], ax: 0.5, ay: 0.54, fade: soft, fringe: 40, layers: ["full"], widths: [1500, 900, 420], keep: ["places", "animals", "people"] },
  office: { w: 1500, h: 1100, s: 17, focus: [-50, -14], ax: 0.5, ay: 0.56, fade: soft, fringe: 40, layers: ["full"], widths: [1500, 900, 420], keep: ["places", "animals", "people"] },
  tank: { w: 1500, h: 1100, s: 11, focus: [14, -150], ax: 0.5, ay: 0.5, fade: soft, fringe: 60, layers: ["full"], widths: [1500, 900, 420], keep: ["places", "animals"] },
  /* The long view that closes the page; the footer shows it again as a pen drawing (a filter, not a second file). */
  panorama: { w: 3200, h: 1000, s: 10, focus: [10, 4], ax: 0.5, ay: 0.56, fade: { l: 0.1, t: 0.34, r: 0.1, b: 0.3 }, fringe: 320, layers: ["full"], widths: [3200, 2000, 1100], keep: ["places"] },
  /* A second model (`model: "world"`): a city, a research campus, a river and the farmland beyond it,
     joined by roads. `calm` quietens the left of the sheet. */
  world: { model: "world", w: 2400, h: 1700, s: 5.5, focus: [0, 0], ax: 0.55, ay: 0.575, fade: { l: 0.3, t: 0.13, r: 0.07, b: 0.11 }, calm: [0.6, 0.06, 0.42], layers: ["full"], widths: [2400, 1600, 1000], keep: ["places", "animals", "people"] },
  /* The homepage's opening: the same sheet, but the painter thins out across the left half and leaves
     its margin bare, few stray trees (`fringe`) and few flecks (`spatter`), so the headline stands on
     the painting's own paper. Same projection as `world`, so the lab and farm close-ups still line up. */
  landscape: { model: "world", w: 2400, h: 1700, s: 5.5, focus: [0, 0], ax: 0.55, ay: 0.575, fade: { l: 0.56, t: 0.13, r: 0.07, b: 0.11 }, calm: [0.3, 0.12, 0.52], fringe: 40, spatter: 60, layers: ["full"], widths: [2400, 1600, 1000], keep: ["places", "animals", "people"] },
  farm: { model: "world", w: 1500, h: 1100, s: 14, focus: [64, 50], ax: 0.5, ay: 0.52, fade: soft, fringe: 40, layers: ["full"], widths: [1500, 900, 420], keep: ["places", "animals", "people"] },
  lab: { model: "world", w: 1500, h: 1100, s: 11, focus: [-52, -146], ax: 0.5, ay: 0.54, fade: soft, fringe: 40, layers: ["full"], widths: [1500, 900, 420], keep: ["places", "animals", "people"] },
  /* Four still lifes (`model: "still"`): not the city. A tabletop measured in centimetres, `s` pixels to the centimetre;
     `th`, `k` and `hz` turn and tilt the view. One for each platform's own subject. */
  loom: { model: "still", scene: "loom", w: 1500, h: 1100, s: 8.6, th: 9, k: 0.8, hz: 0.55, focus: [0, 0], ax: 0.5, ay: 0.535, fade: soft, layers: ["full"], widths: [1500, 900, 420], keep: ["places", "paths"] },
  bench: { model: "still", scene: "bench", w: 1500, h: 1100, s: 8.2, th: 12, k: 0.6, hz: 0.9, focus: [0, 0], ax: 0.5, ay: 0.63, fade: soft, layers: ["full"], widths: [1500, 900, 420], keep: ["places", "paths"] },
  desk: { model: "still", scene: "desk", w: 1500, h: 1100, s: 8.2, th: -12, k: 0.6, hz: 0.9, focus: [0, 0], ax: 0.5, ay: 0.6, fade: soft, layers: ["full"], widths: [1500, 900, 420], keep: ["places", "paths"] },
  lantern: { model: "still", scene: "lantern", w: 1500, h: 1100, s: 8.4, th: 18, k: 0.68, hz: 0.8, focus: [0, 0], ax: 0.5, ay: 0.56, fade: { l: 0.24, t: 0.22, r: 0.24, b: 0.22 }, layers: ["full"], widths: [1500, 900, 420], keep: ["places", "paths"] },
};

const r1 = (n) => Math.round(n * 10) / 10;
const pt = (p) => [r1(p[0]), r1(p[1])];
function slim(m, keep) {
  const out = { w: m.w, h: m.h, s: m.s, k: m.k, hz: m.hz, theta: r1(m.theta * 1000) / 1000, ox: r1(m.ox), oy: r1(m.oy) };
  if (keep.includes("places")) out.places = m.places.filter((p) => p.shown).map((p) => ({ id: p.id, label: p.label, kind: p.kind, at: pt(p.at), base: pt(p.base), map: pt(p.map), ...(p.poly ? { poly: p.poly.map(pt) } : {}) }));
  if (keep.includes("paths") && m.paths) out.paths = m.paths.map((p) => ({ id: p.id, pts: p.pts.map(pt) }));
  const inside = (p) => p[0] > 0 && p[0] < m.w && p[1] > 0 && p[1] < m.h;
  if (keep.includes("animals")) out.animals = m.animals.filter((a) => inside(a.at)).map((a) => ({ id: a.id, kind: a.kind, pose: a.pose, tag: a.tag, at: pt(a.at), base: pt(a.base), map: pt(a.map || [0, 0]) }));
  if (keep.includes("people")) out.people = m.people.filter((a) => inside(a.at)).map((a) => ({ id: a.id, role: a.role, at: pt(a.at), base: pt(a.base), map: pt(a.map || [0, 0]) }));
  if (keep.includes("roads")) out.roads = m.roads.map((r) => ({ w: r.w, poly: r.poly.map(pt) }));
  if (keep.includes("buildings")) out.buildings = m.buildings.map((b) => ({ p: b.p.map(pt), t: b.t.map(pt) }));
  if (keep.includes("plate") && m.plate) { out.plate = m.plate.map(pt); out.slab = m.slab; }
  return out;
}

const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
/* --proof=<dir> also writes a flat PNG of each picture on paper, for looking at. */
const proof = (process.argv.find((a) => a.startsWith("--proof=")) || "").slice(8);
const names = Object.keys(PAINTINGS).filter((n) => !only.length || only.includes(n));
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(DATA, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage();
page.on("pageerror", (e) => console.error("[painter]", e.message));
await page.setContent("<!doctype html><html><body></body></html>");
await page.addScriptTag({ path: path.join(here, "paint.js") });

for (const name of names) {
  const { layers, widths, keep, ...cfg } = PAINTINGS[name];
  const t0 = Date.now();
  const res = await page.evaluate((c) => window.SurveyArt.paint(c), { seed: 7, ...cfg, modes: layers, type: "image/png" });
  const sizes = [];
  for (const layer of layers) {
    const png = Buffer.from(res.files[`${layer}-${res.w}`], "base64");
    if (proof) { fs.mkdirSync(proof, { recursive: true }); await sharp(png).flatten({ background: "#f6f1e7" }).png().toFile(path.join(proof, `${name}.png`)); await sharp(png).flatten({ background: "#f6f1e7" }).resize({ width: 420 }).png().toFile(path.join(proof, `${name}-420.png`)); }
    for (const w of widths) {
      const base = path.join(OUT, `${name}-${layer}-${w}`);
      const img = () => sharp(png).resize({ width: w, kernel: "lanczos3" });
      const ink = layer === "ink";
      await img().avif({ quality: ink ? 46 : 52, effort: 5 }).toFile(`${base}.avif`);
      await img().webp({ quality: ink ? 60 : 68, alphaQuality: ink ? 70 : 60, effort: 6 }).toFile(`${base}.webp`);
      sizes.push(`${layer}@${w} ${(fs.statSync(`${base}.avif`).size / 1024).toFixed(0)}k/${(fs.statSync(`${base}.webp`).size / 1024).toFixed(0)}k`);
    }
  }
  fs.writeFileSync(path.join(DATA, `${name}.json`), JSON.stringify(slim(res.manifest, keep)) + "\n");
  console.log(`${name}  ${res.w}×${res.h}  ${((Date.now() - t0) / 1000).toFixed(0)}s  ${sizes.join("  ")}`);
}
await browser.close();

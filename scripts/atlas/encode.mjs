// Encode the graded imagery PNGs for one region to AVIF and WebP, then remove the PNGs.
import sharp from "sharp";
import fs from "node:fs";
const dir = `public/atlas/${process.argv[2]}`;
for (const w of [2048, 1024]) {
  const src = `${dir}/imagery-${w}.png`;
  if (!fs.existsSync(src)) continue;
  await sharp(src).avif({ quality: w === 2048 ? 46 : 48, effort: 6 }).toFile(`${dir}/imagery-${w}.avif`);
  await sharp(src).webp({ quality: 74, effort: 6 }).toFile(`${dir}/imagery-${w}.webp`);
  fs.rmSync(src);
}
for (const f of fs.readdirSync(dir)) console.log(f, (fs.statSync(`${dir}/${f}`).size / 1024).toFixed(0) + "k");

// region.json for one atlas region: bbox, size in km, capture date and sources.
import fs from "node:fs";
const [region, date] = process.argv.slice(2);
const R = JSON.parse(fs.readFileSync("scripts/atlas/regions.json", "utf8"))[region];
const raster = JSON.parse(fs.readFileSync(`public/atlas/${region}/raster.json`, "utf8"));
const [a, b, c, d] = R.bbox, lat0 = ((b + d) / 2) * Math.PI / 180;
const meta = {
  id: region, label: R.label, bbox: R.bbox,
  widthKm: +((c - a) * 111.32 * Math.cos(lat0)).toFixed(2), depthKm: +((d - b) * 110.57).toFixed(2),
  captured: date,
  height: raster.height, data: raster.data,
  sources: [
    `Contains modified Copernicus Sentinel data ${date.slice(0, 4)}, processed by Junewell`,
    "Elevation: AWS Terrain Tiles (SRTM and other public sources)",
    "Map features: © OpenStreetMap contributors, ODbL, via OpenFreeMap",
  ],
};
fs.writeFileSync(`public/atlas/${region}/region.json`, JSON.stringify(meta, null, 1));
fs.rmSync(`public/atlas/${region}/raster.json`);
console.log(meta.id, meta.widthKm, meta.depthKm);

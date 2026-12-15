/* A region of the real world, loaded for the atlas: elevation (AWS Terrain
   Tiles), Sentinel-2 imagery and indices (Copernicus), and OpenStreetMap
   overlays, all prepared by scripts/atlas. Coordinates inside a region are
   [u, v] in 0..1 across its bbox, u east and v south. World units are
   kilometres, x east, z south, y up. */

export type UV = [number, number];
export type Vectors = {
  source: string;
  rivers: UV[][]; water: UV[][]; roads: UV[][];
  parks: { name: string | null; cls: string; ring: UV[] }[];
  towns: { name: string; p: UV; rank: number | null }[];
  villages: UV[];
  peaks: { name: string | null; ele: number | null; p: UV }[];
};
export type RegionMeta = {
  id: string; label: string; bbox: [number, number, number, number];
  widthKm: number; depthKm: number; captured: string;
  height: { w: number; h: number; min: number; max: number };
  data: { w: number; h: number };
};
export type Region = RegionMeta & {
  heights: Float32Array;   // metres, row-major, row 0 north
  ndvi: Float32Array;      // -0.2..1, on the data grid
  ndwi: Float32Array;
  imagery: ImageBitmap | HTMLImageElement;
  dataImage: ImageBitmap;
  vectors: Vectors;
};

async function bitmap(url: string): Promise<ImageBitmap> {
  const blob = await (await fetch(url)).blob();
  return createImageBitmap(blob, { colorSpaceConversion: "none", premultiplyAlpha: "none" });
}

function pixels(img: ImageBitmap): Uint8ClampedArray {
  const c = document.createElement("canvas");
  c.width = img.width; c.height = img.height;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  return g.getImageData(0, 0, img.width, img.height).data;
}

export function supportsAvif(): Promise<boolean> {
  return new Promise((res) => {
    const i = new Image();
    i.onload = () => res(i.width > 0); i.onerror = () => res(false);
    i.src = "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=";
  });
}

export async function loadRegion(id: string, size: 1024 | 2048): Promise<Region> {
  const base = `/atlas/${id}`;
  const avif = await supportsAvif();
  const [meta, vectors, hImg, dImg, imagery] = await Promise.all([
    fetch(`${base}/region.json`).then((r) => r.json() as Promise<RegionMeta>),
    fetch(`${base}/vectors.json`).then((r) => r.json() as Promise<Vectors>),
    bitmap(`${base}/height.webp`),
    bitmap(`${base}/data.webp`),
    fetch(`${base}/imagery-${size}.${avif ? "avif" : "webp"}`).then((r) => r.blob()).then((b) => createImageBitmap(b, { imageOrientation: "flipY" })),
  ]);
  const hp = pixels(hImg);
  const heights = new Float32Array(hImg.width * hImg.height);
  const span = meta.height.max - meta.height.min;
  for (let i = 0; i < heights.length; i++) heights[i] = meta.height.min + ((hp[i * 4] * 256 + hp[i * 4 + 1]) / 65535) * span;
  const dp = pixels(dImg);
  const n = dImg.width * dImg.height;
  const ndvi = new Float32Array(n), ndwi = new Float32Array(n);
  for (let i = 0; i < n; i++) { ndvi[i] = (dp[i * 4] / 255) * 1.2 - 0.2; ndwi[i] = (dp[i * 4 + 1] / 255) * 1.2 - 0.6; }
  return { ...meta, heights, ndvi, ndwi, imagery, dataImage: dImg, vectors };
}

/** Bilinear sample of a row-major grid at [u, v]. */
export function sample(grid: Float32Array, w: number, h: number, u: number, v: number): number {
  const x = Math.min(Math.max(u * (w - 1), 0), w - 1), y = Math.min(Math.max(v * (h - 1), 0), h - 1);
  const x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.min(x0 + 1, w - 1), y1 = Math.min(y0 + 1, h - 1);
  const fx = x - x0, fy = y - y0;
  return grid[y0 * w + x0] * (1 - fx) * (1 - fy) + grid[y0 * w + x1] * fx * (1 - fy) + grid[y1 * w + x0] * (1 - fx) * fy + grid[y1 * w + x1] * fx * fy;
}

export const elevationAt = (r: Region, p: UV) => sample(r.heights, r.height.w, r.height.h, p[0], p[1]);
export const ndviAt = (r: Region, p: UV) => sample(r.ndvi, r.data.w, r.data.h, p[0], p[1]);

/* The homepage stage: six plates, each one record of the same real place,
   hung above a pale ground. Scrolling moves them out of register (every
   institution's record on its own terms), into register (one frame), up into
   histories (one thread per herd, time going up), down into an estimate
   (a surface with contours and hatching where data is thin) and finally into
   a plan seen from overhead.

   Real: Sentinel-2 imagery, elevation, vegetation index, water and roads
   (public/atlas/hero). Illustrative: herds, visits, tests, reports and the
   estimate, generated over the real villages (scenario.json). */

import * as THREE from "three";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { Stage, mixPose, type Pose } from "@/atlas/engine/stage";
import { loadRegion, type Region, type UV } from "@/atlas/engine/region";
import { PLATES } from "./copy";
import { T, band, clamp, ease, ramp } from "./timeline";

type Cell = { id: string; c: UV; ring: UV[]; cattle: number; suit: number; t: number };
type Scenario = { cells: Cell[]; herds: { p: UV; head: number }[]; markets: { name: string; p: UV }[]; strategies: { none: { reports: [number, number][] } } };

export type SceneHandle = {
  setU(u: number): void;
  setPointer(x: number, y: number): void;
  resize(): void;
  dispose(): void;
  ready: Promise<void>;
};

const W = 10;             // plate width, world units
const FLOOR = -1.7;       // the ground the shadows fall on
const HIST = 5.2;         // height of the time axis (100 days)
const c = (hex: string) => new THREE.Color(hex);
const INK = c("#17201d"), PAPER = c("#f3f4f0"), TEAL = c("#2c6a62"), OCHRE = c("#a9711b"), BLUE = c("#3c6e86");

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LINE = /* glsl */ `
  float line(float v, float w) {
    float d = abs(fract(v - 0.5) - 0.5) / max(fwidth(v), 1e-5);
    return 1.0 - clamp(d - w, 0.0, 1.0);
  }
`;

/* ── Plates ─────────────────────────────────────────────────────────── */

const PLATE_VS = /* glsl */ `
  varying vec2 vUv; varying vec3 vW; varying vec3 vN;
  void main() {
    vUv = uv;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    vN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const PLATE_FS = /* glsl */ `
  precision highp float;
  uniform sampler2D uTex;
  uniform float uMode, uShow, uContent, uGlass, uDim, uCover, uHatch;
  uniform vec3 uInk, uPaper;
  uniform vec2 uSize, uElev;
  uniform vec4 uC0, uC1;
  varying vec2 vUv; varying vec3 vW; varying vec3 vN;
  ${LINE}
  float disc(vec2 m, vec4 k) {
    if (k.w < 0.5) return 0.0;
    float d = length((m - k.xy) * uSize);
    return 1.0 - smoothstep(k.z - 0.12, k.z + 0.12, d);
  }
  void main() {
    vec2 m = vec2(vUv.x, 1.0 - vUv.y);
    vec4 c = vec4(0.0);
    if (uMode < 0.5) {
      vec3 img = texture2D(uTex, vUv).rgb;
      float g = dot(img, vec3(0.299, 0.587, 0.114));
      img = mix(img, mix(vec3(g), uPaper, 0.55), uDim);
      c = vec4(img, 1.0);
    } else if (uMode < 1.5) {
      float e = mix(uElev.x, uElev.y, texture2D(uTex, vUv).r);
      float a = line(e / 100.0, 0.15) * 0.3 + line(e / 500.0, 0.55) * 0.42;
      c = vec4(uInk, min(a, 0.92));
    } else {
      c = texture2D(uTex, vUv);
    }
    c.a *= uContent;
    // Outside a source's coverage: hatching, the mark for unknown.
    float cov = mix(1.0, max(disc(m, uC0), disc(m, uC1)), uCover);
    c.a *= cov;
    float hatch = line((m.x * uSize.x - m.y * uSize.y) * 2.4, 0.05) * (1.0 - cov) * 0.22 * uContent * uHatch;
    float a = uGlass + c.a * (1.0 - uGlass);
    vec3 col = mix(uPaper, c.rgb, c.a / max(a, 1e-3));
    col = mix(col, uInk, hatch); a = max(a, hatch);
    // The sheet itself: a hairline edge and a glint at grazing angles.
    vec2 d = min(vUv, 1.0 - vUv) * uSize;
    float ed = min(d.x, d.y), px = fwidth(ed);
    float edge = 1.0 - smoothstep(px * 0.5, px * 1.5, ed);
    vec3 V = normalize(cameraPosition - vW);
    float fr = pow(1.0 - abs(dot(normalize(vN), V)), 4.0);
    col = mix(col, vec3(1.0), fr * 0.5 * (1.0 - c.a));
    a = max(a, fr * 0.22);
    col = mix(col, uInk, edge * 0.6); a = max(a, edge * 0.7);
    gl_FragColor = vec4(col, a * uShow);
    #include <colorspace_fragment>
  }
`;

/* ── Marks: records on plates, and the events on each history ─────── */

const MARK_VS = /* glsl */ `
  attribute float size; attribute vec3 tint; attribute float shape; attribute float day;
  uniform float uScale, uShow, uGrow, uH, uTimed;
  varying vec3 vTint; varying float vShape; varying float vA;
  void main() {
    vec3 p = position;
    float on = 1.0;
    if (uTimed > 0.5) {
      float t = day / 100.0;
      p.y += t * uH * uGrow;
      on = smoothstep(t - 0.02, t, uGrow);
    }
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vTint = tint; vShape = shape; vA = on * uShow;
    gl_PointSize = size * uScale * on / -mv.z;
  }
`;
const MARK_FS = /* glsl */ `
  precision highp float;
  varying vec3 vTint; varying float vShape; varying float vA;
  void main() {
    vec2 q = gl_PointCoord * 2.0 - 1.0;
    float r = vShape < 0.5 ? length(q) : vShape < 1.5 ? (abs(q.x) + abs(q.y)) * 0.78 : vShape < 2.5 ? max(abs(q.x), abs(q.y)) * 0.95 : length(q);
    float aa = fwidth(r);
    float a = 1.0 - smoothstep(0.72 - aa, 0.72 + aa, r);
    if (vShape > 2.5) a = (1.0 - smoothstep(0.9 - aa, 0.9, r)) * smoothstep(0.66 - aa, 0.66, r);
    if (a * vA < 0.01) discard;
    gl_FragColor = vec4(vTint, a * vA);
    #include <colorspace_fragment>
  }
`;

type Mark = { p: THREE.Vector3; size: number; tint: THREE.Color; shape: number; day?: number };
function marks(list: Mark[], timed = false) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(list.flatMap((m) => [m.p.x, m.p.y, m.p.z]), 3));
  g.setAttribute("size", new THREE.Float32BufferAttribute(list.map((m) => m.size), 1));
  g.setAttribute("tint", new THREE.Float32BufferAttribute(list.flatMap((m) => [m.tint.r, m.tint.g, m.tint.b]), 3));
  g.setAttribute("shape", new THREE.Float32BufferAttribute(list.map((m) => m.shape), 1));
  g.setAttribute("day", new THREE.Float32BufferAttribute(list.map((m) => m.day ?? 0), 1));
  const mat = new THREE.ShaderMaterial({
    vertexShader: MARK_VS, fragmentShader: MARK_FS, transparent: true, depthWrite: false,
    uniforms: { uScale: { value: 1 }, uShow: { value: 1 }, uGrow: { value: 0 }, uH: { value: HIST }, uTimed: { value: timed ? 1 : 0 } },
  });
  return new THREE.Points(g, mat);
}

/* ── Threads: one per herd, time going up ───────────────────────────── */

const THREAD_VS = /* glsl */ `
  attribute float tt;
  uniform float uGrow, uH;
  void main() {
    vec3 p = position;
    p.y += tt * uH * uGrow;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const THREAD_FS = /* glsl */ `
  precision highp float;
  uniform vec3 uCol; uniform float uShow;
  void main() {
    gl_FragColor = vec4(uCol, uShow);
    #include <colorspace_fragment>
  }
`;

/* ── The estimate: a surface with contours, hatched where data is thin ─ */

const SURF_VS = /* glsl */ `
  uniform sampler2D uEst; uniform float uLift;
  varying vec2 vUv; varying vec3 vW;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.y += texture2D(uEst, uv).r * uLift;
    vec4 w = modelMatrix * vec4(p, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const SURF_FS = /* glsl */ `
  precision highp float;
  uniform sampler2D uEst;
  uniform float uShow, uAlpha, uThin;
  uniform vec3 uLo, uMid, uHi, uInk, uPaper;
  uniform vec2 uSize;
  varying vec2 vUv; varying vec3 vW;
  ${LINE}
  void main() {
    vec4 s = texture2D(uEst, vUv);
    float v = s.r, conf = s.g;
    vec3 col = v < 0.5 ? mix(uLo, uMid, v * 2.0) : mix(uMid, uHi, v * 2.0 - 1.0);
    vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
    if (n.y < 0.0) n = -n;
    col *= 0.78 + 0.3 * max(dot(n, normalize(vec3(-0.45, 1.0, -0.35))), 0.0);
    col = mix(col, uInk, line(v * 10.0, 0.25) * 0.4 * step(0.04, v));
    float thin = (1.0 - smoothstep(0.1, 0.28, conf)) * uThin;
    vec2 m = vec2(vUv.x, 1.0 - vUv.y);
    float h = line((m.x * uSize.x - m.y * uSize.y) * 2.6, 0.02);
    col = mix(col, uPaper, thin * 0.75);
    col = mix(col, uInk, thin * h * 0.2);
    vec2 d = min(vUv, 1.0 - vUv) * uSize;
    float ed = min(d.x, d.y), px = fwidth(ed);
    col = mix(col, uInk, (1.0 - smoothstep(px * 0.5, px * 1.5, ed)) * 0.6);
    gl_FragColor = vec4(col, uShow * mix(1.0, uAlpha, thin * 0.6 + 0.4));
    #include <colorspace_fragment>
  }
`;

/* ── Shadows of every plate on the ground ─────────────────────────────── */

const FLOOR_VS = /* glsl */ `
  varying vec2 vXZ;
  void main() { vec4 w = modelMatrix * vec4(position, 1.0); vXZ = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }
`;
const FLOOR_FS = /* glsl */ `
  precision highp float;
  uniform vec4 uP[6];    // centre x, centre z, turn, scale
  uniform vec2 uQ[6];    // height above the ground, strength
  uniform vec2 uHalf;    // half size of a plate
  uniform vec2 uLight;   // ground offset per unit of height
  uniform vec3 uInk;
  uniform float uShow;
  varying vec2 vXZ;
  void main() {
    float keep = 1.0;
    for (int i = 0; i < 6; i++) {
      vec2 q = vXZ - uLight * uQ[i].x - uP[i].xy;
      float cs = cos(-uP[i].z), sn = sin(-uP[i].z);
      q = vec2(cs * q.x - sn * q.y, sn * q.x + cs * q.y) / uP[i].w;
      vec2 e = abs(q) - uHalf;
      float d = length(max(e, 0.0)) + min(max(e.x, e.y), 0.0);
      float soft = 0.25 + uQ[i].x * 0.22;
      keep *= 1.0 - (1.0 - smoothstep(-soft, soft, d)) * uQ[i].y;
    }
    float a = (1.0 - keep) * uShow;
    float fade = 1.0 - smoothstep(14.0, 30.0, length(vXZ));
    gl_FragColor = vec4(uInk, a * fade * 0.3);
    #include <colorspace_fragment>
  }
`;

/* ── Textures ───────────────────────────────────────────────────────── */

function heightTexture(r: Region) {
  const { w, h, min, max } = r.height;
  const data = new Uint16Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) data[(h - 1 - j) * w + i] = THREE.DataUtils.toHalfFloat((r.heights[j * w + i] - min) / (max - min));
  const t = new THREE.DataTexture(data, w, h, THREE.RedFormat, THREE.HalfFloatType);
  t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}

function landCanvas(r: Region, w: number) {
  const D = (W * r.depthKm) / r.widthKm, h = Math.round((w * D) / W);
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const g = cv.getContext("2d")!;
  // Vegetation from Sentinel-2 NDVI, as a green ramp that fades out on bare ground.
  const sm = document.createElement("canvas"); sm.width = r.data.w; sm.height = r.data.h;
  const sg = sm.getContext("2d")!;
  const img = sg.createImageData(r.data.w, r.data.h);
  for (let i = 0; i < r.ndvi.length; i++) {
    const v = r.ndvi[i], t = clamp((v - 0.18) / 0.6);
    img.data[i * 4] = 150 - t * 92; img.data[i * 4 + 1] = 176 - t * 78; img.data[i * 4 + 2] = 120 - t * 64;
    img.data[i * 4 + 3] = Math.round(255 * Math.pow(t, 1.1) * 0.62);
  }
  sg.putImageData(img, 0, 0);
  g.imageSmoothingQuality = "high";
  g.drawImage(sm, 0, 0, w, h);
  const s = w / 1536;
  const path = (pts: UV[], close = false) => { g.beginPath(); pts.forEach(([u, v], i) => (i ? g.lineTo(u * w, v * h) : g.moveTo(u * w, v * h))); if (close) g.closePath(); };
  g.lineCap = "round"; g.lineJoin = "round";
  g.strokeStyle = "rgba(23,32,29,0.42)"; g.lineWidth = 1.3 * s;
  for (const l of r.vectors.roads) { path(l); g.stroke(); }
  g.fillStyle = "rgba(79,138,160,0.92)";
  for (const p of r.vectors.water) { path(p, true); g.fill(); }
  g.strokeStyle = "rgba(79,138,160,0.95)"; g.lineWidth = 2.2 * s;
  for (const l of r.vectors.rivers) { path(l); g.stroke(); }
  return cv;
}

/** The illustrative estimate (red) and how much record supports it (green). */
function estimateCanvas(sc: Scenario, D: number) {
  const w = 256, h = Math.round((w * D) / W);
  const mk = () => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; return cv; };
  const est = mk(), conf = mk(), out = mk();
  const ge = est.getContext("2d")!, gc = conf.getContext("2d")!;
  ge.fillStyle = "#000"; ge.fillRect(0, 0, w, h);
  gc.fillStyle = "#000"; gc.fillRect(0, 0, w, h);
  const ts = sc.cells.filter((x) => x.cattle > 0).map((x) => x.t);
  const t0 = Math.min(...ts), t1 = Math.max(...ts);
  ge.filter = "blur(7px)";
  for (const cell of sc.cells) {
    if (cell.cattle <= 0) continue;
    const v = Math.pow(clamp(1 - (cell.t - t0) / (t1 - t0)), 1.4) * (0.55 + 0.45 * cell.suit);
    const k = Math.round(v * 255);
    ge.fillStyle = `rgb(${k},${k},${k})`;
    ge.beginPath(); cell.ring.forEach(([u, vv], i) => (i ? ge.lineTo(u * w, vv * h) : ge.moveTo(u * w, vv * h))); ge.closePath(); ge.fill();
  }
  gc.filter = "blur(7px)";
  gc.globalCompositeOperation = "lighter";
  for (const hd of sc.herds) {
    const k = Math.min(255, 40 + hd.head * 1.4);
    gc.fillStyle = `rgb(${k},${k},${k})`;
    gc.beginPath(); gc.arc(hd.p[0] * w, hd.p[1] * h, 7, 0, Math.PI * 2); gc.fill();
  }
  const a = ge.getImageData(0, 0, w, h).data, b = gc.getImageData(0, 0, w, h).data;
  let top = 1;
  for (let i = 0; i < w * h; i++) top = Math.max(top, a[i * 4]);
  const go = out.getContext("2d")!;
  const o = go.createImageData(w, h);
  for (let i = 0; i < w * h; i++) { o.data[i * 4] = Math.min(255, Math.round((a[i * 4] / top) * 255)); o.data[i * 4 + 1] = b[i * 4]; o.data[i * 4 + 3] = 255; }
  go.putImageData(o, 0, 0);
  return out;
}

/* ── Poses ───────────────────────────────────────────────────────────── */

type Beat = { pose: Pose; shiftX: number; shiftY: number };
const P = (target: Pose["target"], dist: number, az: number, el: number, fov = 30): Pose => ({ target, dist, az, el, fov });

function beats(narrow: boolean): Record<keyof typeof T, Beat> {
  if (narrow) return {
    hero: { pose: P([0, 1.6, 0], 46, 0.72, 0.5), shiftX: 0, shiftY: 0.16 },
    apart: { pose: P([0, 2.4, 0], 47, 0.95, 0.36), shiftX: -0.06, shiftY: 0.16 },
    register: { pose: P([0, 0.3, 0], 30, 0.78, 0.66), shiftX: 0, shiftY: 0.15 },
    history: { pose: P([0, 2.4, 0], 44, 1.02, 0.3), shiftX: 0, shiftY: 0.13 },
    pattern: { pose: P([0, 0.4, 0], 30, 0.86, 0.78), shiftX: 0, shiftY: 0.15 },
    plan: { pose: P([0, 0, 0], 30, 0.0001, 1.52), shiftX: 0, shiftY: 0.15 },
    end: { pose: P([0, 0, 0], 30, 0.0001, 1.52), shiftX: 0, shiftY: 0.15 },
  };
  return {
    hero: { pose: P([0, 1.6, 0], 30.5, 0.74, 0.47), shiftX: 0.235, shiftY: 0.03 },
    apart: { pose: P([0, 2.4, 0], 35, 0.98, 0.33), shiftX: 0.08, shiftY: 0.02 },
    register: { pose: P([0, 0.2, 0], 22, 0.8, 0.64), shiftX: 0.17, shiftY: 0.02 },
    history: { pose: P([0, 2.5, 0], 30, 1.06, 0.27), shiftX: 0.1, shiftY: 0 },
    pattern: { pose: P([0, 0.4, 0], 21, 0.88, 0.76), shiftX: 0.17, shiftY: 0.02 },
    plan: { pose: P([0, 0, 0], 25, 0.0001, 1.5), shiftX: 0.16, shiftY: -0.02 },
    end: { pose: P([0, 0, 0], 25, 0.0001, 1.5), shiftX: 0.16, shiftY: -0.02 },
  };
}

/** How far out of register each plate slips in chapter 02: x, z, turn, scale. */
const SLIP: [number, number, number, number][] = [
  [0, 0, 0, 1],
  [-1.0, 0.55, 0.075, 1.07],
  [0.75, -0.8, -0.055, 0.93],
  [-0.55, -1.05, 0.12, 0.9],
  [1.2, 0.65, -0.095, 1.1],
  [-1.35, 0.35, 0.045, 0.86],
];

/* ── The stage ──────────────────────────────────────────────────────── */

export async function startScene(o: { canvas: HTMLCanvasElement; layer: HTMLDivElement; narrow: boolean; reduce: boolean; onFirstFrame(): void }): Promise<SceneHandle> {
  const big = !o.narrow && window.innerWidth * (window.devicePixelRatio || 1) > 1700;
  const [r, sc] = await Promise.all([
    loadRegion("hero", big ? 2048 : 1024),
    fetch("/atlas/hero/scenario.json").then((x) => x.json() as Promise<Scenario>),
  ]);
  const stage = new Stage(o.canvas, { maxDpr: o.narrow ? 2 : 1.75 });
  const D = (W * r.depthKm) / r.widthKm;
  const size = new THREE.Vector2(W, D);
  const at = (p: UV, y = 0) => new THREE.Vector3((p[0] - 0.5) * W, y, (p[1] - 0.5) * D);
  const km = [r.widthKm, r.depthKm];
  const town = (n: string): UV => r.vectors.towns.find((t) => t.name === n)?.p ?? sc.markets.find((m) => m.name === n)?.p ?? [0.5, 0.5];

  const root = new THREE.Group();
  stage.scene.add(root);

  // Textures.
  const imagery = new THREE.Texture(r.imagery as ImageBitmap);
  imagery.colorSpace = THREE.SRGBColorSpace; imagery.flipY = false; imagery.anisotropy = 8;
  imagery.generateMipmaps = true; imagery.minFilter = THREE.LinearMipmapLinearFilter; imagery.needsUpdate = true;
  const heights = heightTexture(r);
  const land = new THREE.CanvasTexture(landCanvas(r, big ? 2048 : 1536));
  land.colorSpace = THREE.SRGBColorSpace; land.anisotropy = 8;
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true;

  // Coverage of the illustrative sources: clinics around two towns, the laboratory near one.
  const mett = town("Mettupalayam"), kara = town("Karamadai"), annur = town("Annur");
  const cover: Record<string, [THREE.Vector4, THREE.Vector4]> = {
    clinic: [new THREE.Vector4(mett[0], mett[1], 3.1, 1), new THREE.Vector4(annur[0], annur[1], 2.3, 1)],
    lab: [new THREE.Vector4(kara[0], kara[1], 2.4, 1), new THREE.Vector4(mett[0], mett[1], 1.5, 1)],
  };
  const inside = (p: UV, k: "clinic" | "lab") => cover[k].some((v) => Math.hypot((p[0] - v.x) * W, (p[1] - v.y) * D) < v.z);

  // ── Plates, bottom to top.
  const plates = PLATES.map((pl, i) => {
    const mode = pl.key === "imagery" ? 0 : pl.key === "elevation" ? 1 : 2;
    const tex = pl.key === "imagery" ? imagery : pl.key === "elevation" ? heights : pl.key === "land" ? land : blank;
    const cv = cover[pl.key];
    const mat = new THREE.ShaderMaterial({
      vertexShader: PLATE_VS, fragmentShader: PLATE_FS, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: {
        uTex: { value: tex }, uMode: { value: mode }, uShow: { value: 1 }, uContent: { value: 1 }, uGlass: { value: i === 0 ? 1 : 0.035 }, uDim: { value: 0 },
        uCover: { value: cv ? 1 : 0 }, uHatch: { value: 1 }, uC0: { value: cv?.[0] ?? new THREE.Vector4() }, uC1: { value: cv?.[1] ?? new THREE.Vector4() },
        uInk: { value: INK }, uPaper: { value: PAPER }, uSize: { value: size }, uElev: { value: new THREE.Vector2(r.height.min, r.height.max) },
      },
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2), mat);
    mesh.renderOrder = 10 + i * 2;
    const group = new THREE.Group();
    group.add(mesh);
    root.add(group);
    return { key: pl.key, group, mat, mesh, points: null as THREE.Points | null };
  });

  // ── Records. Every herd is on the register; some were seen at a clinic, some tested.
  const rand = rng(20251216);
  const cellOf = (p: UV) => {
    let best = 0, bd = Infinity;
    sc.cells.forEach((cl, i) => { const d = (cl.c[0] - p[0]) ** 2 + (cl.c[1] - p[1]) ** 2; if (d < bd) { bd = d; best = i; } });
    return best;
  };
  const reportDay = new Map<number, number>();
  for (const [cell, day] of sc.strategies.none.reports) if (!reportDay.has(cell)) reportDay.set(cell, day);
  type Ev = { day: number; kind: 0 | 1 | 2 };
  const herds = sc.herds.map((hd) => {
    const ev: Ev[] = [];
    if (inside(hd.p, "clinic")) { const n = 1 + Math.floor(rand() * 4); for (let k = 0; k < n; k++) ev.push({ day: 4 + rand() * 94, kind: 0 }); }
    if (inside(hd.p, "lab") && rand() < 0.45) ev.push({ day: 8 + rand() * 88, kind: 1 });
    const rd = reportDay.get(cellOf(hd.p));
    if (rd !== undefined && rand() < 0.5) ev.push({ day: Math.min(99, rd + rand() * 6), kind: 2 });
    return { ...hd, ev };
  });
  // The example: a herd near Karamadai with a register entry, clinic visits and a test.
  const focus = herds
    .map((hd, i) => ({ i, d: Math.hypot((hd.p[0] - kara[0]) * km[0], (hd.p[1] - kara[1]) * km[1]), ok: hd.ev.some((e) => e.kind === 0) && hd.ev.some((e) => e.kind === 1) }))
    .filter((x) => x.ok).sort((a, b) => a.d - b.d)[0]?.i ?? 0;
  const hs = (head: number) => 30 + Math.sqrt(head) * 6;
  const onPlate = (key: string, list: Mark[]) => {
    const pl = plates.find((x) => x.key === key)!;
    const pts = marks(list);
    pts.renderOrder = pl.mesh.renderOrder + 1;
    pl.group.add(pts);
    pl.points = pts;
  };
  const lift = 0.02;
  onPlate("register", herds.flatMap((hd, i) => [
    { p: at(hd.p, lift), size: hs(hd.head), tint: INK, shape: 0 },
    ...(i === focus ? [{ p: at(hd.p, lift), size: 190, tint: OCHRE, shape: 3 }] : []),
  ]));
  onPlate("clinic", herds.flatMap((hd, i) => hd.ev.some((e) => e.kind === 0) ? [
    { p: at(hd.p, lift), size: 62, tint: TEAL, shape: 1 },
    ...(i === focus ? [{ p: at(hd.p, lift), size: 190, tint: OCHRE, shape: 3 }] : []),
  ] : []));
  onPlate("lab", herds.flatMap((hd, i) => hd.ev.some((e) => e.kind === 1) ? [
    { p: at(hd.p, lift), size: 56, tint: BLUE, shape: 2 },
    ...(i === focus ? [{ p: at(hd.p, lift), size: 190, tint: OCHRE, shape: 3 }] : []),
  ] : []));

  // ── Histories, rising from the registered stack.
  const STACK_TOP = (PLATES.length - 1) * 0.035 + 0.04;
  const hist = new THREE.Group();
  hist.position.y = STACK_TOP;
  root.add(hist);
  const tp: number[] = [], tt: number[] = [];
  for (const hd of herds) { const p = at(hd.p); tp.push(p.x, 0, p.z, p.x, 0, p.z); tt.push(0, 1); }
  const tg = new THREE.BufferGeometry();
  tg.setAttribute("position", new THREE.Float32BufferAttribute(tp, 3));
  tg.setAttribute("tt", new THREE.Float32BufferAttribute(tt, 1));
  const threadMat = new THREE.ShaderMaterial({ vertexShader: THREAD_VS, fragmentShader: THREAD_FS, transparent: true, depthWrite: false, uniforms: { uGrow: { value: 0 }, uH: { value: HIST }, uCol: { value: INK }, uShow: { value: 0 } } });
  const threads = new THREE.LineSegments(tg, threadMat);
  threads.renderOrder = 30;
  const beads = marks(herds.flatMap((hd) => hd.ev.map((e) => ({ p: at(hd.p), day: e.day, size: e.kind === 2 ? 70 : 54, tint: e.kind === 0 ? TEAL : e.kind === 1 ? BLUE : OCHRE, shape: e.kind === 0 ? 1 : e.kind === 1 ? 2 : 0 }))), true);
  beads.renderOrder = 31;
  // The focus herd's own thread, drawn heavier.
  const fp = at(herds[focus].p);
  const focusLine = new LineSegments2(new LineSegmentsGeometry().setPositions([fp.x, 0, fp.z, fp.x, HIST, fp.z]), new LineMaterial({ color: OCHRE, linewidth: 2.2, transparent: true, opacity: 0, depthWrite: false }));
  focusLine.renderOrder = 32;
  // The cube the histories stand in: the plate outline at the bottom and top, four uprights.
  const hw = W / 2, hd2 = D / 2;
  const corners: [number, number][] = [[-hw, -hd2], [hw, -hd2], [hw, hd2], [-hw, hd2]];
  const cube: number[] = [];
  for (let k = 0; k < 4; k++) {
    const [ax, az] = corners[k], [bx, bz] = corners[(k + 1) % 4];
    cube.push(ax, HIST, az, bx, HIST, bz, ax, 0, az, ax, HIST, az);
  }
  for (let d = 25; d < 100; d += 25) { const y = (d / 100) * HIST; cube.push(hw, y, -hd2, hw + 0.3, y, -hd2); }
  const cubeMat = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0, depthWrite: false });
  const cubeLines = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(cube, 3)), cubeMat);
  cubeLines.renderOrder = 29;
  hist.add(cubeLines, threads, beads, focusLine);

  // ── The estimate.
  const estTex = new THREE.CanvasTexture(estimateCanvas(sc, D));
  estTex.colorSpace = THREE.NoColorSpace;
  const surfMat = new THREE.ShaderMaterial({
    vertexShader: SURF_VS, fragmentShader: SURF_FS, transparent: true, depthWrite: true,
    uniforms: {
      uEst: { value: estTex }, uLift: { value: 0 }, uShow: { value: 0 }, uAlpha: { value: 1 }, uThin: { value: 1 }, uSize: { value: size },
      uLo: { value: c("#e4e9e3") }, uMid: { value: c("#6f9e93") }, uHi: { value: c("#b47a24") }, uInk: { value: INK }, uPaper: { value: PAPER },
    },
  });
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(W, D, o.narrow ? 120 : 200, o.narrow ? 110 : 182).rotateX(-Math.PI / 2), surfMat);
  surface.position.y = STACK_TOP + 0.01;
  surface.renderOrder = 26;
  surface.visible = false;
  root.add(surface);

  // ── The plan: the ten areas the estimate ranks highest, and three routes from Mettupalayam.
  const ranked = sc.cells.map((cl, i) => ({ i, v: cl.cattle > 0 ? (1 - (cl.t - 12.6) / 14.7) * (0.55 + 0.45 * cl.suit) : -1 })).sort((a, b) => b.v - a.v).slice(0, 10).map((x) => sc.cells[x.i]);
  const PLAN_Y = STACK_TOP + 0.32;
  const ringPos: number[] = [];
  // Areas are drawn round: a circle inside each cell, as in the product.
  for (const cl of ranked) {
    const ctr = at(cl.c, PLAN_Y);
    const rad = (cl.ring.reduce((sum, q) => sum + at(q, PLAN_Y).distanceTo(ctr), 0) / cl.ring.length) * 0.866 * 0.9;
    for (let k = 0; k < 40; k++) {
      const a0 = (k / 40) * Math.PI * 2, a1 = ((k + 1) / 40) * Math.PI * 2;
      ringPos.push(ctr.x + Math.cos(a0) * rad, PLAN_Y, ctr.z + Math.sin(a0) * rad, ctr.x + Math.cos(a1) * rad, PLAN_Y, ctr.z + Math.sin(a1) * rad);
    }
  }
  const ringMat = new LineMaterial({ color: OCHRE, linewidth: 2, transparent: true, opacity: 0, depthWrite: false });
  const rings = new LineSegments2(new LineSegmentsGeometry().setPositions(ringPos), ringMat);
  rings.renderOrder = 40;
  const mid: UV = [ranked.reduce((sum, x) => sum + x.c[0], 0) / ranked.length, ranked.reduce((sum, x) => sum + x.c[1], 0) / ranked.length];
  const base = r.vectors.towns.slice().sort((a, b) => Math.hypot(a.p[0] - mid[0], a.p[1] - mid[1]) - Math.hypot(b.p[0] - mid[0], b.p[1] - mid[1]))[0]?.p ?? mett;
  const depot = at(base, PLAN_Y);
  const bearing = (cl: Cell) => { const p = at(cl.c, PLAN_Y); return Math.atan2(p.z - depot.z, p.x - depot.x); };
  const byAngle = ranked.slice().sort((a, b) => bearing(a) - bearing(b));
  const routePos: number[] = [];
  for (let team = 0; team < 3; team++) {
    const group = byAngle.slice(Math.round((team * byAngle.length) / 3), Math.round(((team + 1) * byAngle.length) / 3));
    let cur = depot.clone();
    while (group.length) {
      group.sort((a, b) => at(a.c, PLAN_Y).distanceTo(cur) - at(b.c, PLAN_Y).distanceTo(cur));
      const nx = at(group.shift()!.c, PLAN_Y);
      routePos.push(cur.x, cur.y, cur.z, nx.x, nx.y, nx.z);
      cur = nx;
    }
  }
  const routeMat = new LineMaterial({ color: INK, linewidth: 1.4, dashed: true, dashSize: 0.18, gapSize: 0.12, transparent: true, opacity: 0, depthWrite: false });
  const routes = new LineSegments2(new LineSegmentsGeometry().setPositions(routePos), routeMat);
  routes.computeLineDistances();
  routes.renderOrder = 41;
  const depotMark = marks([{ p: depot, size: 120, tint: INK, shape: 0 }]);
  depotMark.renderOrder = 42;
  root.add(rings, routes, depotMark);

  // ── Shadows.
  const floorMat = new THREE.ShaderMaterial({
    vertexShader: FLOOR_VS, fragmentShader: FLOOR_FS, transparent: true, depthWrite: false,
    uniforms: {
      uP: { value: plates.map(() => new THREE.Vector4(0, 0, 0, 1)) }, uQ: { value: plates.map(() => new THREE.Vector2(1, 0.2)) },
      uHalf: { value: new THREE.Vector2(W / 2, D / 2) }, uLight: { value: new THREE.Vector2(0.42, 0.55) }, uInk: { value: INK }, uShow: { value: 1 },
    },
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), floorMat);
  floor.position.y = FLOOR;
  floor.renderOrder = -1;
  root.add(floor);

  // ── Labels on the stage: one tag per plate, the example herd, the time axis.
  const tagEls = Array.from(o.layer.querySelectorAll<HTMLElement>("[data-plate]"));
  const herdEl = o.layer.querySelector<HTMLElement>("[data-herd]");
  const axisEl = o.layer.querySelector<HTMLElement>("[data-axis]");
  const herdLines = o.layer.querySelector<SVGSVGElement>("[data-herd-lines]");
  const tagLines = o.layer.querySelector<SVGSVGElement>("[data-tag-lines]");
  const set = (el: HTMLElement | null, x: number, y: number, a: number) => {
    if (!el) return;
    if (a < 0.01) { if (el.style.visibility !== "hidden") { el.style.visibility = "hidden"; el.style.opacity = "0"; } return; }
    el.style.visibility = "visible";
    el.style.opacity = a.toFixed(3);
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  };

  // ── State.
  const keys = Object.keys(T) as (keyof typeof T)[];
  const focusMid = at(mid, 0);
  const build = () => {
    const b = beats(o.narrow);
    // The plan is read up close: centre it on the priority areas and their routes.
    for (const k of ["plan", "end"] as const) b[k] = { ...b[k], pose: { ...b[k].pose, target: [focusMid.x, 0, focusMid.z], dist: o.narrow ? 25 : 18 } };
    if (!o.narrow) {
      // A narrower landscape window: stand back and move right, so the subject keeps clear of the words.
      const f = clamp(1.6 / (o.canvas.clientWidth / Math.max(1, o.canvas.clientHeight)), 1, 1.4);
      for (const k of keys) b[k] = { ...b[k], pose: { ...b[k].pose, dist: b[k].pose.dist * f }, shiftX: b[k].shiftX + (f - 1) * 0.3 };
    }
    return b;
  };
  let B = build();
  let u = 0, time = 0, px = 0, py = 0, tx = 0, ty = 0, first = true;
  const pose = (v: number) => {
    let k = 0;
    while (k < keys.length - 2 && v > T[keys[k + 1]]) k++;
    const a = keys[k], b = keys[k + 1];
    const t = ease(ramp(v, T[a] + (T[b] - T[a]) * 0.12, T[b] - (T[b] - T[a]) * 0.08));
    return { pose: mixPose(B[a].pose, B[b].pose, t), sx: B[a].shiftX + (B[b].shiftX - B[a].shiftX) * t, sy: B[a].shiftY + (B[b].shiftY - B[a].shiftY) * t };
  };
  const tmp = new THREE.Vector3();

  const frame = (now: number) => {
    time = now;
    // Pointer tilt and a slow drift, in the opening only.
    const open = 1 - ramp(u, 0.2, 0.9);
    tx += (px - tx) * 0.05; ty += (py - ty) * 0.05;
    root.rotation.y = (o.reduce ? 0 : Math.sin(time * 0.07) * 0.035 * open) + tx * 0.06 * open;
    root.rotation.x = ty * 0.03 * open;

    const pz = pose(u);
    stage.shiftX = pz.sx; stage.shiftY = pz.sy;
    stage.setPose(pz.pose);

    // Plates: apart and out of register (02), then into register and closed up (03).
    const slip = band(u, T.hero + 0.3, T.apart - 0.05, T.apart + 0.3, T.register - 0.12);
    const close = ease(ramp(u, T.apart + 0.35, T.register));
    const gap = (0.82 + 0.34 * ease(ramp(u, 0.25, T.apart))) * (1 - close) + 0.035 * close;
    const hatch = 1 - ease(ramp(u, T.apart + 0.3, T.register - 0.2));
    const upper = 1 - ease(ramp(u, T.register + 0.15, T.history - 0.35));   // upper plates give way to histories
    const dim = ease(ramp(u, T.register + 0.2, T.history)) * 0.85;
    const surfIn = ease(ramp(u, T.history + 0.55, T.pattern - 0.1));
    const floorQ = floorMat.uniforms.uQ.value as THREE.Vector2[], floorP = floorMat.uniforms.uP.value as THREE.Vector4[];
    plates.forEach((pl, i) => {
      const [dx, dz, rot, s] = SLIP[i];
      pl.group.position.set(dx * slip, i * gap, dz * slip);
      pl.group.rotation.y = rot * slip;
      pl.group.scale.setScalar(1 + (s - 1) * slip);
      const m = pl.mat.uniforms;
      if (i === 0) m.uDim.value = dim * (1 - ease(ramp(u, T.pattern + 0.35, T.plan - 0.1)) * 0.55);
      else {
        m.uContent.value = upper;
        m.uShow.value = (0.3 + 0.7 * upper) * (1 - surfIn * 0.92);
        m.uGlass.value = 0.035 * upper;
        m.uHatch.value = hatch;
      }
      if (pl.points) (pl.points.material as THREE.ShaderMaterial).uniforms.uShow.value = upper;
      floorP[i].set(dx * slip, dz * slip, rot * slip, 1 + (s - 1) * slip);
      floorQ[i].set(i * gap - FLOOR, i === 0 ? 0.55 : 0.12 * upper);
    });

    // Histories rise (04), then settle into the estimate (05).
    const grow = ease(ramp(u, T.register + 0.35, T.history - 0.05));
    const settle = ease(ramp(u, T.history + 0.4, T.pattern - 0.15));
    threadMat.uniforms.uGrow.value = grow;
    threadMat.uniforms.uH.value = HIST * (1 - settle);
    threadMat.uniforms.uShow.value = 0.28 * grow * (1 - settle);
    const bu = (beads.material as THREE.ShaderMaterial).uniforms;
    bu.uGrow.value = grow; bu.uH.value = HIST * (1 - settle); bu.uShow.value = grow * (1 - settle);
    cubeMat.opacity = 0.35 * grow * (1 - settle);
    (focusLine.material as LineMaterial).opacity = grow * (1 - settle);
    focusLine.scale.y = Math.max(0.001, grow * (1 - settle));
    hist.visible = grow * (1 - settle) > 0.001;

    const showSurf = surfIn;
    surface.visible = showSurf > 0.001;
    surfMat.uniforms.uShow.value = showSurf;
    const flat = ease(ramp(u, T.pattern + 0.35, T.plan - 0.15));
    surfMat.uniforms.uLift.value = 2.3 * showSurf * (1 - flat * 0.9);
    surfMat.uniforms.uAlpha.value = 1 - flat * 0.55;
    surfMat.uniforms.uThin.value = 1 - flat * 0.6;

    const plan = ease(ramp(u, T.pattern + 0.6, T.plan));
    ringMat.opacity = plan;
    routeMat.opacity = ease(ramp(u, T.pattern + 0.8, T.plan + 0.15)) * 0.85;
    (depotMark.material as THREE.ShaderMaterial).uniforms.uShow.value = routeMat.opacity;
    rings.visible = routes.visible = depotMark.visible = plan > 0.001;

    // Point sizes follow the pixel ratio and how much of the screen the plates fill.
    const scale = (o.canvas.clientHeight / 900) * stage.renderer.getPixelRatio() * 2.9 * (o.narrow ? 1.3 : 1);
    for (const pl of plates) if (pl.points) (pl.points.material as THREE.ShaderMaterial).uniforms.uScale.value = scale;
    bu.uScale.value = scale;
    (depotMark.material as THREE.ShaderMaterial).uniforms.uScale.value = scale;

    // Labels.
    stage.scene.updateMatrixWorld();
    const tagOn = band(u, T.hero + 0.45, T.apart - 0.1, T.apart + 0.35, T.register - 0.3);
    // Tags stand in a column beside the plates, each tied to its plate's corner.
    if (tagOn > 0.01) {
      const qs = plates.map((pl) => { tmp.set(W / 2, 0, -D / 2).applyMatrix4(pl.group.matrixWorld); return stage.project(tmp); });
      const cw = o.layer.clientWidth, tw = o.narrow ? 132 : 262, gapY = o.narrow ? 26 : 44;
      const col = Math.min(cw - tw - (o.narrow ? 12 : 28), Math.max(...qs.map((q) => q.x)) + (o.narrow ? 14 : 34));
      const order = qs.map((q, i) => ({ i, y: q.y })).sort((a, b) => a.y - b.y);
      for (let k = 1; k < order.length; k++) order[k].y = Math.max(order[k].y, order[k - 1].y + gapY);
      const lines: string[] = [];
      for (const { i, y } of order) {
        set(tagEls[i] ?? null, col, y, tagOn);
        lines.push(`<path d="M${col.toFixed(1)},${y.toFixed(1)}L${(qs[i].x + 4).toFixed(1)},${qs[i].y.toFixed(1)}"/>`);
      }
      if (tagLines) { tagLines.style.opacity = tagOn.toFixed(3); tagLines.innerHTML = lines.join(""); }
    } else {
      tagEls.forEach((el) => set(el, 0, 0, 0));
      if (tagLines && tagLines.innerHTML) { tagLines.innerHTML = ""; tagLines.style.opacity = "0"; }
    }
    if (herdEl) {
      const a = band(u, T.apart - 0.3, T.apart + 0.05, T.register + 0.25, T.register + 0.55);
      const pts = (["register", "clinic", "lab"] as const).map((k) => {
        tmp.copy(at(herds[focus].p, lift)).applyMatrix4(plates.find((x) => x.key === k)!.group.matrixWorld);
        return stage.project(tmp);
      });
      // Beside the three marks on a wide screen; above them on a phone, clear of the plate labels.
      const ax = o.narrow ? pts.reduce((m, q) => m + q.x, 0) / 3 : Math.max(...pts.map((q) => q.x)) + 44;
      const ay = Math.min(...pts.map((q) => q.y)) - (o.narrow ? 56 : 34);
      herdEl.dataset.one = u > T.apart + 0.6 ? "1" : "0";
      set(herdEl, ax, ay, a);
      if (herdLines) {
        herdLines.style.opacity = a.toFixed(3);
        herdLines.innerHTML = a < 0.01 ? "" : pts.map((q) => `<path d="M${ax.toFixed(1)},${ay.toFixed(1)}L${q.x.toFixed(1)},${q.y.toFixed(1)}"/>`).join("");
      }
    }
    if (axisEl) {
      tmp.set(W / 2 + 0.35, STACK_TOP + HIST * grow * (1 - settle), -D / 2);
      const p = stage.project(tmp);
      set(axisEl, Math.min(p.x, o.layer.clientWidth - (o.narrow ? 130 : 150)), p.y, grow * (1 - settle) * ramp(u, T.register + 0.8, T.history - 0.2));
    }

    if (first) { first = false; requestAnimationFrame(() => o.onFirstFrame()); }
  };

  const resize = () => {
    stage.resize();
    B = build();
    const w = o.canvas.clientWidth, h = o.canvas.clientHeight;
    for (const m of [ringMat, routeMat, focusLine.material as LineMaterial]) m.resolution.set(w, h);
  };
  resize();
  stage.start((t) => frame(t));
  const io = new IntersectionObserver(([e]) => stage.setVisible(e.isIntersecting), { rootMargin: "120px" });
  io.observe(o.canvas);

  return {
    setU(v) { u = v; },
    setPointer(x, y) { px = x; py = y; },
    resize,
    ready: Promise.resolve(),
    dispose() {
      io.disconnect();
      stage.dispose();
      stage.scene.traverse((obj) => {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose()); else mat?.dispose?.();
      });
      for (const t of [imagery, heights, land, blank, estTex]) t.dispose();
    },
  };
}

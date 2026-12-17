/* The living collection: one WebGL world behind the first three chapters of
   the homepage. Every animal is a cast in its natural coat, with ambient occlusion
   baked into its vertices; one shader adds the measuring sweep (contour
   lines left where it passes), the section cut used to change specimens,
   hatched section faces and a cool rim. The floor can draw farm plots and a
   density surface. Everything is driven by u, the scroll position in
   screens (timeline.ts), plus a slow clock for the sweep in the opening. */

import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Stage, mixPose, type Pose } from "@/atlas/engine/stage";
import { MODELS, type Species } from "./catalog";
import { APPS } from "./copy";
import { T, band, clamp, ease, ramp } from "./timeline";

const BG = new THREE.Color("#0f201b");
const BONE = new THREE.Color("#e2dbcf");

/* Each species in a natural, muted coat: as it is most often seen in India. */
export const TINT: Record<Species, string> = {
  cow: "#5e2f1a", // Gir and Sahiwal red
  hen: "#5a2312", // desi hen
  carp: "#5e4a20", // bronze
  dog: "#74481f", // Indian pariah dog
  goat: "#3e2a1c",
  deer: "#6a3518", // chital
  pig: "#7a4a3e",
};
/** Coats for a herd, so a crowd reads as real animals rather than copies. */
const COATS: Partial<Record<Species, string[]>> = {
  cow: ["#5e2f1a", "#8a8478", "#6e4a2c", "#2e221b", "#4e2c1a", "#948c80", "#5e2f1a"],
  hen: ["#5a2312", "#948a7a", "#3a1d10", "#6e3a18"],
  carp: ["#5e4a20", "#4a4024", "#6a5628"],
  dog: ["#74481f", "#8a7d68", "#2a201a", "#5e3e1e"],
  goat: ["#3e2a1c", "#1c1612", "#8f877a", "#5a412a"],
};

/* Where the animals stand: a sky, its horizon and the ground, in display
   colours. The story begins in a field at dusk, moves onto the map, and each
   application has its own landscape. */
type Env = { sky: string; hor: string; floor: string };
const FIELD: Env = { sky: "#0e2622", hor: "#34442f", floor: "#2a3a26" };
const MAP: Env = { sky: "#0c2124", hor: "#173431", floor: "#1d3a35" };
const APP_ENV: Record<Species, Env> = {
  cow: { sky: "#0f2a1b", hor: "#3e5230", floor: "#2f4526" }, // pasture
  hen: { sky: "#261d10", hor: "#6a5230", floor: "#4e3f24" }, // straw
  carp: { sky: "#082230", hor: "#1f4a5e", floor: "#163a49" }, // pond
  dog: { sky: "#24140f", hor: "#6a3a28", floor: "#4a2c20" }, // street at dusk
  goat: { sky: "#1f200f", hor: "#5c5630", floor: "#444025" }, // dry hills
  deer: { sky: "#0b2216", hor: "#284a2f", floor: "#1e3a25" }, // forest
  pig: { sky: "#24181a", hor: "#6a463c", floor: "#4a332c" },
};

const INK = new THREE.Color("#8ccfe0");
const AMBER = new THREE.Color("#e0a05a");
const deg = (d: number) => (d * Math.PI) / 180;
const P = (x: number, y: number, z: number, dist: number, az: number, el: number, fov = 26): Pose => ({ target: [x, y, z], dist, az: deg(az), el: deg(el), fov });

/* ---------- shared shader state ---------- */

const shared = {
  uSweep: { value: -99 },
  uSweepDir: { value: new THREE.Vector3(1, 0, 0.35).normalize() },
  uTrail: { value: 1.6 },
  uLines: { value: 1 },
  uInk: { value: INK.clone() },
  uBg: { value: BG.clone() },
  /* Colours mixed after tone mapping are in display space. */
  uBgS: { value: new THREE.Vector3(0x0d / 255, 0x13 / 255, 0x11 / 255) },
  uInkS: { value: new THREE.Vector3(0x8c / 255, 0xcf / 255, 0xe0 / 255) },
};

type Own = { uDim: { value: number }; uCut: { value: number }; uCutOn: { value: number } };

export function bone(instanced = false, tint: string | THREE.Color = BONE): THREE.MeshStandardMaterial & { own: Own } {
  const m = new THREE.MeshStandardMaterial({ color: instanced ? 0xffffff : tint, roughness: 0.7, metalness: 0, vertexColors: true, envMapIntensity: 0.35, side: THREE.DoubleSide }) as THREE.MeshStandardMaterial & { own: Own };
  m.own = { uDim: { value: 0 }, uCut: { value: 99 }, uCutOn: { value: 0 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared, m.own);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vW;")
      .replace("#include <project_vertex>", `#include <project_vertex>
        vec4 wq = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wq = instanceMatrix * wq;
        #endif
        vW = (modelMatrix * wq).xyz;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vW;
        uniform float uSweep, uTrail, uLines, uDim, uCut, uCutOn;
        uniform vec3 uSweepDir, uInk, uBg, uBgS, uInkS;
        float isoLine(float v) { float w = fwidth(v); return 1.0 - smoothstep(0.0, w * 1.3, abs(fract(v - 0.5) - 0.5)); }`)
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
        float cutD = vW.y - uCut;
        if (uCutOn > 0.5 && cutD > 0.0) discard;`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        float along = dot(vW, uSweepDir);
        float behind = uSweep - along;
        float trail = behind > 0.0 ? exp(-behind / uTrail) : 0.0;
        float front = exp(-abs(behind) * 26.0);
        // Contours left by the measuring sweep are drawn into the surface, like ink on plaster.
        float contour = uLines * isoLine(vW.y * 24.0) * trail;
        diffuseColor.rgb *= 1.0 - contour * 0.4;`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float ink = uLines * front * 0.6 + contour * 0.1;
        if (uCutOn > 0.5) ink += 1.0 - smoothstep(0.0, 0.01, abs(cutD));
        float rim = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0), 3.0);
        totalEmissiveRadiance += uInk * ink + vec3(0.55, 0.62, 0.6) * rim * 0.1;`)
      .replace("#include <dithering_fragment>", `#include <dithering_fragment>
        if (!gl_FrontFacing) {
          float hatch = isoLine((vW.x + vW.y + vW.z) * 40.0);
          gl_FragColor.rgb = mix(uBgS * 1.6, uInkS, 0.18 + 0.5 * hatch);
        }
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uBgS, uDim);`);
  };
  if (instanced) m.customProgramCacheKey = () => "bone-inst";
  return m;
}

/* ---------- floor ---------- */

type Plot = { c: [number, number]; h: [number, number] };

function floorMaterial() {
  const u = {
    uCenter: { value: new THREE.Vector2() },
    uFade: { value: new THREE.Vector2(6, 22) },
    uGrid: { value: 0 },
    uPlots: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 0)) },
    uPlotAmt: { value: 0 },
    uDens: { value: null as THREE.Texture | null },
    uDensBox: { value: new THREE.Vector4(-12 * K, -12 * K, 24 * K, 24 * K) },
    uDensAmt: { value: 0 },
    uAmber: { value: AMBER.clone() },
    uRings: { value: [0, 1].map(() => new THREE.Vector3(0, 0, 0)) },
    uRingAmt: { value: 0 },
    uTime: { value: 0 },
  };
  // Matte: a ground that reflected the sky would read pale at grazing angles.
  const m = new THREE.MeshLambertMaterial({ color: new THREE.Color("#1a2320") });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared, u);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vW;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vW;
        uniform vec2 uCenter, uFade;
        uniform float uGrid, uPlotAmt, uDensAmt, uRingAmt, uSweep, uLines, uTime;
        uniform vec4 uPlots[3];
        uniform vec4 uDensBox;
        uniform sampler2D uDens;
        uniform vec3 uRings[2];
        uniform vec3 uSweepDir, uInk, uBg, uAmber, uBgS;
        float aa(float d, float w) { return 1.0 - smoothstep(0.0, w, d); }
        float isoLine(float v) { float w = fwidth(v); return 1.0 - smoothstep(0.0, w * 1.3, abs(fract(v - 0.5) - 0.5)); }`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        vec3 add = vec3(0.0);
        vec2 p = vW.xz;
        float g = max(isoLine(p.x * 0.2), isoLine(p.y * 0.2));
        add += uInk * g * uGrid * 0.07;
        for (int i = 0; i < 3; i++) {
          vec4 r = uPlots[i];
          if (r.z <= 0.0) continue;
          vec2 d = abs(p - r.xy) - r.zw;
          float edge = abs(max(d.x, d.y));
          float w = fwidth(p.x) * 1.5;
          add += uInk * aa(edge, w) * uPlotAmt * 0.55;
          add += uInk * (max(d.x, d.y) < 0.0 ? 0.025 : 0.0) * uPlotAmt;
        }
        if (uDensAmt > 0.0) {
          vec2 tuv = (p - uDensBox.xy) / uDensBox.zw;
          float v = texture2D(uDens, tuv).r;
          float l = isoLine(v * 9.0) * smoothstep(0.06, 0.16, v);
          add += mix(uInk, uAmber, smoothstep(0.35, 0.7, v)) * (l * 0.8 + v * 0.18) * uDensAmt;
        }
        for (int i = 0; i < 2; i++) {
          vec3 r = uRings[i];
          if (r.z <= 0.0) continue;
          float d = abs(length(p - r.xy) - r.z);
          float pulse = 0.6 + 0.4 * sin(uTime * 2.0 - float(i));
          add += uAmber * aa(d, fwidth(p.x) * 2.0) * uRingAmt * pulse;
        }
        float behind = uSweep - dot(vW, uSweepDir);
        add += uInk * exp(-abs(behind) * 26.0) * 0.25 * uLines;
        totalEmissiveRadiance += add;`)
      .replace("#include <dithering_fragment>", `#include <dithering_fragment>
        float rr = length(vW.xz - uCenter);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uBgS, smoothstep(uFade.x, uFade.y, rr));`);
  };
  return { m, u };
}

/* ---------- loading ---------- */

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
const geoCache = new Map<string, Promise<THREE.BufferGeometry>>();
/** The mesh with its node transform baked in: quantised files keep their scale on the node. */
export function geometry(url: string) {
  let p = geoCache.get(url);
  if (!p) {
    p = loader.loadAsync(url).then((g) => {
      let mesh: THREE.Mesh | null = null;
      g.scene.updateMatrixWorld(true);
      g.scene.traverse((o) => { if (!mesh && (o as THREE.Mesh).isMesh) mesh = o as THREE.Mesh; });
      if (!mesh) throw new Error("no mesh in " + url);
      const m = mesh as THREE.Mesh;
      const src = m.geometry, pos = src.attributes.position, n = pos.count;
      const arr = new Float32Array(n * 3), v = new THREE.Vector3();
      for (let i = 0; i < n; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); arr[i * 3] = v.x; arr[i * 3 + 1] = v.y; arr[i * 3 + 2] = v.z; }
      const out = new THREE.BufferGeometry();
      out.setAttribute("position", new THREE.BufferAttribute(arr, 3));
      if (src.attributes.normal) out.setAttribute("normal", src.attributes.normal);
      if (src.attributes.color) out.setAttribute("color", src.attributes.color);
      if (src.index) out.setIndex(src.index);
      out.computeBoundingSphere();
      out.computeBoundingBox();
      return out;
    });
    geoCache.set(url, p);
  }
  return p;
}

const withColor = (g: THREE.BufferGeometry, v = 1) => {
  const n = g.attributes.position.count;
  g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 4).fill(v), 4));
  return g;
};

/* ---------- the scenario (illustrative) ---------- */

/** Hero arrangement: species, position, heading (deg), lift. */
const HERO: [Species, number, number, number, number][] = [
  ["deer", -3.7, -3.7, 28, 0],
  ["dog", -1.6, -0.9, 18, 0],
  ["cow", 0.4, -1.4, -22, 0],
  ["hen", 1.85, -0.1, -100, 0],
  ["goat", 3.1, -1.8, -58, 0],
  ["carp", 4.7, -3.4, -35, 0.82],
];
const COW = new THREE.Vector3(0.4, 0, -1.4);
const COW_YAW = -22;

/** The district is laid out in units of K metres so that 2.4 m cattle have room. */
const K = 2.8;
/** Three farms around the example cow (which belongs to C), a clinic, a laboratory and a collection centre. */
const FARMS: { name: string; c: [number, number]; h: [number, number]; n: number; risk: number }[] = [
  { name: "A", c: [-6.2 * K, -4.2 * K], h: [2.4 * K, 1.8 * K], n: 14, risk: 0.15 },
  { name: "B", c: [5.6 * K, -5.0 * K], h: [2.2 * K, 1.9 * K], n: 13, risk: 0.55 },
  { name: "C", c: [0.6 * K, -0.6 * K], h: [2.9 * K, 2.2 * K], n: 16, risk: 1 },
];
const SITES = { clinic: new THREE.Vector3(-5.6 * K, 0, 3.2 * K), lab: new THREE.Vector3(6.4 * K, 0, 2.6 * K), centre: new THREE.Vector3(-1.2 * K, 0, -7.2 * K) };

function rng(seed: number) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/* ---------- anchors exposed to the DOM ---------- */

export type Anchors = Record<string, THREE.Vector3>;

export type World = {
  setU: (u: number) => void;
  setApp: (i: number) => void;
  resize: () => void;
  dispose: () => void;
  ready: Promise<void>;
};

export async function startWorld(opts: { canvas: HTMLCanvasElement; layer: HTMLElement; narrow: boolean; reduce: boolean; onFirstFrame: () => void }): Promise<World> {
  const { canvas, layer } = opts;
  let narrow = opts.narrow;
  const stage = new Stage(canvas, { maxDpr: narrow ? 2 : 1.75 });
  const R = stage.renderer;
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.toneMappingExposure = 0.96;
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFSoftShadowMap;
  const S = stage.scene;
  S.background = BG.clone();
  // Fog is mixed after the output conversion, so its colour is given in display values.
  S.fog = new THREE.Fog(new THREE.Color().setRGB(0x0d / 255, 0x13 / 255, 0x11 / 255, THREE.LinearSRGBColorSpace), 14, 46);
  const pm = new THREE.PMREMGenerator(R);
  S.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  stage.camera.near = 0.05;
  stage.camera.far = 200;

  const key = new THREE.DirectionalLight(0xffe0b8, 2.8);
  key.position.set(-5, 8, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -12; key.shadow.camera.right = 12; key.shadow.camera.top = 12; key.shadow.camera.bottom = -12;
  key.shadow.camera.near = 1; key.shadow.camera.far = 40;
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.025;
  S.add(key, key.target);
  const rim = new THREE.DirectionalLight(0x9cc8da, 1.3);
  rim.position.set(5, 3.5, -7);
  S.add(rim);
  const hemi = new THREE.HemisphereLight(0xc4dce2, 0x3a3222, 0.38);
  S.add(hemi);

  // The sky: a gradient from its colour overhead to the horizon, always around the camera.
  const skyU = { uTop: { value: new THREE.Vector3() }, uHor: { value: new THREE.Vector3() } };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(150, 32, 16),
    new THREE.ShaderMaterial({
      uniforms: skyU,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: false,
      fog: false,
      vertexShader: "varying vec3 vD; void main() { vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 uTop, uHor; varying vec3 vD; void main() { float t = smoothstep(-0.02, 0.5, vD.y); gl_FragColor = vec4(mix(uHor, uTop, pow(t, 0.6)), 1.0); }",
    }),
  );
  sky.renderOrder = -1;
  sky.frustumCulled = false;
  S.add(sky);
  const host = canvas.closest<HTMLElement>(".sx-world");
  const cA = new THREE.Color(), cB = new THREE.Color();
  const env = { sky: new THREE.Color(), hor: new THREE.Color(), floor: new THREE.Color() };
  let envKey = "";
  /** Blends two landscapes; colours stay in display values. */
  const raw = (h: string, c: THREE.Color) => c.setRGB(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255, THREE.LinearSRGBColorSpace);
  const setEnv = (a: Env, b: Env, t: number) => {
    env.sky.copy(raw(a.sky, cA)).lerp(raw(b.sky, cB), t);
    env.hor.copy(raw(a.hor, cA)).lerp(raw(b.hor, cB), t);
    env.floor.copy(raw(a.floor, cA)).lerp(raw(b.floor, cB), t);
  };
  const css = (c: THREE.Color) => `${Math.round(c.r * 255)} ${Math.round(c.g * 255)} ${Math.round(c.b * 255)}`;

  const floor = floorMaterial();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), floor.m);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  S.add(ground);

  /* ----- the collection ----- */
  const hero = new THREE.Group();
  S.add(hero);
  const heroMeshes = new Map<Species, THREE.Mesh & { material: ReturnType<typeof bone> }>();
  const mount = new THREE.Group();
  const load = HERO.map(async ([sp, x, z, yaw, lift]) => {
    const g = await geometry(MODELS[sp].url);
    const mesh = new THREE.Mesh(g, bone(false, TINT[sp])) as THREE.Mesh & { material: ReturnType<typeof bone> };
    mesh.position.set(x, lift, z);
    mesh.rotation.y = deg(yaw);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    hero.add(mesh);
    heroMeshes.set(sp, mesh);
    if (lift > 0) {
      const mat = bone(false, "#3a3a32");
      const rod = new THREE.Mesh(withColor(new THREE.CylinderGeometry(0.006, 0.006, lift, 8)), mat);
      rod.position.set(x, lift / 2, z);
      const base = new THREE.Mesh(withColor(new THREE.CylinderGeometry(0.11, 0.12, 0.03, 48)), mat);
      base.position.set(x, 0.015, z);
      rod.castShadow = base.castShadow = true;
      mount.add(rod, base);
      mesh.userData.mount = mat;
    }
  });
  hero.add(mount);

  /* ----- herd, farms and sites (technology chapter) ----- */
  const herdGroup = new THREE.Group();
  S.add(herdGroup);
  const herdMat = bone(true);
  const rand = rng(7);
  const herdPos: { x: number; z: number; yaw: number; farm: number; delay: number }[] = [];
  FARMS.forEach((f, fi) => {
    for (let i = 0; i < f.n; i++) {
      let x = 0, z = 0, ok = false;
      for (let t = 0; t < 60 && !ok; t++) {
        x = f.c[0] + (rand() * 2 - 1) * (f.h[0] - 1.6);
        z = f.c[1] + (rand() * 2 - 1) * (f.h[1] - 1.2);
        ok = Math.hypot(x - COW.x, z - COW.z) > 3.4 && herdPos.every((p) => Math.hypot(p.x - x, p.z - z) > 2.7);
      }
      herdPos.push({ x, z, yaw: rand() * 360, farm: fi, delay: rand() });
    }
  });
  let herd: THREE.InstancedMesh | null = null;
  const sites = new THREE.Group();
  herdGroup.add(sites);
  // Places are marked, not modelled: a ring on the ground and a slender mast.
  const siteMat = new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0, depthWrite: false, fog: false });
  for (const p of Object.values(SITES)) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.22, 64), siteMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(p.x, 0.03, p.z);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.32, 32), siteMat);
    dot.rotation.x = -Math.PI / 2;
    dot.position.set(p.x, 0.03, p.z);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.2, 8), siteMat);
    mast.position.set(p.x, 1.6, p.z);
    sites.add(ring, dot, mast);
  }

  // Links: each is drawn progressively with drawRange.
  const linkMat = new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const routeMat = new THREE.MeshBasicMaterial({ color: AMBER, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const arc = (a: THREE.Vector3, b: THREE.Vector3, h: number, mat: THREE.Material) => {
    const mid = a.clone().add(b).multiplyScalar(0.5); mid.y = h;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const geo = new THREE.TubeGeometry(curve, 96, 0.05, 6, false);
    const m = new THREE.Mesh(geo, mat);
    m.frustumCulled = false;
    herdGroup.add(m);
    return m;
  };
  const cowTop = COW.clone().setY(1.4);
  const farmC = new THREE.Vector3(FARMS[2].c[0], 0.02, FARMS[2].c[1]);
  const farmB = new THREE.Vector3(FARMS[1].c[0], 0.02, FARMS[1].c[1]);
  const top = (v: THREE.Vector3) => v.clone().setY(3.2);
  const links = [
    arc(cowTop, top(SITES.clinic), 3.6 * K, linkMat),
    arc(cowTop, top(SITES.lab), 3.8 * K, linkMat),
    arc(cowTop, top(SITES.centre), 3.4 * K, linkMat),
    arc(new THREE.Vector3(FARMS[0].c[0], 0.05, FARMS[0].c[1]), top(SITES.clinic), 1.8 * K, linkMat),
    arc(new THREE.Vector3(FARMS[1].c[0], 0.05, FARMS[1].c[1]), top(SITES.lab), 1.6 * K, linkMat),
  ];
  const route = [arc(SITES.clinic.clone().setY(0.05), farmC, 0.7 * K, routeMat), arc(farmC, farmB, 0.7 * K, routeMat)];

  // Density surface for the analysis step: cows weighted by their farm's risk.
  const DN = 128;
  const dens = new Float32Array(DN * DN);
  const box = floor.u.uDensBox.value;
  let dmax = 0;
  for (let j = 0; j < DN; j++) for (let i = 0; i < DN; i++) {
    const x = box.x + ((i + 0.5) / DN) * box.z, z = box.y + ((j + 0.5) / DN) * box.w;
    let v = 0;
    for (const h of herdPos) v += FARMS[h.farm].risk * Math.exp(-((x - h.x) ** 2 + (z - h.z) ** 2) / (2 * (1.6 * K) ** 2));
    v += Math.exp(-((x - COW.x) ** 2 + (z - COW.z) ** 2) / (2 * (1.6 * K) ** 2));
    dens[j * DN + i] = v; dmax = Math.max(dmax, v);
  }
  const dtex = new THREE.DataTexture(new Uint8Array(DN * DN * 4).map((_, k) => (k % 4 === 3 ? 255 : Math.round((dens[Math.floor(k / 4)] / dmax) * 255))), DN, DN, THREE.RGBAFormat);
  dtex.magFilter = THREE.LinearFilter; dtex.minFilter = THREE.LinearFilter; dtex.needsUpdate = true;
  floor.u.uDens.value = dtex;
  FARMS.forEach((f, i) => floor.u.uPlots.value[i].set(f.c[0], f.c[1], f.h[0], f.h[1]));
  floor.u.uRings.value[0].set(farmC.x, farmC.z, 3.9 * K);
  floor.u.uRings.value[1].set(farmB.x, farmB.z, 3.1 * K);

  /* ----- applications: one specimen stand far from the collection ----- */
  const APX = 90;
  const apps = new THREE.Group();
  apps.position.set(APX, 0, 0);
  S.add(apps);
  const plinthMat = bone(false, "#9a8f7c");
  // A low turned base, a rod for the fish, and a measured ring on the ground.
  const plinth = new THREE.Mesh(withColor(new THREE.CylinderGeometry(1, 1.03, 1, 96), 0.22), plinthMat);
  plinth.castShadow = plinth.receiveShadow = true;
  const rod = new THREE.Mesh(withColor(new THREE.CylinderGeometry(0.008, 0.008, 1, 8)), plinthMat);
  rod.castShadow = true;
  const ringMat = new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(1, 1.012, 160), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.006;
  apps.add(plinth, rod, ring);
  const appMeshes: (THREE.Mesh & { material: ReturnType<typeof bone> })[] = [];
  const crowds: THREE.InstancedMesh[] = [];
  const crowdMat = bone(true);
  const appLoad = APPS.map(async (a, i) => {
    const g = await geometry(MODELS[a.species].url);
    const mesh = new THREE.Mesh(g, bone(false, TINT[a.species])) as THREE.Mesh & { material: ReturnType<typeof bone> };
    mesh.castShadow = true;
    mesh.visible = false;
    apps.add(mesh);
    appMeshes[i] = mesh;
    const lo = MODELS[a.species].lo;
    if (lo) {
      const lg = await geometry(lo);
      const n = a.species === "hen" ? 60 : a.species === "carp" ? 40 : 24;
      const im = new THREE.InstancedMesh(lg, crowdMat, n);
      const r2 = rng(11 + i), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1);
      const len = a.species === "hen" ? 0.45 : a.species === "carp" ? 0.35 : a.species === "cow" ? 2.4 : 1.1;
      for (let k = 0; k < n; k++) {
        const ang = deg(120 + r2() * 120), rad = 4 + r2() * 9 * (len < 0.5 ? 0.5 : 1);
        const y = a.species === "carp" ? 0.6 + r2() * 1.8 : 0;
        q.setFromEuler(new THREE.Euler(0, a.species === "carp" ? ang + Math.PI / 2 : r2() * 6.3, 0));
        m4.compose(new THREE.Vector3(Math.cos(ang) * rad, y, -Math.abs(Math.sin(ang) * rad) - 2), q, sc);
        im.setMatrixAt(k, m4);
        const coats = COATS[a.species] ?? [TINT[a.species]];
        im.setColorAt(k, new THREE.Color(coats[Math.floor(r2() * coats.length)]));
      }
      im.castShadow = true;
      im.visible = false;
      apps.add(im);
      crowds[i] = im;
    }
  });

  /* ----- poses ----- */
  const POSES: [number, Pose, Pose][] = [
    [T.hero, P(0.1, 0.62, -0.35, 9.4, 16, 6.5), P(0.2, 0.75, -0.3, 13.5, 14, 8, 32)],
    [T.observe, P(COW.x + 0.1, 0.78, COW.z, 4.9, 34, 9), P(COW.x, 0.72, COW.z, 6.6, 30, 9, 32)],
    [T.structure, P(COW.x - 0.2, 0.74, COW.z, 5.6, 58, 7), P(COW.x, 0.8, COW.z, 13, 50, 12, 32)],
    [T.connect, P(0.0, 0.0, -1.2 * K, 21 * K, 22, 27), P(0.0, 0.0, -1.4 * K, 30 * K, 18, 34, 32)],
    [T.analyse, P(0.2 * K, 0.0, -1.4 * K, 23 * K, 6, 56), P(0.2 * K, 0.0, -1.6 * K, 32 * K, 4, 60, 32)],
    [T.act, P(0.4 * K, 0.0, -0.4 * K, 22 * K, -8, 50), P(0.4 * K, 0.0, -0.6 * K, 31 * K, -8, 56, 32)],
  ];
  const appPose = (i: number, narrowP: boolean): Pose => {
    const sp = APPS[i].species;
    const len = sp === "cow" ? 2.4 : sp === "deer" ? 1.7 : sp === "goat" ? 1.2 : sp === "dog" ? 1.0 : sp === "hen" ? 0.45 : 0.35;
    const top = plinthH(i);
    const d = (narrowP ? 3.9 : 3.1) * len + 1.5;
    return P(APX, top + (sp === "carp" ? 0.02 : len * 0.3), 0, d, 28 + i * 7, 9 + (len < 0.5 ? 5 : 0), narrowP ? 30 : 26);
  };
  const BASE = 0.05;
  /** Height the specimen stands at: the base, and for the fish a rod. */
  function plinthH(i: number) { return BASE + (APPS[i].species === "carp" ? 0.3 : 0); }
  function plinthW(i: number) { const sp = APPS[i].species; return sp === "cow" ? 1.45 : sp === "deer" ? 1.05 : sp === "goat" ? 0.8 : sp === "dog" ? 0.68 : sp === "hen" ? 0.3 : 0.22; }

  const poseAt = (u: number): Pose => {
    const k = narrow ? 2 : 1;
    if (u >= T.apps - 0.6) {
      const f = u - T.apps;
      const i = clamp(Math.round(f), 0, APPS.length - 1);
      const lastAct = POSES[POSES.length - 1][k];
      if (u < T.apps) return mixPose(lastAct, appPose(0, narrow), ease(ramp(u, T.apps - 0.6, T.apps)));
      const j = clamp(Math.floor(f), 0, APPS.length - 1), t = ease(ramp(f - j, 0.35, 0.65));
      return j + 1 < APPS.length ? mixPose(appPose(j, narrow), appPose(j + 1, narrow), t) : appPose(i, narrow);
    }
    let a = POSES[0], b = POSES[0];
    for (let i = 0; i < POSES.length; i++) { if (POSES[i][0] <= u) { a = POSES[i]; b = POSES[Math.min(i + 1, POSES.length - 1)]; } }
    const t = a === b ? 0 : ease(ramp(u, a[0] + (b[0] - a[0]) * 0.2, b[0] - (b[0] - a[0]) * 0.1));
    return mixPose(a[k], b[k], t);
  };

  /* ----- DOM anchors ----- */
  const cowLocal: Record<string, [number, number, number]> = {
    id: [1.08, 1.12, 0.05], vax: [0.62, 1.02, 0.2], bcs: [-0.15, 1.33, 0], milk: [-0.48, 0.42, 0.18], lab: [-0.95, 0.95, 0.22], loc: [0, 0.02, 0.55],
  };
  const anchors: Anchors = {};
  const cowM = new THREE.Matrix4().compose(COW, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, deg(COW_YAW), 0)), new THREE.Vector3(1, 1, 1));
  for (const [k, v] of Object.entries(cowLocal)) anchors["obs-" + k] = new THREE.Vector3(...v).applyMatrix4(cowM);
  anchors["n-cow"] = cowTop.clone().setY(1.6);
  anchors["n-clinic"] = SITES.clinic.clone().setY(3.4);
  anchors["n-lab"] = SITES.lab.clone().setY(3.4);
  anchors["n-centre"] = SITES.centre.clone().setY(3.4);
  FARMS.forEach((f) => { anchors["n-farm" + f.name] = new THREE.Vector3(f.c[0] - f.h[0], 0, f.c[1] + f.h[1]); });
  anchors["n-risk"] = new THREE.Vector3(farmC.x + 3.9 * K * 0.7, 0, farmC.z + 3.9 * K * 0.7);
  const els = Array.from(layer.querySelectorAll<HTMLElement>("[data-a]"));

  /* ----- state ----- */
  let u = 0, app = -1, clock = 0, first = true;
  const v3 = new THREE.Vector3();
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s3 = new THREE.Vector3();

  const apply = (dt: number) => {
    clock += dt;
    // Opening sweep runs on a clock; from the observe step it follows the scroll.
    const heroSweep = opts.reduce ? -99 : -6 + ((clock * 1.25) % 15);
    const obsSweep = -3.2 + 6.4 * ramp(u, T.observe - 0.55, T.observe + 0.1);
    shared.uSweep.value = u < 0.75 ? heroSweep : obsSweep + COW.x;
    shared.uTrail.value = u < 0.75 ? 1.8 : 30;
    shared.uLines.value = u < 0.75 ? 1 : 1 - ramp(u, T.structure + 0.2, T.connect - 0.2) * 0.85;

    // Collection: all but the cow step back into the dark.
    const dimOthers = ramp(u, 0.25, 0.85);
    heroMeshes.forEach((m, sp) => {
      const d = sp === "cow" ? 0 : dimOthers;
      m.material.own.uDim.value = d;
      m.visible = d < 0.999 && u < T.apps;
      if (m.userData.mount) (m.userData.mount as ReturnType<typeof bone>).own.uDim.value = d;
    });
    mount.visible = dimOthers < 0.999;
    const cow = heroMeshes.get("cow");
    if (cow) { cow.visible = u < T.apps - 0.3; cow.material.own.uDim.value = ramp(u, T.apps - 0.9, T.apps - 0.4); }

    // Herd grows in for the connect step and stays to the act step.
    const grow = ramp(u, T.connect - 0.75, T.connect - 0.05);
    const herdOut = ramp(u, T.apps - 0.9, T.apps - 0.45);
    herdGroup.visible = grow > 0 && herdOut < 1;
    if (herd) {
      herdPos.forEach((h, i) => {
        const g = ease(clamp(grow * 1.6 - h.delay * 0.6));
        q4.setFromEuler(new THREE.Euler(0, deg(h.yaw), 0));
        s3.setScalar(Math.max(0.0001, g));
        m4.compose(v3.set(h.x, 0, h.z), q4, s3);
        herd!.setMatrixAt(i, m4);
      });
      herd.instanceMatrix.needsUpdate = true;
    }
    herdMat.own.uDim.value = herdOut;
    siteMat.opacity = 0.85 * Math.min(grow, 1 - herdOut);
    sites.visible = grow > 0.02;
    const linkT = ramp(u, T.connect - 0.45, T.connect + 0.15);
    links.forEach((l, i) => { const n = l.geometry.index!.count; l.geometry.setDrawRange(0, Math.floor(n * ease(clamp(linkT * 1.5 - i * 0.12)))); });
    linkMat.opacity = 0.85 * band(u, T.connect - 0.5, T.connect - 0.2, T.analyse - 0.3, T.analyse + 0.2);
    floor.u.uPlotAmt.value = band(u, T.connect - 0.6, T.connect - 0.1, T.apps - 0.9, T.apps - 0.5);
    floor.u.uDensAmt.value = band(u, T.analyse - 0.55, T.analyse - 0.05, T.apps - 0.9, T.apps - 0.5);
    floor.u.uRingAmt.value = band(u, T.act - 0.55, T.act - 0.1, T.apps - 0.9, T.apps - 0.5);
    const routeT = ramp(u, T.act - 0.4, T.act + 0.1);
    route.forEach((l, i) => { const n = l.geometry.index!.count; l.geometry.setDrawRange(0, Math.floor(n * ease(clamp(routeT * 2 - i)))); });
    routeMat.opacity = 0.9 * band(u, T.act - 0.45, T.act - 0.2, T.apps - 0.9, T.apps - 0.5);
    floor.u.uGrid.value = band(u, T.connect - 0.6, T.connect, T.apps - 0.9, T.apps - 0.5);
    floor.u.uTime.value = clock;

    // Applications: section-cut between specimens.
    const inApps = u > T.apps - 0.6;
    apps.visible = inApps;
    if (inApps) {
      const f = Math.max(0, u - T.apps);
      const j = clamp(Math.floor(f), 0, APPS.length - 1);
      const t = f - j;
      const cur = app >= 0 ? app : clamp(Math.round(f - 0.0001), 0, APPS.length - 1);
      // Scroll drives the specimen unless a button chose one.
      const show = app >= 0 ? cur : t < 0.5 || j === APPS.length - 1 ? j : j + 1;
      const swap = app >= 0 ? 1 : j === APPS.length - 1 ? 1 : 1 - band(t, 0.3, 0.5, 0.5, 0.7) ;
      const h = plinthH(show), w = plinthW(show);
      plinth.scale.set(w, BASE, w);
      plinth.position.y = BASE / 2;
      rod.visible = h > BASE;
      rod.scale.set(1, h - BASE, 1);
      rod.position.y = BASE + (h - BASE) / 2;
      ring.scale.setScalar(w * 1.25);
      ringMat.opacity = 0.5 * ramp(u, T.apps - 0.3, T.apps);
      appMeshes.forEach((m, i) => {
        if (!m) return;
        m.visible = i === show;
        m.position.set(0, h, 0);
        m.rotation.y = deg(-18 - 14 * Math.sin(clock * 0.15));
        const top = (APPS[i].species === "carp" ? 0.5 : APPS[i].species === "cow" ? 1.5 : APPS[i].species === "deer" ? 1.8 : 1.1) + h;
        m.material.own.uCutOn.value = swap < 0.999 ? 1 : 0;
        m.material.own.uCut.value = h - 0.02 + (top - h + 0.1) * swap;
        m.material.own.uDim.value = 1 - ramp(u, T.apps - 0.5, T.apps - 0.1);
      });
      crowds.forEach((c, i) => { if (c) c.visible = i === show; });
      crowdMat.own.uDim.value = 0.55 + 0.45 * (1 - swap);
      plinthMat.own.uDim.value = 1 - 0.7 * ramp(u, T.apps - 0.5, T.apps - 0.1);
    }

    // Light pool follows the camera target.
    const pose = poseAt(u);
    floor.u.uCenter.value.set(pose.target[0], pose.target[2]);
    const wide = u > T.connect - 0.8 && u < T.apps - 0.5;
    floor.u.uFade.value.set(wide ? 13 * K : 6.5, wide ? 30 * K : 17);
    key.target.position.set(pose.target[0], 0, pose.target[2]);
    rim.position.set(pose.target[0] + 5, 3.5, pose.target[2] - 7);
    const sh = key.shadow.camera, ext = Math.max(8, pose.dist * 0.75);
    if (Math.abs(sh.right - ext) > 0.5) { sh.left = -ext; sh.right = ext; sh.top = ext; sh.bottom = -ext; sh.far = 30 + ext * 2; sh.updateProjectionMatrix(); }
    key.position.set(pose.target[0] - 5 * (ext / 8), 8 * (ext / 8), pose.target[2] + 6 * (ext / 8));
    const inApp = ramp(u, T.apps - 0.6, T.apps);
    stage.shiftX = narrow ? 0 : (0.1 + 0.05 * ramp(u, 0.3, 0.9) + 0.05 * band(u, T.connect - 0.8, T.connect - 0.2, T.apps - 0.9, T.apps - 0.5)) * (1 - inApp) + 0.03 * inApp;
    // The landscape follows the chapter, and each application has its own.
    if (u < T.apps - 0.6) setEnv(FIELD, MAP, ease(ramp(u, T.connect - 0.9, T.connect - 0.2)));
    else if (u < T.apps) setEnv(MAP, APP_ENV[APPS[app >= 0 ? app : 0].species], ease(ramp(u, T.apps - 0.6, T.apps)));
    else {
      const f = u - T.apps, j = clamp(Math.floor(f), 0, APPS.length - 1);
      if (app >= 0) setEnv(APP_ENV[APPS[app].species], APP_ENV[APPS[app].species], 0);
      else setEnv(APP_ENV[APPS[j].species], APP_ENV[APPS[Math.min(j + 1, APPS.length - 1)].species], ease(ramp(f - j, 0.3, 0.7)));
    }
    shared.uBgS.value.set(env.hor.r, env.hor.g, env.hor.b);
    skyU.uTop.value.set(env.sky.r, env.sky.g, env.sky.b);
    skyU.uHor.value.set(env.hor.r, env.hor.g, env.hor.b);
    floor.m.color.setRGB(env.floor.r, env.floor.g, env.floor.b, THREE.SRGBColorSpace);
    const ek = css(env.sky) + "|" + css(env.hor);
    if (host && ek !== envKey) { envKey = ek; host.style.setProperty("--env", css(env.sky)); host.style.setProperty("--env-h", css(env.hor)); }
    const fog = S.fog as THREE.Fog;
    fog.color.setRGB(env.hor.r, env.hor.g, env.hor.b, THREE.LinearSRGBColorSpace);
    fog.near = pose.dist * 0.95; fog.far = pose.dist * 3.4;
    // Phones keep the subject in the upper half, above the words.
    stage.shiftY = narrow ? 0.04 - 0.26 * ramp(u, 0.3, 0.9) - 0.17 * band(u, T.observe + 0.3, T.structure - 0.2, T.structure + 0.3, T.connect - 0.3) + 0.06 * inApp : -0.1 * (1 - ramp(u, 0.2, 0.8));
    stage.setPose(pose);
    sky.position.copy(stage.camera.position);

    // DOM anchors.
    const w = canvas.clientWidth, hgt = canvas.clientHeight;
    for (const el of els) {
      const a = anchors[el.dataset.a!];
      if (!a) continue;
      const p = stage.project(a);
      el.style.setProperty("--x", `${p.x.toFixed(1)}px`);
      el.style.setProperty("--y", `${p.y.toFixed(1)}px`);
      // Names on the map give way to the words in the left column.
      const node = el.classList.contains("sx-node");
      const guard = !narrow && node ? Math.min(w * 0.34, 500) : -40;
      const floorY = narrow && node ? hgt * (u > T.analyse - 0.5 ? 0.28 : 0.5) : hgt + 40;
      el.dataset.off = String(!p.front || p.x < guard || p.y < -40 || p.x > w + 40 || p.y > floorY);
    }
  };

  const frame = (_t: number, dt: number) => {
    apply(opts.reduce ? 0 : dt);
    if (first) { first = false; requestAnimationFrame(() => opts.onFirstFrame()); }
  };

  const ready = (async () => {
    await Promise.all(load);
    geometry(MODELS.cow.lo!).then((g) => {
      herd = new THREE.InstancedMesh(g, herdMat, herdPos.length);
      const rc = rng(23), coats = COATS.cow!;
      herdPos.forEach((_, i) => herd!.setColorAt(i, new THREE.Color(coats[Math.floor(rc() * coats.length)])));
      herd.castShadow = true;
      herd.frustumCulled = false;
      herdGroup.add(herd);
    });
    void Promise.all(appLoad);
    stage.start(frame);
  })();

  const io = new IntersectionObserver(([e]) => stage.setVisible(e.isIntersecting), { rootMargin: "100px" });
  io.observe(canvas);

  return {
    ready,
    setU: (x) => { u = x; },
    setApp: (i) => { app = i; },
    resize: () => { narrow = window.matchMedia("(max-width: 759px), (orientation: portrait) and (max-width: 1099px)").matches; stage.resize(); },
    dispose: () => { io.disconnect(); stage.dispose(); },
  };
}

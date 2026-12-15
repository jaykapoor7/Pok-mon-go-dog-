/* The terrain specimen: a block of real landscape cut from the world, with
   its elevation, imagery and map features, set on the page like a sample on
   a bench. One surface shader carries every reading of the same ground, so a
   chapter changes what the surface shows by moving uniforms, never by
   swapping the landscape:

     uPhysical   the satellite image, lit by the sun
     uContour    elevation contours, every 100 m, a heavier line every 500 m
     uNdvi       vegetation (NDVI), from Sentinel-2 red and near-infrared
     uTemp       modelled air temperature from elevation (lapse rate)
     uWater      rivers, reservoirs and lakes
     uRoads      the trunk and primary roads
     uParks      protected areas
     uRisk       a risk surface supplied as a texture (see setRisk)
     uDim        how far the ground recedes so data can be read over it
     uFront      the sweep from the physical image to the computed reading

   Vertical exaggeration is stated with the specimen (EXAGGERATION). */

import * as THREE from "three";
import type { Region, UV } from "./region";

export const EXAGGERATION = 2.2;
const KM = 1 / 1000;

export type Specimen = {
  group: THREE.Group;
  surface: THREE.ShaderMaterial;
  walls: THREE.ShaderMaterial;
  width: number; depth: number; base: number;
  /** World position of a point on the ground, lifted by `lift` km. */
  at(p: UV, lift?: number): THREE.Vector3;
  /** Height in world units at [u, v]. */
  yAt(p: UV): number;
  setRisk(canvas: HTMLCanvasElement | null): void;
  /** Re-upload the risk canvas after drawing into it. */
  touchRisk(): void;
  dispose(): void;
};

const SURFACE_VS = /* glsl */ `
  attribute float elev;
  varying vec2 vUv;
  varying float vElev;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vElev = elev;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const SURFACE_FS = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap, uData, uOver, uRiskTex;
  uniform vec3 uSun, uFogColor, uGround, uLine, uWaterCol, uParkCol, uRoadCol;
  uniform float uFogNear, uFogFar;
  uniform float uPhysical, uContour, uNdvi, uTemp, uWater, uRoads, uParks, uRisk, uDim, uFront, uTime, uHasRisk;
  uniform vec2 uElev;      // min, max metres
  varying vec2 vUv;
  varying float vElev;
  varying vec3 vNormalW;
  varying vec3 vWorld;

  float line(float v, float w) {
    float d = abs(fract(v - 0.5) - 0.5) / max(fwidth(v), 1e-5);
    return 1.0 - clamp(d - w, 0.0, 1.0);
  }
  vec3 ramp3(vec3 a, vec3 b, vec3 c, float t) {
    return t < 0.5 ? mix(a, b, t * 2.0) : mix(b, c, t * 2.0 - 1.0);
  }

  void main() {
    vec3 n = normalize(vNormalW);
    float lambert = max(dot(n, normalize(uSun)), 0.0);
    float sky = 0.5 + 0.5 * n.y;
    vec3 img = texture2D(uMap, vUv).rgb;
    vec3 physical = img * (0.42 + 0.78 * lambert) + img * 0.12 * sky;

    // The computed reading: the ground as a quiet relief, carrying data.
    float relief = 0.62 + 0.38 * lambert;
    vec3 computed = uGround * relief;
    vec4 d = texture2D(uData, vUv);
    float ndvi = d.r * 1.2 - 0.2;
    vec3 veg = ramp3(vec3(0.42, 0.37, 0.29), vec3(0.47, 0.55, 0.38), vec3(0.2, 0.42, 0.28), clamp((ndvi - 0.05) / 0.8, 0.0, 1.0));
    computed = mix(computed, veg * relief * 1.05, uNdvi);
    // Air temperature from elevation: 6.5 degrees C per km, anchored at 27 C at 300 m.
    float tC = 27.0 - 6.5 * (vElev - 300.0) / 1000.0;
    float tt = clamp((tC - 10.0) / 18.0, 0.0, 1.0);
    vec3 temp = ramp3(vec3(0.29, 0.42, 0.55), vec3(0.83, 0.81, 0.66), vec3(0.78, 0.36, 0.2), tt);
    computed = mix(computed, temp * relief, uTemp);

    float mixPhys = uPhysical * (1.0 - smoothstep(uFront - 0.06, uFront + 0.06, vUv.x * 0.8 + (1.0 - vUv.y) * 0.2));
    vec3 col = mix(computed, physical, mixPhys);
    col = mix(col, col * 0.42 + uGround * 0.18, uDim);

    vec4 o = texture2D(uOver, vUv);
    col = mix(col, uParkCol, o.b * 0.22 * uParks);
    col = mix(col, uParkCol * 1.25, step(0.7, o.b) * 0.8 * uParks);
    col = mix(col, uRoadCol, o.g * 0.75 * uRoads);
    float shimmer = 0.92 + 0.08 * sin(uTime * 0.9 + vWorld.x * 3.1 + vWorld.z * 2.3);
    col = mix(col, uWaterCol * shimmer, o.r * uWater);

    if (uHasRisk > 0.5) {
      vec4 r = texture2D(uRiskTex, vUv);
      col = mix(col, r.rgb, r.a * uRisk);
    }

    float c100 = line(vElev / 100.0, 0.25);
    float c500 = line(vElev / 500.0, 0.6);
    col = mix(col, uLine, (c100 * 0.28 + c500 * 0.5) * uContour);

    float fogF = 0.55 * smoothstep(uFogNear, uFogFar, distance(cameraPosition, vWorld));
    col = mix(col, uFogColor, fogF);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

const WALL_VS = /* glsl */ `
  attribute float elev;
  varying float vElev;
  varying float vTop;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  void main() {
    vElev = elev;
    vTop = uv.y;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const WALL_FS = /* glsl */ `
  precision highp float;
  uniform vec3 uSun, uWall, uLine, uFogColor;
  uniform float uFogNear, uFogFar, uLines;
  varying float vElev;
  varying float vTop;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  float line(float v, float w) {
    float d = abs(fract(v - 0.5) - 0.5) / max(fwidth(v), 1e-5);
    return 1.0 - clamp(d - w, 0.0, 1.0);
  }
  void main() {
    vec3 n = normalize(vNormalW);
    float l = 0.62 + 0.38 * max(dot(n, normalize(uSun)), 0.0);
    vec3 col = uWall * l * mix(0.7, 1.0, pow(vTop, 0.6));
    col = mix(col, uLine, line(vElev / 500.0, 0.15) * 0.12 * uLines);
    float fogF = 0.55 * smoothstep(uFogNear, uFogFar, distance(cameraPosition, vWorld));
    gl_FragColor = vec4(mix(col, uFogColor, fogF), 1.0);
    #include <colorspace_fragment>
  }
`;

function overlayCanvas(r: Region, w: number): HTMLCanvasElement {
  const h = Math.round((w * r.depthKm) / r.widthKm);
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = "lighter";
  const path = (pts: UV[], close = false) => { g.beginPath(); pts.forEach(([u, v], i) => (i ? g.lineTo(u * w, v * h) : g.moveTo(u * w, v * h))); if (close) g.closePath(); };
  const s = w / 2048;
  // Blue: protected areas, filled faintly, outlined.
  for (const p of r.vectors.parks) { path(p.ring, true); g.fillStyle = "rgb(0,0,110)"; g.fill(); }
  g.globalCompositeOperation = "source-over";
  for (const p of r.vectors.parks) { path(p.ring, true); g.strokeStyle = "rgb(0,0,255)"; g.lineWidth = 2.2 * s; g.stroke(); }
  g.globalCompositeOperation = "lighter";
  // Green: roads.
  g.lineCap = "round"; g.lineJoin = "round";
  for (const l of r.vectors.roads) { path(l); g.strokeStyle = "rgb(0,255,0)"; g.lineWidth = 1.6 * s; g.stroke(); }
  // Red: water.
  for (const p of r.vectors.water) { path(p, true); g.fillStyle = "rgb(255,0,0)"; g.fill(); }
  for (const l of r.vectors.rivers) { path(l); g.strokeStyle = "rgb(255,0,0)"; g.lineWidth = 2.6 * s; g.stroke(); }
  return c;
}

export function buildSpecimen(r: Region, opts: { seg: number; overlay: number; ex?: number }): Specimen {
  const W = r.widthKm, D = r.depthKm;
  const nx = opts.seg, nz = Math.round((opts.seg * D) / W);
  const ex = (opts.ex ?? EXAGGERATION) * KM;
  const y0 = r.height.min;
  // Flat ground keeps a slab in proportion to its width, so it still reads as a cut block.
  const base = opts.ex ? -Math.max(W * 0.035, (r.height.max - r.height.min) * ex * 0.3) : -((r.height.max - r.height.min) * 0.12 + 260) * ex;
  const hw = r.height.w, hh = r.height.h;
  const hAt = (u: number, v: number) => {
    const x = Math.min(Math.max(u * (hw - 1), 0), hw - 1), y = Math.min(Math.max(v * (hh - 1), 0), hh - 1);
    const x0 = Math.floor(x), z0 = Math.floor(y), x1 = Math.min(x0 + 1, hw - 1), z1 = Math.min(z0 + 1, hh - 1);
    const fx = x - x0, fz = y - z0, H = r.heights;
    return H[z0 * hw + x0] * (1 - fx) * (1 - fz) + H[z0 * hw + x1] * fx * (1 - fz) + H[z1 * hw + x0] * (1 - fx) * fz + H[z1 * hw + x1] * fx * fz;
  };

  // Surface.
  const pos = new Float32Array((nx + 1) * (nz + 1) * 3);
  const uvs = new Float32Array((nx + 1) * (nz + 1) * 2);
  const el = new Float32Array((nx + 1) * (nz + 1));
  for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) {
    const u = i / nx, v = j / nz, h = hAt(u, v);
    pos[k * 3] = (u - 0.5) * W; pos[k * 3 + 1] = (h - y0) * ex; pos[k * 3 + 2] = (v - 0.5) * D;
    uvs[k * 2] = u; uvs[k * 2 + 1] = 1 - v; el[k] = h;
  }
  const idx: number[] = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute("elev", new THREE.BufferAttribute(el, 1));
  geo.setIndex(idx);
  geo.computeVertexNormals();

  const map = new THREE.Texture(r.imagery as ImageBitmap);
  map.colorSpace = THREE.SRGBColorSpace; map.flipY = false; map.anisotropy = 8; map.needsUpdate = true;
  map.generateMipmaps = true; map.minFilter = THREE.LinearMipmapLinearFilter;
  const dc = document.createElement("canvas"); dc.width = r.data.w; dc.height = r.data.h;
  dc.getContext("2d")!.drawImage(r.dataImage, 0, 0);
  const data = new THREE.CanvasTexture(dc); data.colorSpace = THREE.NoColorSpace;
  const over = new THREE.CanvasTexture(overlayCanvas(r, opts.overlay)); over.colorSpace = THREE.NoColorSpace; over.anisotropy = 8;
  const empty = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); empty.needsUpdate = true;

  const c = (hex: string) => new THREE.Color(hex);
  const sun = new THREE.Vector3(-0.55, 0.62, -0.35).normalize();
  const fog = { uFogColor: { value: c("#e3e5df") }, uFogNear: { value: 150 }, uFogFar: { value: 520 } };
  const surface = new THREE.ShaderMaterial({
    vertexShader: SURFACE_VS, fragmentShader: SURFACE_FS,
    uniforms: {
      uMap: { value: map }, uData: { value: data }, uOver: { value: over }, uRiskTex: { value: empty }, uHasRisk: { value: 0 },
      uSun: { value: sun }, ...fog,
      uGround: { value: c("#c9ccc3") }, uLine: { value: c("#2b3632") }, uWaterCol: { value: c("#4f8fa3") }, uParkCol: { value: c("#5c7d55") }, uRoadCol: { value: c("#f2efe6") },
      uPhysical: { value: 1 }, uContour: { value: 0 }, uNdvi: { value: 0 }, uTemp: { value: 0 }, uWater: { value: 0 }, uRoads: { value: 0 }, uParks: { value: 0 }, uRisk: { value: 0 }, uDim: { value: 0 }, uFront: { value: 1.3 }, uTime: { value: 0 },
      uElev: { value: new THREE.Vector2(r.height.min, r.height.max) },
    },
    extensions: { derivatives: true } as never,
  });
  const ground = new THREE.Mesh(geo, surface);

  // Walls: four cut faces from the surface edge down to the base.
  const wp: number[] = [], wu: number[] = [], we: number[] = [], wi: number[] = [];
  const edge = (pts: [number, number][]) => {
    const start = wp.length / 3;
    for (const [u, v] of pts) {
      const h = hAt(u, v), x = (u - 0.5) * W, z = (v - 0.5) * D;
      wp.push(x, (h - y0) * ex, z, x, base, z); wu.push(0, 1, 0, 0); we.push(h, y0 + base / ex);
    }
    for (let i = 0; i < pts.length - 1; i++) { const a = start + i * 2; wi.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  };
  const S = 220;
  edge(Array.from({ length: S + 1 }, (_, i) => [i / S, 1] as [number, number]));
  edge(Array.from({ length: S + 1 }, (_, i) => [1, 1 - i / S] as [number, number]));
  edge(Array.from({ length: S + 1 }, (_, i) => [1 - i / S, 0] as [number, number]));
  edge(Array.from({ length: S + 1 }, (_, i) => [0, i / S] as [number, number]));
  const wg = new THREE.BufferGeometry();
  wg.setAttribute("position", new THREE.Float32BufferAttribute(wp, 3));
  wg.setAttribute("uv", new THREE.Float32BufferAttribute(wu, 2));
  wg.setAttribute("elev", new THREE.Float32BufferAttribute(we, 1));
  wg.setIndex(wi);
  wg.computeVertexNormals();
  const walls = new THREE.ShaderMaterial({
    vertexShader: WALL_VS, fragmentShader: WALL_FS, side: THREE.DoubleSide,
    uniforms: { uSun: { value: sun }, uWall: { value: c("#6f6b62") }, uLine: { value: c("#3a403c") }, uLines: { value: 1 }, ...fog },
    extensions: { derivatives: true } as never,
  });
  const wallMesh = new THREE.Mesh(wg, walls);
  const bottom = new THREE.Mesh(new THREE.PlaneGeometry(W, D).rotateX(Math.PI / 2).translate(0, base, 0), new THREE.MeshBasicMaterial({ color: c("#5f5c55") }));

  // A soft contact shadow under the block.
  const sc = document.createElement("canvas"); sc.width = sc.height = 128;
  const sg = sc.getContext("2d")!;
  const grad = sg.createRadialGradient(64, 64, 10, 64, 64, 64);
  grad.addColorStop(0, "rgba(20,28,26,0.42)"); grad.addColorStop(0.6, "rgba(20,28,26,0.14)"); grad.addColorStop(1, "rgba(20,28,26,0)");
  sg.fillStyle = grad; sg.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.7, D * 1.7).rotateX(-Math.PI / 2).translate(W * 0.06, base - 0.02, D * 0.08), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));

  const group = new THREE.Group();
  group.add(shadow, bottom, wallMesh, ground);

  const yAt = ([u, v]: UV) => (hAt(u, v) - y0) * ex;
  return {
    group, surface, walls, width: W, depth: D, base,
    yAt,
    at: (p, lift = 0) => new THREE.Vector3((p[0] - 0.5) * W, yAt(p) + lift, (p[1] - 0.5) * D),
    setRisk(canvas) {
      const old = surface.uniforms.uRiskTex.value as THREE.Texture;
      if (old !== empty) old.dispose();
      if (!canvas) { surface.uniforms.uRiskTex.value = empty; surface.uniforms.uHasRisk.value = 0; return; }
      const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace;
      surface.uniforms.uRiskTex.value = t; surface.uniforms.uHasRisk.value = 1;
    },
    touchRisk() { const t = surface.uniforms.uRiskTex.value as THREE.Texture; if (t !== empty) t.needsUpdate = true; },
    dispose() {
      // The region's bitmaps belong to whoever loaded the region: a cached
      // region can be built into a specimen again.
      geo.dispose(); wg.dispose(); map.dispose(); data.dispose(); over.dispose(); surface.dispose(); walls.dispose();
    },
  };
}

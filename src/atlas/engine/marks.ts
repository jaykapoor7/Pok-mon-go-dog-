/* Marks drawn on and above the specimen: points (herds, villages, reports),
   lines (movement, links between records) and the label layer. Each mark set
   has a reveal value 0..1 that a chapter animates, so nothing pops in. */

import * as THREE from "three";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";

const POINT_VS = /* glsl */ `
  attribute float size;
  attribute float key;
  attribute vec3 tint;
  uniform float uReveal, uScale, uTime, uPulse;
  varying vec3 vTint;
  varying float vAlpha;
  varying float vPulse;
  void main() {
    vTint = tint;
    float on = smoothstep(key - 0.08, key, uReveal);
    vAlpha = on;
    vPulse = uPulse * (0.5 + 0.5 * sin(uTime * 2.4 + key * 40.0));
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = size * uScale * on * (1.0 + 0.5 * vPulse) * (120.0 / -mv.z);
  }
`;
const POINT_FS = /* glsl */ `
  precision highp float;
  uniform float uOpacity, uRing;
  varying vec3 vTint;
  varying float vAlpha;
  varying float vPulse;
  void main() {
    vec2 q = gl_PointCoord * 2.0 - 1.0;
    float r = length(q);
    float aa = fwidth(r);
    float disc = 1.0 - smoothstep(0.62 - aa, 0.62 + aa, r);
    float ring = (1.0 - smoothstep(0.92 - aa, 0.92, r)) * smoothstep(0.74 - aa, 0.74, r) * uRing;
    float a = max(disc, ring * (0.6 + 0.4 * vPulse));
    if (a < 0.01) discard;
    gl_FragColor = vec4(vTint, a * vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

export type PointSpec = { pos: THREE.Vector3; size: number; color: THREE.Color; key?: number };

export class Points {
  readonly obj: THREE.Points;
  readonly mat: THREE.ShaderMaterial;
  constructor(pts: PointSpec[], opts: { ring?: boolean; pulse?: boolean; opacity?: number } = {}) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts.flatMap((p) => [p.pos.x, p.pos.y, p.pos.z]), 3));
    g.setAttribute("size", new THREE.Float32BufferAttribute(pts.map((p) => p.size), 1));
    g.setAttribute("key", new THREE.Float32BufferAttribute(pts.map((p, i) => p.key ?? (i + 1) / pts.length), 1));
    g.setAttribute("tint", new THREE.Float32BufferAttribute(pts.flatMap((p) => [p.color.r, p.color.g, p.color.b]), 3));
    this.mat = new THREE.ShaderMaterial({
      vertexShader: POINT_VS, fragmentShader: POINT_FS, transparent: true, depthWrite: false,
      uniforms: { uReveal: { value: 0 }, uScale: { value: 1 }, uTime: { value: 0 }, uPulse: { value: opts.pulse ? 1 : 0 }, uOpacity: { value: opts.opacity ?? 1 }, uRing: { value: opts.ring ? 1 : 0 } },
    });
    this.obj = new THREE.Points(g, this.mat);
    this.obj.renderOrder = 3;
  }
  set reveal(v: number) { this.mat.uniforms.uReveal.value = v; this.obj.visible = v > 0.001; }
  set time(t: number) { this.mat.uniforms.uTime.value = t; }
  set scale(s: number) { this.mat.uniforms.uScale.value = s; }
  dispose() { this.obj.geometry.dispose(); this.mat.dispose(); }
}

/** Arcs between pairs of points, drawn as fat lines that grow along their length as `reveal` rises. */
export class Arcs {
  readonly obj: LineSegments2;
  readonly mat: LineMaterial;
  private total: number;
  private per: number;
  constructor(pairs: { a: THREE.Vector3; b: THREE.Vector3; lift?: number }[], opts: { color: THREE.Color; width: number; opacity?: number; dashed?: boolean; segments?: number }) {
    const S = opts.segments ?? 24;
    const pos: number[] = [];
    for (const { a, b, lift } of pairs) {
      const mid = a.clone().add(b).multiplyScalar(0.5);
      mid.y += lift ?? a.distanceTo(b) * 0.28;
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const p = curve.getPoints(S);
      for (let i = 0; i < S; i++) pos.push(p[i].x, p[i].y, p[i].z, p[i + 1].x, p[i + 1].y, p[i + 1].z);
    }
    const g = new LineSegmentsGeometry();
    g.setPositions(pos);
    this.mat = new LineMaterial({ color: opts.color, linewidth: opts.width, transparent: true, opacity: opts.opacity ?? 1, dashed: !!opts.dashed, dashSize: 0.5, gapSize: 0.35, depthWrite: false });
    this.obj = new LineSegments2(g, this.mat);
    if (opts.dashed) this.obj.computeLineDistances();
    this.obj.renderOrder = 4;
    this.total = pairs.length; this.per = S;
    this.reveal = 0;
  }
  /** Every arc grows together from its start to its end. */
  set reveal(v: number) {
    const t = Math.max(0, Math.min(1, v));
    this.obj.visible = t > 0.001;
    // Segments are written arc by arc; draw the first k segments of every arc by
    // hiding the rest with an instance count trick: rebuild is costly, so draw whole
    // arcs progressively instead (arc i appears once t passes i / total).
    const g = this.obj.geometry as LineSegmentsGeometry;
    g.instanceCount = Math.round(t * this.total) * this.per;
  }
  set opacity(o: number) { this.mat.opacity = o; }
  set dashOffset(o: number) { this.mat.dashOffset = o; }
  resize(w: number, h: number) { this.mat.resolution.set(w, h); }
  dispose() { this.obj.geometry.dispose(); this.mat.dispose(); }
}

/** HTML labels pinned to world positions. The layer is a positioned div over the canvas. */
export type Label = { el: HTMLElement; pos: THREE.Vector3; show: number; anchor?: "left" | "right" | "center" };

export class Labels {
  readonly items = new Map<string, Label>();
  constructor(readonly layer: HTMLElement) {}
  add(id: string, html: string, pos: THREE.Vector3, cls: string, anchor: Label["anchor"] = "left") {
    const el = document.createElement("div");
    el.className = `at-label ${cls}`;
    el.innerHTML = html;
    el.style.opacity = "0";
    this.layer.appendChild(el);
    this.items.set(id, { el, pos, show: 0, anchor });
    return el;
  }
  set(id: string, show: number) { const l = this.items.get(id); if (l) l.show = show; }
  update(project: (v: THREE.Vector3) => { x: number; y: number; front: boolean }) {
    for (const l of this.items.values()) {
      if (l.show < 0.01) { if (l.el.style.opacity !== "0") { l.el.style.opacity = "0"; l.el.style.visibility = "hidden"; } continue; }
      const p = project(l.pos);
      l.el.style.visibility = p.front ? "visible" : "hidden";
      l.el.style.opacity = String(Math.min(1, l.show));
      const dx = l.anchor === "right" ? "-100%" : l.anchor === "center" ? "-50%" : "0";
      l.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(${dx}, -50%)`;
    }
  }
  clear() { for (const l of this.items.values()) l.el.remove(); this.items.clear(); }
}

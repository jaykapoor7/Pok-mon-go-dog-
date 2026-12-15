/* One persistent WebGL stage: renderer, camera and frame loop. The camera is
   described as a pose (what it looks at, how far, from which bearing and
   height), so chapters can be written as poses and blended. The loop runs
   only while the stage is on screen and the tab is visible, and the pixel
   ratio drops when frames run slow. */

import * as THREE from "three";

export type Pose = { target: [number, number, number]; dist: number; az: number; el: number; fov: number };

export const mixPose = (a: Pose, b: Pose, t: number): Pose => ({
  target: [0, 1, 2].map((i) => a.target[i] + (b.target[i] - a.target[i]) * t) as Pose["target"],
  dist: a.dist * Math.pow(b.dist / a.dist, t),
  az: a.az + (b.az - a.az) * t,
  el: a.el + (b.el - a.el) * t,
  fov: a.fov + (b.fov - a.fov) * t,
});

export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(30, 1, 0.5, 2000);
  private raf = 0;
  private visible = true;
  private onFrame: ((t: number, dt: number) => void) | null = null;
  private last = 0;
  private slow = 0;
  private maxDpr: number;
  private dpr: number;
  /** Horizontal shift of the picture, in fractions of the width (to make room for text). */
  shiftX = 0;
  shiftY = 0;

  constructor(readonly canvas: HTMLCanvasElement, opts: { maxDpr?: number } = {}) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.maxDpr = opts.maxDpr ?? 2;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.maxDpr);
    this.renderer.setPixelRatio(this.dpr);
    this.resize();
    document.addEventListener("visibilitychange", this.vis);
  }

  private vis = () => { if (document.hidden) this.stop(); else if (this.visible && this.onFrame) this.start(this.onFrame); };

  resize() {
    const w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.applyShift();
    this.camera.updateProjectionMatrix();
  }

  private applyShift() {
    const w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1;
    if (this.shiftX || this.shiftY) this.camera.setViewOffset(w, h, -this.shiftX * w, -this.shiftY * h, w, h);
    else this.camera.clearViewOffset();
  }

  setPose(p: Pose) {
    const [tx, ty, tz] = p.target;
    const ce = Math.cos(p.el);
    this.camera.position.set(tx + p.dist * ce * Math.sin(p.az), ty + p.dist * Math.sin(p.el), tz + p.dist * ce * Math.cos(p.az));
    this.camera.lookAt(tx, ty, tz);
    if (this.camera.fov !== p.fov) { this.camera.fov = p.fov; }
    this.applyShift();
    this.camera.updateProjectionMatrix();
  }

  /** Screen position of a world point, in CSS pixels, and whether it is in front of the camera. */
  project(v: THREE.Vector3): { x: number; y: number; front: boolean } {
    const p = v.clone().project(this.camera);
    return { x: ((p.x + 1) / 2) * this.canvas.clientWidth, y: ((1 - p.y) / 2) * this.canvas.clientHeight, front: p.z < 1 };
  }

  render() { this.renderer.render(this.scene, this.camera); }

  setVisible(v: boolean) {
    this.visible = v;
    if (!v) this.stop(); else if (this.onFrame && !document.hidden) this.start(this.onFrame);
  }

  start(cb: (t: number, dt: number) => void) {
    this.onFrame = cb;
    if (this.raf || !this.visible) return;
    const tick = (t: number) => {
      const dt = this.last ? Math.min(t - this.last, 100) : 16;
      this.last = t;
      // Adaptive resolution: after a run of slow frames, step the pixel ratio down.
      if (dt > 28) this.slow++; else this.slow = Math.max(0, this.slow - 1);
      if (this.slow > 40 && this.dpr > 1) { this.dpr = Math.max(1, this.dpr - 0.25); this.renderer.setPixelRatio(this.dpr); this.resize(); this.slow = 0; }
      cb(t / 1000, dt / 1000);
      this.render();
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() { cancelAnimationFrame(this.raf); this.raf = 0; this.last = 0; }

  dispose() {
    this.stop();
    document.removeEventListener("visibilitychange", this.vis);
    this.renderer.dispose();
  }
}

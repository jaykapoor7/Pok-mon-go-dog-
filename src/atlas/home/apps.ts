/* The applications explorer's stage: one real landscape at a time, cut as a
   specimen and turning slowly, with its water, protected areas, towns and
   villages. Loaded lazily by Applications.tsx. */

import * as THREE from "three";
import { Stage } from "../engine/stage";
import { buildSpecimen, type Specimen } from "../engine/specimen";
import { loadRegion, type Region } from "../engine/region";
import { Labels, Points } from "../engine/marks";

export type AppSpec = { region: string; ex: number; az: number };

export async function startApps(o: { canvas: HTMLCanvasElement; layer: HTMLDivElement; onReady(meta: { captured: string; ex: number }): void }) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const narrow = () => window.matchMedia("(max-width: 759px)").matches;
  const stage = new Stage(o.canvas, { maxDpr: narrow() ? 2 : 1.75 });
  stage.scene.background = null;
  const L = new Labels(o.layer);
  let cur: { spec: Specimen; pts: Points; region: Region; az: number; t0: number } | null = null;
  let token = 0;
  const cache = new Map<string, Promise<Region>>();
  const get = (id: string) => {
    const hit = cache.get(id);
    if (hit) { cache.delete(id); cache.set(id, hit); return hit; } // most recent last
    const p = loadRegion(id, narrow() ? 1024 : 2048);
    cache.set(id, p);
    // Keep three decoded regions; release the oldest one's image.
    while (cache.size > 3) {
      const [old, op] = cache.entries().next().value as [string, Promise<Region>];
      cache.delete(old);
      void op.then((r) => { if (cur?.region !== r) (r.imagery as ImageBitmap).close?.(); });
    }
    return p;
  };

  const show = async (a: AppSpec) => {
    const my = ++token;
    o.canvas.style.opacity = "0";
    const [r] = await Promise.all([get(a.region), new Promise((res) => setTimeout(res, reduce ? 0 : 260))]);
    if (my !== token) return;
    if (cur) { stage.scene.remove(cur.spec.group, cur.pts.obj); cur.spec.dispose(); cur.pts.dispose(); }
    L.clear();
    const spec = buildSpecimen(r, { seg: narrow() ? 180 : 260, overlay: 1536, ex: a.ex });
    const U = spec.surface.uniforms;
    U.uWater.value = 1; U.uParks.value = 0.8; U.uRoads.value = 0.25; U.uFront.value = 1.3;
    U.uFogNear.value = 400; U.uFogFar.value = 900;
    const pts = new Points(r.vectors.villages.map((p) => ({ pos: spec.at(p, 0.05), size: 2.6, color: new THREE.Color("#f3efe4") })), { opacity: 0.9 });
    pts.reveal = 1;
    for (const t of r.vectors.towns.slice(0, 4)) L.add(`t-${t.name}`, t.name, spec.at(t.p, 0.1), "is-town").style.opacity = "1";
    const park = r.vectors.parks.filter((p) => p.name).sort((x, y) => y.ring.length - x.ring.length)[0];
    if (park) {
      const c = park.ring.reduce((s, q) => [s[0] + q[0], s[1] + q[1]], [0, 0]).map((x) => x / park.ring.length) as [number, number];
      L.add("park", park.name!.replace(/ WLS$/, " Wildlife Sanctuary"), spec.at(c, 0.2), "is-park", "center");
    }
    for (const id of L.items.keys()) L.set(id, 1);
    stage.scene.add(spec.group, pts.obj);
    cur = { spec, pts, region: r, az: a.az, t0: performance.now() / 1000 };
    o.onReady({ captured: r.captured, ex: a.ex });
    requestAnimationFrame(() => { o.canvas.style.opacity = "1"; });
  };

  const frame = (t: number) => {
    if (!cur) return;
    const r = cur.region, size = Math.max(r.widthKm, r.depthKm);
    const ph = narrow();
    const az = cur.az + (reduce ? 0 : (t - cur.t0) * 0.035);
    stage.setPose({ target: [0, 0, size * 0.04], dist: size * (ph ? 2.55 : 1.82), az, el: (ph ? 40 : 34) * (Math.PI / 180), fov: ph ? 34 : 30 });
    cur.spec.surface.uniforms.uTime.value = reduce ? 0 : t;
    L.update((v) => stage.project(v));
  };

  const ro = new ResizeObserver(() => stage.resize()); ro.observe(o.canvas);
  const io = new IntersectionObserver(([e]) => stage.setVisible(e.isIntersecting), { rootMargin: "120px" });
  io.observe(o.canvas);
  stage.start(frame);

  return {
    show,
    prefetch(id: string) { void get(id); },
    dispose() { token++; io.disconnect(); ro.disconnect(); L.clear(); if (cur) { cur.spec.dispose(); cur.pts.dispose(); } stage.dispose(); for (const p of cache.values()) void p.then((r) => (r.imagery as ImageBitmap).close?.()); },
  };
}

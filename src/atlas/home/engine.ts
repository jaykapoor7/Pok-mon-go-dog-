/* The imperative half of the homepage story: builds the hero specimen and its
   marks, and maps the story position (u) and the console state onto the
   camera, the surface uniforms, the marks and the labels. Loaded lazily by
   Story.tsx; nothing here runs on the server. */

import * as THREE from "three";
import { Stage, mixPose, type Pose } from "../engine/stage";
import { buildSpecimen } from "../engine/specimen";
import { loadRegion, type UV } from "../engine/region";
import { Arcs, Labels, Points } from "../engine/marks";
import { drawRisk, guidedPlan, loadScenario, type Scenario } from "../scenario";
import { U, band, clamp, ease, ramp, type Beat } from "./beats";
import { SLIPS } from "./copy";
import type { ConsoleState } from "./Console";

const MIST = new THREE.Color("#e4e6e1"), BASALT = new THREE.Color("#121a18");

export async function startEngine(o: { canvas: HTMLCanvasElement; layer: HTMLDivElement; narrow: boolean; beats: Beat[]; onPick(i: number): void }) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const big = !o.narrow && window.innerWidth * (window.devicePixelRatio || 1) > 1600;
  const [r, sc] = await Promise.all([loadRegion("hero", big ? 2048 : 1024), loadScenario()]);
  const stage = new Stage(o.canvas, { maxDpr: o.narrow ? 2 : 1.75 });
  const spec = buildSpecimen(r, { seg: o.narrow ? 200 : 320, overlay: big ? 2048 : 1536 });
  stage.scene.add(spec.group);
  const U_ = spec.surface.uniforms;
  const km: [number, number] = [r.widthKm, r.depthKm];
  // Name each analysis area by the nearest town: "6 km NE of Karamadai".
  for (const c of sc.cells) {
    let best = "", bd = Infinity, bx = 0, bz = 0;
    for (const t of r.vectors.towns) {
      const dx = (c.c[0] - t.p[0]) * km[0], dz = (c.c[1] - t.p[1]) * km[1], d = Math.hypot(dx, dz);
      if (d < bd) { bd = d; best = t.name; bx = dx; bz = dz; }
    }
    const dir = ["E", "SE", "S", "SW", "W", "NW", "N", "NE"][((Math.round(Math.atan2(bz, bx) / (Math.PI / 4)) % 8) + 8) % 8];
    c.near = bd < 2.5 ? `${best}` : `${Math.round(bd)} km ${dir} of ${best}`;
  }

  // ── Marks.
  const ivory = new THREE.Color("#f3efe4"), ochre = new THREE.Color("#e2a94b"), cyan = new THREE.Color("#8fd6df"), grey = new THREE.Color("#a9aea6"), signal = new THREE.Color("#ff7a4d");
  const villages = new Points(r.vectors.villages.map((p) => ({ pos: spec.at(p, 0.15), size: 3.2, color: grey })), { opacity: 0.85 });
  const herds = new Points(sc.herds.map((h, i) => ({ pos: spec.at(h.p, 0.2), size: 2.4 + Math.sqrt(h.head) * 0.55, color: ivory, key: ((i * 7919) % sc.herds.length) / sc.herds.length })));
  // Movement: each herd village to its nearest market town, one arc per village.
  const markets = sc.markets.map((m) => m.p);
  const seen = new Set<string>();
  const pairs: { a: THREE.Vector3; b: THREE.Vector3 }[] = [];
  for (const h of sc.herds) {
    const k = `${Math.round(h.p[0] * 60)}:${Math.round(h.p[1] * 60)}`;
    if (seen.has(k)) continue; seen.add(k);
    const m = markets.map((p) => [p, Math.hypot((p[0] - h.p[0]) * km[0], (p[1] - h.p[1]) * km[1])] as const).sort((a, b) => a[1] - b[1])[0];
    if (m && m[1] > 1.5 && m[1] < 24) pairs.push({ a: spec.at(h.p, 0.2), b: spec.at(m[0] as UV, 0.2) });
  }
  const moves = new Arcs(pairs, { color: cyan, width: 1.3, opacity: 0.7, dashed: true, segments: 18 });
  // Reports from the reference run, appearing on the day they are made.
  const reportsOf = (s: Scenario) => s.strategies.none.reports;
  const reports = new Points(reportsOf(sc).map(([c, d]) => ({ pos: spec.at(sc.cells[c].c, 0.35), size: 7, color: signal, key: d / 99 })), { ring: true, pulse: !reduce });

  // Record anchors, and the links between them through the herd they share.
  const place = (name: string): UV => {
    const t = r.vectors.towns.find((x) => x.name === name);
    if (t) return t.p;
    const p = r.vectors.parks.filter((x) => (x.name ?? "").startsWith(name)).sort((a, b) => b.ring.length - a.ring.length)[0];
    if (p) { const c = p.ring.reduce((s, q) => [s[0] + q[0], s[1] + q[1]], [0, 0]); return [c[0] / p.ring.length, Math.min(0.92, c[1] / p.ring.length)]; }
    return [0.5, 0.5];
  };
  const anchors = SLIPS.map((s) => { const p = place(s.at); return spec.at([clamp(p[0] + s.dx, 0.04, 0.96), clamp(p[1] + s.dy, 0.04, 0.96)], 0.4); });
  const kara = place("Karamadai");
  const herdAt = spec.at([kara[0] + 0.035, kara[1] + 0.03], 0.4);
  const links = new Arcs(anchors.map((a) => ({ a, b: herdAt, lift: 2.2 })), { color: cyan, width: 1.8, opacity: 0.9, segments: 28 });
  const herdMark = new Points([{ pos: herdAt, size: 12, color: cyan }], { ring: true });
  stage.scene.add(villages.obj, herds.obj, moves.obj, reports.obj, links.obj, herdMark.obj);

  // ── Labels.
  const L = new Labels(o.layer);
  const town = (n: string) => r.vectors.towns.find((t) => t.name === n)?.p ?? [0.5, 0.5] as UV;
  L.add("ooty", "Udhagamandalam", spec.at(town("Udhagamandalam"), 0.3), "is-town");
  L.add("mett", "Mettupalayam", spec.at(town("Mettupalayam"), 0.3), "is-town");
  L.add("kara", "Karamadai", spec.at(town("Karamadai"), 0.3), "is-town");
  L.add("annur", "Annur", spec.at(town("Annur"), 0.3), "is-town");
  const peak = r.vectors.peaks.find((p) => p.name === "Doddabetta");
  if (peak) L.add("dodda", "Doddabetta <i>2,637 m</i>", spec.at(peak.p, 0.25), "is-peak");
  L.add("reservoir", "Bhavanisagar reservoir", spec.at([0.88, 0.36], 0.2), "is-water", "center");
  L.add("moyar", "Moyar", spec.at([0.42, 0.07], 0.2), "is-water", "center");
  L.add("bhavani", "Bhavani", spec.at([0.72, 0.58], 0.2), "is-water", "center");
  L.add("mudumalai", "Mudumalai", spec.at(place("Mudumalai"), 0.6), "is-park", "center");
  L.add("sathy", "Sathyamangalam", spec.at(place("Sathyamangalam"), 0.6), "is-park", "center");
  L.add("plateau", "15 °C", spec.at([0.27, 0.285], 0.4), "is-reading", "center");
  L.add("plains", "27 °C", spec.at([0.82, 0.82], 0.4), "is-reading", "center");
  // Records sit in fixed places around the ground, each tied by a leader line to
  // where it was made. Slots are fractions of the stage, in SLIPS order.
  const slipEls = SLIPS.map((s) => o.layer.querySelector<HTMLElement>(`.at-slip[data-slip="${s.id}"]`));
  const SLOT_D: [number, number][] = [[0.36, 0.72], [0.34, 0.13], [0.58, 0.79], [0.6, 0.1], [0.82, 0.7], [0.82, 0.14]];
  const SLOT_M: [number, number][] = [[0.04, 0.34], [0.04, 0.11], [0.52, 0.34], [0.52, 0.11], [0.52, 0.225], [0.04, 0.225]];
  const svgNS = "http://www.w3.org/2000/svg";
  const leaders = document.createElementNS(svgNS, "svg");
  leaders.setAttribute("class", "at-leaders");
  const leaderPaths = SLIPS.map(() => { const pth = document.createElementNS(svgNS, "path"); leaders.appendChild(pth); return pth; });
  const leaderDots = SLIPS.map(() => { const c = document.createElementNS(svgNS, "circle"); c.setAttribute("r", "3"); leaders.appendChild(c); return c; });
  o.layer.prepend(leaders);
  const placeSlips = () => {
    const W = o.layer.clientWidth, H = o.layer.clientHeight, ph = narrow();
    SLIPS.forEach((s, i) => {
      const el = slipEls[i];
      // A phone has room for four records, not six.
      const show = ph && i >= 4 ? 0 : band(u, U.records - 0.4 + i * 0.06, U.records + i * 0.06, U.history - 0.55, U.history - 0.3);
      if (!el) return;
      if (show < 0.01) { el.style.opacity = "0"; el.style.visibility = "hidden"; leaderPaths[i].style.opacity = "0"; leaderDots[i].style.opacity = "0"; return; }
      const [fx, fy] = (ph ? SLOT_M : SLOT_D)[i];
      const x = fx * W, y = fy * H + (ph ? 0 : 0);
      el.style.visibility = "visible";
      el.style.opacity = String(Math.min(1, show));
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + (1 - show) * 10).toFixed(1)}px, 0)`;
      const a = stage.project(anchors[i]);
      const w = el.offsetWidth, h = el.offsetHeight;
      const sx = a.x < x ? x : a.x > x + w ? x + w : x + w / 2, sy = a.y < y ? y : a.y > y + h ? y + h : y + h / 2;
      const line = Math.min(show, 1 - ramp(u, U.relate - 0.3, U.relate + 0.1) * 0.7);
      leaderPaths[i].setAttribute("d", `M${sx.toFixed(1)},${sy.toFixed(1)}L${a.x.toFixed(1)},${a.y.toFixed(1)}`);
      leaderPaths[i].style.opacity = String(line);
      leaderDots[i].setAttribute("cx", a.x.toFixed(1)); leaderDots[i].setAttribute("cy", a.y.toFixed(1));
      leaderDots[i].style.opacity = String(show);
    });
  };

  // ── Risk surface.
  const riskCanvas = document.createElement("canvas");
  riskCanvas.width = big ? 2048 : 1400;
  const aspect = r.depthKm / r.widthKm;
  riskCanvas.height = Math.round(riskCanvas.width * aspect);
  spec.setRisk(riskCanvas);
  let riskKey = "";
  const plan24 = new Set(guidedPlan(sc, 24, 24, km));
  const plan30 = new Set(guidedPlan(sc, 30, 24, km));

  const story = o.canvas.closest(".at-story") as HTMLElement;

  // ── State.
  let u = 0;
  let loopFocus: number | null = null;
  let con: ConsoleState = { step: null, day: 0, strat: "none", agent: 0, selected: null, dayLocked: false, stratLocked: false };
  const narrow = () => window.matchMedia("(max-width: 759px), (orientation: portrait) and (max-width: 1099px)").matches;
  const poseAt = (x: number): Pose => {
    const B = o.beats, ph = narrow();
    const pick = (b: Beat) => (ph && b.phone ? b.phone : b.pose);
    if (x <= B[0].u) return pick(B[0]);
    for (let i = 0; i < B.length - 1; i++) if (x < B[i + 1].u) {
      const t = (x - B[i].u) / (B[i + 1].u - B[i].u);
      const k = reduce ? (t < 0.5 ? 0 : 1) : ease(clamp(t * 1.3 - 0.15));
      return mixPose(pick(B[i]), pick(B[i + 1]), k);
    }
    return pick(B[B.length - 1]);
  };

  // Agent steps move the camera to what they are about.
  const agentPose = (base: Pose, step: number): Pose => {
    if (step === 2) return { ...base, dist: base.dist * 1.18, el: base.el + 0.08 };
    if (step >= 4) return { ...base, dist: base.dist * 0.86, target: [base.target[0] + 2, base.target[1], base.target[2] + 1] };
    return base;
  };

  const apply = (t: number) => {
    // Camera.
    let pose = poseAt(u);
    if (con.step === "ask") pose = agentPose(pose, con.agent);
    if (!reduce && u < U.specimen) pose = { ...pose, az: pose.az + Math.sin(t * 0.05) * 0.012 };
    // The opening leaves sky above the ridge for the words; later the ground moves
    // clear of the words on the left, and back to centre when the console opens.
    // On narrower landscape screens the copy column takes more of the width, so the
    // ground moves further right and sits a little further back; on portrait screens
    // it rises above the loop list, which is too long to sit beside it.
    const wide = !narrow();
    const tight = wide ? clamp((1440 - window.innerWidth) / 416) : 0;
    const side = ramp(u, 0.4, 1) * (1 - ramp(u, U.see - 0.7, U.see - 0.3));
    if (tight > 0) pose = { ...pose, dist: pose.dist * (1 + 0.2 * tight * side) };
    const lift = wide ? 0 : (window.innerHeight > 1.6 * window.innerWidth ? 0.31 : 0.25) * band(u, U.loop - 0.5, U.loop - 0.15, U.see - 0.7, U.see - 0.35);
    stage.shiftY = (wide ? 0.12 : 0.18) * (1 - ease(ramp(u, 0.05, 0.95))) - lift;
    stage.shiftX = wide ? (0.09 + 0.06 * tight) * side : 0;
    stage.setPose(pose);

    // Ground: from photograph to computed reading, and from mist to basalt.
    const dark = ramp(u, U.climate - 0.55, U.climate - 0.2);
    const bg = MIST.clone().lerp(BASALT, dark);
    story.style.setProperty("--at-bg", `#${bg.getHexString()}`);
    story.style.setProperty("--dark", dark.toFixed(3));
    story.style.setProperty("--hero-in", (1 - ramp(u, 0.05, 0.55)).toFixed(3));
    (U_.uFogColor.value as THREE.Color).copy(bg);
    (spec.walls.uniforms.uFogColor.value as THREE.Color).copy(bg);
    (spec.walls.uniforms.uWall.value as THREE.Color).set("#6f6b62").lerp(new THREE.Color("#2a302d"), dark);
    U_.uFront.value = 1.3 - 1.7 * ramp(u, U.climate - 0.5, U.climate + 0.1);
    U_.uWater.value = ramp(u, U.water - 0.55, U.water - 0.05);
    U_.uParks.value = ramp(u, U.habitat - 0.5, U.habitat) * (1 - 0.6 * ramp(u, U.records - 0.4, U.records));
    U_.uTemp.value = band(u, U.climate - 0.35, U.climate + 0.05, U.people - 0.35, U.people + 0.05);
    U_.uContour.value = 0.85 * ramp(u, U.climate - 0.3, U.climate + 0.1) - 0.35 * ramp(u, U.records - 0.3, U.records);
    U_.uNdvi.value = 0.75 * band(u, U.people - 0.35, U.people + 0.05, U.records - 0.4, U.records);
    U_.uRoads.value = 0.6 * band(u, U.people - 0.4, U.people, U.records - 0.3, U.records + 0.1) + 0.25 * ramp(u, U.act - 0.3, U.act);
    U_.uDim.value = 0.5 * band(u, U.records - 0.4, U.records, U.loop - 0.2, U.loop + 0.3) + 0.18 * ramp(u, U.loop, U.see);
    U_.uTime.value = reduce ? 0 : t;

    // Marks.
    const lo = band(u, U.loop - 0.35, U.loop - 0.05, U.see - 0.75, U.see - 0.5);
    const lf = loopFocus;
    const vRev = band(u, U.people - 0.5, U.people - 0.05, U.records - 0.3, U.records + 0.1);
    herds.reveal = ramp(u, U.people - 0.3, U.people + 0.25) * (1 - 0.65 * band(u, U.records - 0.3, U.records, U.loop - 0.2, U.loop + 0.2));
    herds.scale = narrow() ? 0.8 : 1;
    const mRev = band(u, U.people - 0.05, U.people + 0.35, U.meet - 0.2, U.meet + 0.15);
    if (!reduce) moves.dashOffset = -t * 0.8;
    const showReports = con.step ? 1 : 0;
    reports.reveal = showReports ? con.day / 99 + 0.001 : lo * (lf == null || lf === 0 || lf === 5 ? (lf === 5 ? 0.9 : 0.45) : 0);
    reports.time = t;
    // The system diagram: each step lights the part of the ground it is about.
    const on = (k: number[]) => (lf != null && k.includes(lf) ? lo : 0);
    links.reveal = Math.max(band(u, U.relate - 0.45, U.relate, U.loop - 0.3, U.loop), on([1, 2]));
    herdMark.reveal = Math.max(band(u, U.relate - 0.4, U.relate, U.loop - 0.3, U.loop), on([1, 2]));
    moves.reveal = Math.max(mRev, on([2]));
    villages.reveal = Math.max(vRev, on([0]));

    // Risk: suitability where the layers meet, the model in the loop, then the console.
    let riskOn = 0;
    let mode: "risk" | "suit" = "risk", day = con.day, strat = con.strat;
    let plan: Set<number> | undefined;
    if (con.step) { riskOn = 1; if (con.step === "act" && con.strat === "guided") plan = plan24; if (con.step === "ask" && con.agent >= 4) plan = plan30; }
    else if (u < U.records) { mode = "suit"; riskOn = band(u, U.meet - 0.45, U.meet, U.records - 0.45, U.records - 0.1); }
    else {
      day = lf === 5 ? 99 : lf === 4 ? 30 : 42; strat = lf === 5 ? "guided" : "none";
      if (lf === 4) plan = plan30;
      riskOn = lo * (lf == null ? 0.7 : lf >= 3 ? 1 : 0);
    }
    U_.uRisk.value = riskOn;
    const key = riskOn > 0 ? `${mode}:${day}:${strat}:${plan ? plan.size + (plan === plan24 ? "a" : "b") : 0}:${con.selected}` : riskKey;
    if (key !== riskKey && riskOn > 0) { drawRisk(riskCanvas, sc, { mode, day, strat, plan, selected: con.selected }, aspect); spec.touchRisk(); riskKey = key; }

    // Labels.
    const L1 = band(u, 0.55, 0.9, U.specimen + 0.3, U.water - 0.2);
    L.set("ooty", L1);
    L.set("mett", Math.max(L1, band(u, U.people - 0.3, U.people, U.records - 0.3, U.records)));
    L.set("kara", band(u, U.people - 0.3, U.people, U.history + 0.3, U.loop - 0.2));
    L.set("annur", band(u, U.people - 0.3, U.people, U.records - 0.3, U.records));
    L.set("dodda", band(u, U.climate - 0.3, U.climate, U.people - 0.3, U.people));
    L.set("reservoir", Math.max(L1 * 0, band(u, U.water - 0.4, U.water, U.habitat + 0.2, U.climate - 0.2)));
    L.set("moyar", band(u, U.water - 0.4, U.water, U.habitat - 0.2, U.habitat + 0.1));
    L.set("bhavani", band(u, U.water - 0.4, U.water, U.habitat - 0.2, U.habitat + 0.1));
    L.set("mudumalai", band(u, U.habitat - 0.4, U.habitat, U.climate - 0.3, U.climate));
    L.set("sathy", band(u, U.habitat - 0.4, U.habitat, U.climate - 0.3, U.climate));
    L.set("plateau", band(u, U.climate - 0.25, U.climate + 0.05, U.people - 0.4, U.people - 0.1));
    L.set("plains", band(u, U.climate - 0.25, U.climate + 0.05, U.people - 0.4, U.people - 0.1));
    o.layer.style.setProperty("--fix", String(ramp(u, U.integrate - 0.35, U.integrate)));
    story.style.setProperty("--hist", String(band(u, U.history - 0.28, U.history, U.loop - 0.45, U.loop - 0.2)));
    L.update((v) => stage.project(v));
    placeSlips();
  };

  // Picking cells in the console.
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const surfaceMesh = spec.group.children[spec.group.children.length - 1] as THREE.Mesh;
  const onClick = (e: PointerEvent) => {
    if (!con.step) return;
    const rect = o.canvas.getBoundingClientRect();
    ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, stage.camera);
    const hit = ray.intersectObject(surfaceMesh)[0];
    if (!hit?.uv) return;
    const p: UV = [hit.uv.x, 1 - hit.uv.y];
    let best = -1, bd = 1e9;
    sc.cells.forEach((c, i) => { const d = Math.hypot((c.c[0] - p[0]) * km[0], (c.c[1] - p[1]) * km[1]); if (d < bd) { bd = d; best = i; } });
    if (best >= 0 && bd < 2.2) o.onPick(best);
  };
  o.canvas.addEventListener("pointerup", onClick);

  const resize = () => { stage.resize(); moves.resize(o.canvas.clientWidth, o.canvas.clientHeight); links.resize(o.canvas.clientWidth, o.canvas.clientHeight); };
  const ro = new ResizeObserver(resize); ro.observe(o.canvas);
  resize();
  const io = new IntersectionObserver(([e]) => stage.setVisible(e.isIntersecting), { rootMargin: "100px" });
  io.observe(o.canvas);
  stage.start((t) => apply(t));

  return {
    scenario: sc, km,
    setU(x: number) { u = x; },
    setConsole(s: ConsoleState) { con = s; },
    setLoop(i: number | null) { loopFocus = i; },
    dispose() { leaders.remove(); io.disconnect(); ro.disconnect(); o.canvas.removeEventListener("pointerup", onClick); L.clear(); stage.dispose(); spec.dispose(); (r.imagery as ImageBitmap).close?.(); villages.dispose(); herds.dispose(); moves.dispose(); reports.dispose(); links.dispose(); herdMark.dispose(); },
  };
}

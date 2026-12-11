"use client";

/* ════════════════════════════════════════════════════════════════════
   Sections 01 and 02 share one stage and one camera.

   The world, lab and farm paintings are views of the same ground: each
   manifest (src/survey/art/*.json) maps metres to its own pixels with the
   same projection and a different scale. So every painting is placed in
   the world painting's pixel space by one offset and one scale, and a
   single camera (a point, where it sits on screen, and a zoom) moves over
   all of them. Diving into the research campus, the lab painting, drawn
   at twice the detail, takes over exactly where its buildings stand; the
   farm does the same on the way back out.

   The scroll position is the camera's clock: `u` counts stops, one per
   step of text. Between stops the camera eases, zooming around whichever
   point it is heading for. With reduced motion it cuts from stop to stop.
   Nothing here plays by itself except the slow ambient motion (light on
   the river, cloud shadows, the cells drifting), which reduced motion
   stops.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import farmJson from "../art/farm.json";
import labJson from "../art/lab.json";
import worldJson from "../art/world.json";
import { arc, projector, ring, type Man } from "../geo";
import { Painting } from "../Painting";
import { Explorer } from "./Explorer";
import { MicroField } from "./Micro";
import "./opening.css";

type Thing = { id: string; label?: string; kind?: string; at: number[]; base: number[]; map: number[] };
type Art = Man & { places: Thing[]; animals: Thing[]; people: Thing[] };
const MW = worldJson as unknown as Art, ML = labJson as unknown as Art, MF = farmJson as unknown as Art;
const place = (id: string) => MW.places.find((p) => p.id === id) as Thing;

/* where each painting sits in the world painting's pixels */
const R_LAB = MW.s / ML.s, R_FARM = MW.s / MF.s;
const O_LAB = [MW.ox - R_LAB * ML.ox, MW.oy - R_LAB * ML.oy];
const O_FARM = [MW.ox - R_FARM * MF.ox, MW.oy - R_FARM * MF.oy];

const LAB = place("lab").at;
const COW = (MW.animals.find((a) => a.id === "cow-1") as Thing).base;
const P = projector(MW);

/* the hero's routes between institutions, as before */
const LINKS: [string, string][] = [["farm-dairy", "vetcentre"], ["vetcentre", "lab"], ["lab", "hospital"], ["hospital", "office"], ["office", "city"], ["village", "hospital"], ["farm-fields", "lab"]];
/* the river's centre line, from the painter's own bank formula (WorldArt.tsx) */
const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const sBank = (x: number) => 3.4 * Math.sin(x / 60) + 1.6 * (Math.sin(x / 19 + 1.3) - Math.sin(1.3)) + 9 * smooth(-110, -280, x) * Math.sin((x + 110) / 46) + (22.5 + 2.4 * Math.sin(x / 41 + 0.7) + 5 * smooth(-150, -300, x)) / 2;
const RIVER = Array.from({ length: 70 }, (_, k) => -330 + k * 10).map((x) => P(x, sBank(x) - 11.5)).filter(([x, y]) => x > -40 && x < MW.w + 40 && y > -40 && y < MW.h + 40);
const RIVER_D = RIVER.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join("");
/* who holds which part of the record: the institutions marked when the camera is back out */
const HOLDERS: { id: string; text: string }[] = [
  { id: "vetcentre", text: "Veterinary centre" }, { id: "lab", text: "Laboratory" }, { id: "hospital", text: "Hospital" },
  { id: "office", text: "Municipal office" }, { id: "farm-dairy", text: "Dairy farm" }, { id: "poultry", text: "Poultry farm" },
];

type Key = { u: number; c: number[]; z: number; a: number[] };
/** The camera's stops for this screen. a: where c lands on screen, as fractions. */
function stops(vw: number, vh: number): Key[] {
  const narrow = vw < 760;
  const cover = Math.max(vw / MW.w, vh / MW.h);
  const fit = Math.min(vw / MW.w, vh / MW.h);
  const lensA = narrow ? [0.5, 0.36] : [0.66, 0.5];
  return narrow ? [
    { u: 0, c: [1330, 760], z: Math.max(cover * 1.12, (vh * 0.62) / MW.h * 1.6), a: [0.5, 0.66] },
    { u: 1, c: LAB, z: 1.5, a: lensA },
    { u: 1.9, c: [LAB[0] - 6, LAB[1] + 6], z: 3.1, a: lensA },
    { u: 2.25, c: [LAB[0] - 6, LAB[1] + 6], z: 3.2, a: lensA },
    { u: 2.2501, c: COW, z: 9, a: lensA },
    { u: 3, c: COW, z: 2.3, a: [0.5, 0.4] },
    { u: 4, c: [1250, 900], z: fit * 0.92, a: [0.5, 0.38] },
    { u: 4.75, c: [1250, 900], z: fit * 0.4, a: [0.5, 0.38] },
  ] : [
    { u: 0, c: [1180, 800], z: cover * 1.16, a: [0.55, 0.52] },
    { u: 1, c: LAB, z: 1.45, a: lensA },
    { u: 1.9, c: [LAB[0] - 6, LAB[1] + 6], z: 2.9, a: lensA },
    { u: 2.25, c: [LAB[0] - 6, LAB[1] + 6], z: 3, a: lensA },
    { u: 2.2501, c: COW, z: 8, a: lensA },
    { u: 3, c: COW, z: 2.2, a: [0.64, 0.54] },
    { u: 4, c: [1200, 850], z: fit * 0.96, a: [0.6, 0.52] },
    { u: 4.75, c: [1200, 850], z: fit * 0.42, a: [0.6, 0.52] },
  ];
}
const ease = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
/** 0 before a, 1 after b, eased between */
const ramp = (u: number, a: number, b: number) => ease(clamp01((u - a) / (b - a)));
/** rises over [a, b], holds, falls over [c, d] */
const band = (u: number, a: number, b: number, c: number, d: number) => Math.min(ramp(u, a, b), 1 - ramp(u, c, d));

/** Where the camera is at u: a point on screen (s), the world point pinned there (k), and the zoom. */
function camera(keys: Key[], u: number, vw: number, vh: number) {
  if (u <= keys[0].u) return { s: [keys[0].a[0] * vw, keys[0].a[1] * vh], k: keys[0].c, z: keys[0].z };
  const last = keys[keys.length - 1];
  if (u >= last.u) return { s: [last.a[0] * vw, last.a[1] * vh], k: last.c, z: last.z };
  let i = 0;
  while (keys[i + 1].u < u) i++;
  const A = keys[i], B = keys[i + 1], t = ease((u - A.u) / (B.u - A.u));
  const z = A.z * Math.pow(B.z / A.z, t);
  const sa = [A.a[0] * vw, A.a[1] * vh], sb = [B.a[0] * vw, B.a[1] * vh];
  if (B.z >= A.z) {
    /* zooming in: pin the destination and carry it to its place */
    const from = [sa[0] + A.z * (B.c[0] - A.c[0]), sa[1] + A.z * (B.c[1] - A.c[1])];
    return { s: [from[0] + (sb[0] - from[0]) * t, from[1] + (sb[1] - from[1]) * t], k: B.c, z };
  }
  /* pulling back: pin where we were */
  const to = [sb[0] + B.z * (A.c[0] - B.c[0]), sb[1] + B.z * (A.c[1] - B.c[1])];
  return { s: [sa[0] + (to[0] - sa[0]) * t, sa[1] + (to[1] - sa[1]) * t], k: A.c, z };
}

const U_END = 6.6;
const f3 = (n: number) => n.toFixed(3);

export function Opening() {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const flight = useRef<((t: number) => void) | null>(null);
  const [near, setNear] = useState(false);
  const [live, setLive] = useState(false);
  const still = useRef(false);

  useEffect(() => {
    const el = root.current, st = stage.current;
    if (!el || !st) return;
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const layers = {
      world: st.querySelector<HTMLElement>("[data-l='world']"), lab: st.querySelector<HTMLElement>("[data-l='lab']"), farm: st.querySelector<HTMLElement>("[data-l='farm']"),
    };
    let vw = 0, vh = 0, keys: Key[] = [], unit = 1, raf = 0, on = false, lastU = -1, snapped = 0;
    const measure = () => { vw = st.clientWidth; vh = st.clientHeight; keys = stops(vw, vh); unit = el.offsetHeight / (U_END + 1); lastU = -1; };
    const place = (node: HTMLElement | null, s: number[], k: number[], z: number, off: number[], r: number) => {
      if (!node) return;
      const x = s[0] + z * (off[0] - k[0]), y = s[1] + z * (off[1] - k[1]);
      node.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${(z * r).toFixed(5)})`;
    };
    const frame = () => {
      raf = 0;
      const top = el.getBoundingClientRect().top;
      let u = Math.min(U_END, Math.max(0, -top / unit));
      if (still.current) {
        /* reduced motion: cut to the nearest stop, with a little hysteresis */
        const n = [0, 2, 3, 4, 5, 6].reduce((b, x) => (Math.abs(x - u) < Math.abs(b - u) ? x : b), 0);
        snapped = Math.abs(u - snapped) > 0.6 ? n : snapped;
        u = snapped;
      }
      if (Math.abs(u - lastU) < 0.0005) return;
      lastU = u;
      const cam = camera(keys, u, vw, vh);
      place(layers.world, cam.s, cam.k, cam.z, [0, 0], 1);
      place(layers.lab, cam.s, cam.k, cam.z, O_LAB, R_LAB);
      place(layers.farm, cam.s, cam.k, cam.z, O_FARM, R_FARM);
      const narrow = vw < 760;
      const lens = narrow ? [0.5 * vw, 0.36 * vh] : [0.66 * vw, 0.5 * vh];
      const R0 = narrow ? Math.min(vw * 0.42, vh * 0.26) : Math.min(vw, vh) * 0.34;
      /* the lens closes on the lab, then the field shrinks into the cow */
      const close = ramp(u, 1.15, 1.9);
      const lensR = R0 + (Math.hypot(vw, vh) - R0) * (1 - close);
      const shrink = ramp(u, 2.3, 2.95);
      const cowS = [cam.s[0] + cam.z * (COW[0] - cam.k[0]), cam.s[1] + cam.z * (COW[1] - cam.k[1])];
      const mx = lens[0] + (cowS[0] - lens[0]) * shrink, my = lens[1] + (cowS[1] - lens[1]) * shrink;
      const mr = R0 * (1 - shrink) + 5 * shrink;
      st.style.setProperty("--r0", `${R0}px`);
      const v = st.style;
      v.setProperty("--o-world", f3(Math.max(1 - ramp(u, 0.55, 0.95), band(u, 3.2, 3.6, 4.35, 4.75))));
      v.setProperty("--o-lab", f3(band(u, 0.5, 0.9, 2.2, 2.25)));
      v.setProperty("--o-farm", f3(band(u, 2.24, 2.26, 3.3, 3.75)));
      v.setProperty("--o-vig", f3(band(u, 1.15, 1.35, 2.3, 2.62)));
      v.setProperty("--o-micro", f3(band(u, 1.62, 1.95, 2.85, 3.02)));
      v.setProperty("--o-hero", f3(1 - ramp(u, 0.12, 0.55)));
      v.setProperty("--o-mark", f3(band(u, 3.55, 3.95, 4.35, 4.6)));
      v.setProperty("--o-herd", f3(band(u, 2.75, 3, 3.3, 3.5)));
      v.setProperty("--o-map", f3(ramp(u, 4.4, 4.85)));
      v.setProperty("--o-ui", f3(ramp(u, 5.45, 5.85)));
      v.setProperty("--lx", `${lens[0]}px`); v.setProperty("--ly", `${lens[1]}px`); v.setProperty("--lr", `${lensR}px`);
      v.setProperty("--mx", `${mx}px`); v.setProperty("--my", `${my}px`); v.setProperty("--ms", `${(mr / R0).toFixed(4)}`);
      v.setProperty("--zoom", `${cam.z}`);
      st.toggleAttribute("data-map", ramp(u, 4.4, 4.85) > 0.002);
      st.toggleAttribute("data-ui", ramp(u, 5.45, 5.85) > 0.002);
      flight.current?.(ramp(u, 4.7, 5.6));
      const n = u > 2.6, l = u > 5.55;
      setNear((x) => x || n);
      setLive((x) => (x === l ? x : l));
    };
    const tick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) tick(); }, { rootMargin: "200px 0px" });
    io.observe(el);
    const sync = () => { still.current = q.matches; st.classList.toggle("is-still", q.matches); lastU = -1; tick(); };
    sync();
    measure();
    const ro = new ResizeObserver(() => { measure(); tick(); });
    ro.observe(st); ro.observe(el);
    const scroll = () => { if (on) tick(); };
    window.addEventListener("scroll", scroll, { passive: true });
    q.addEventListener("change", sync);
    tick();
    return () => { io.disconnect(); ro.disconnect(); window.removeEventListener("scroll", scroll); q.removeEventListener("change", sync); if (raf) cancelAnimationFrame(raf); };
  }, []);

  /* keyboard focus inside the explorer brings it into place */
  const toExplorer = useCallback(() => {
    const el = root.current;
    if (!el || live) return;
    const unit = el.offsetHeight / (U_END + 1);
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + unit * 6, behavior: "auto" });
  }, [live]);

  return (
    <div ref={root} className="op" style={{ "--units": U_END + 1 } as CSSProperties}>
      <div ref={stage} className="op-stage">
        <div className="op-ground" aria-hidden>
          <div className="op-l" data-l="world" style={{ width: MW.w, height: MW.h }}>
            <Painting name="world" sizes="(max-width: 760px) 1600px, 2400px" eager scale={false} className="op-art" />
            <svg viewBox={`0 0 ${MW.w} ${MW.h}`} className="op-geo" focusable="false">
              <path className="op-river" d={RIVER_D} pathLength={100} />
              <path className="op-river is-b" d={RIVER_D} pathLength={100} />
              <g className="op-links">
                {LINKS.map(([a, b], k) => <path key={a + b} className="op-route" d={arc(place(a).base, place(b).base, 0.25)} pathLength={1} style={{ "--k": k } as CSSProperties} />)}
                {[...new Set(LINKS.flat())].map((id) => { const p = place(id).at; return <g key={id} className="op-pin" transform={`translate(${p[0]} ${p[1]})`}><circle r={9} /><circle r={3.6} /></g>; })}
              </g>
              <g className="op-marks">
                {MW.animals.map((a) => { const e = ring(MW, 3.2); return <ellipse key={a.id} className="op-ring" cx={a.base[0]} cy={a.base[1]} rx={e.rx} ry={e.ry} />; })}
                {MW.people.map((a) => <circle key={a.id} className="op-person" cx={a.base[0]} cy={a.base[1]} r={4.5} />)}
                {HOLDERS.map((h) => { const p = place(h.id).at; return <g key={h.id} className="op-holder" transform={`translate(${p[0]} ${p[1]})`}><rect x={-9} y={-24} width={18} height={22} rx={2} /><line x1={-5} x2={5} y1={-17} y2={-17} /><line x1={-5} x2={5} y1={-12} y2={-12} /><line x1={-5} x2={2} y1={-7} y2={-7} /></g>; })}
              </g>
            </svg>
            <div className="op-names">
              {HOLDERS.map((h) => { const p = place(h.id).at; return <span key={h.id} style={{ left: p[0], top: p[1] - 30 }}>{h.text}</span>; })}
            </div>
          </div>
          <div className="op-l is-lab" data-l="lab" style={{ width: ML.w, height: ML.h }}>
            <Painting name="lab" sizes="1500px" scale={false} className="op-art" />
          </div>
          <div className="op-l is-farm" data-l="farm" style={{ width: MF.w, height: MF.h }}>
            <Painting name="farm" sizes="1500px" scale={false} className="op-art" />
            <svg viewBox={`0 0 ${MF.w} ${MF.h}`} className="op-geo op-herd" focusable="false">
              {MF.animals.map((a) => { const e = ring(MF, 1.9); return <ellipse key={a.id} cx={a.base[0]} cy={a.base[1]} rx={e.rx} ry={e.ry} />; })}
              {MF.people.map((a) => { const e = ring(MF, 1.1); return <ellipse key={a.id} className="is-person" cx={a.base[0]} cy={a.base[1]} rx={e.rx} ry={e.ry} />; })}
            </svg>
          </div>
          <div className="op-clouds"><i /><i /><i /></div>
          <div className="op-vig" />
          <div className="op-micro"><MicroField className="op-micro-svg" /></div>
          <div className="op-mist" />
        </div>
        <div className="op-map">
          <Explorer near={near} active={live} flight={flight} onFocusIn={toExplorer} />
        </div>
      </div>

      <section className="op-step is-hero" style={{ "--at": 0 } as CSSProperties} aria-labelledby="op-hero-h">
        <div className="sy-wrap"><div className="op-hero-copy">
          <h1 id="op-hero-h" className="op-h1">A better understanding of life.</h1>
          <p className="op-lede">Data and intelligence infrastructure for animal welfare, scientific research and public health.</p>
          <div className="sy-acts">
            <Link href="#city" className="sy-btn is-ink">Explore our platforms<ArrowRight size={16} aria-hidden /></Link>
            <Link href="/contact" className="sy-btn is-line op-btn-soft">Work with us</Link>
          </div>
        </div></div>
      </section>

      <section aria-labelledby="op-problem-h">
        <div className="op-step" style={{ "--at": 2 } as CSSProperties}>
          <div className="sy-wrap"><div className="op-card is-title"><h2 id="op-problem-h" className="op-h2">The living world is connected. <span>Its data isn&rsquo;t.</span></h2></div></div>
        </div>
        <div className="op-step" style={{ "--at": 3 } as CSSProperties}>
          <div className="sy-wrap"><div className="op-card op-stat"><b>75%</b><p>Of emerging human infectious diseases originate in animals.</p><small>UNEP; WOAH One Health brief</small></div></div>
        </div>
        <div className="op-step" style={{ "--at": 4 } as CSSProperties}>
          <div className="sy-wrap"><div className="op-card op-stat"><b>20%+</b><p>Of global animal production losses are linked to disease.</p><small>WOAH, State of the World&rsquo;s Animal Health, 2026</small></div></div>
        </div>
        <div className="op-step" style={{ "--at": 5 } as CSSProperties}>
          <div className="sy-wrap"><div className="op-card op-stat"><b>0.6%</b><p>As little as this share of global health spending goes towards animal health.</p><small>WOAH, State of the World&rsquo;s Animal Health, 2026</small></div></div>
        </div>
        <p className="sy-vh">The map that follows is interactive: livestock by country from FAOSTAT, 2005 to 2024, with species, measure, region and year controls.</p>
      </section>
    </div>
  );
}

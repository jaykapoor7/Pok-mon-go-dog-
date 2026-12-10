"use client";

/* ════════════════════════════════════════════════════════════════════
   How it compounds: one ward, then the city around it, then the region
   around the city, then the institutions that share the record.

   One camera pulls back through three paintings. The ward and the
   panorama are the same streets painted at two scales, so the move from
   one to the other is a true pull-back; the world painting is the region
   around them, met at the same scale with its hospital where the
   panorama's hospital was, and the two crossfade at that cut. Every
   painting is placed in one frame (the panorama's pixels), so a single
   camera (a centre and a scale) places all three and everything drawn on
   them: the record dots, the round areas, the institutions and the
   routes between them.

   The words are four steps that scroll past the held painting (on a
   phone the painting holds at the top and the steps pass under it). The
   step that is reading sets the level; the camera moves there in 0.9s.
   With reduced motion the levels swap at once.
   ════════════════════════════════════════════════════════════════════ */

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { FxSec } from "../fx/parts";
import { Painting } from "../Painting";
import { ART } from "../art";
import { arc, lattice, type Area, type Man } from "../geo";
import wardJson from "../art/ward.json";
import panoJson from "../art/panorama.json";
import worldJson from "../art/world.json";
import "./zoomout.css";

type Pt = [number, number];
type Pic = "ward" | "panorama" | "world";
type Thing = { id: string; kind?: string; tag?: string; at: number[]; base: number[]; map: number[]; poly?: number[][] };
type Sheet = Man & { places: Thing[]; animals?: Thing[] };
const SHEET: Record<Pic, Sheet> = { ward: wardJson as unknown as Sheet, panorama: panoJson as unknown as Sheet, world: worldJson as unknown as Sheet };
const PICS: Pic[] = ["ward", "panorama", "world"];
const by = (n: Pic, id: string) => SHEET[n].places.find((p) => p.id === id) as Thing;
const r1 = (v: number) => Math.round(v * 10) / 10;
const r4 = (v: number) => Math.round(v * 10000) / 10000;

/* ── one frame for all three paintings: the panorama's own pixels ──
   Every painting is the same projection at its own scale, so a painting's
   pixel p sits at a·p + o in the frame. The world is a different place: it
   is shifted on the ground so that its hospital stands where the
   panorama's does. */
const P = SHEET.panorama;
const skew = (m: Man, x: number, y: number): Pt => { const c = Math.cos(m.theta), s = Math.sin(m.theta); return [x * c - y * s, m.k * (x * s + y * c)]; };
const SHIFT: Pt = [by("world", "hospital").map[0] - by("panorama", "hospital").map[0], by("world", "hospital").map[1] - by("panorama", "hospital").map[1]];
const AFF = Object.fromEntries(PICS.map((n) => {
  const m = SHEET[n], a = P.s / m.s, d = n === "world" ? skew(m, SHIFT[0], SHIFT[1]) : [0, 0];
  return [n, { a, o: [P.ox - a * m.ox - P.s * d[0], P.oy - a * m.oy - P.s * d[1]] as Pt }];
})) as Record<Pic, { a: number; o: Pt }>;
const toFrame = (n: Pic, p: number[]): Pt => [AFF[n].a * p[0] + AFF[n].o[0], AFF[n].a * p[1] + AFF[n].o[1]];

/* ── the four places the camera stops: the part of a painting it must hold ── */
const STOPS: { pic: Pic; rect: [number, number, number, number] }[] = [
  { pic: "ward", rect: [650, 420, 1800, 1400] },        // the banyan, the market lane, the hospital and the centre
  { pic: "panorama", rect: [900, 100, 2300, 900] },     // the streets around the ward
  { pic: "world", rect: [900, 150, 2350, 1250] },       // the city, its hospital and laboratory, the river and the first farms
  { pic: "world", rect: [60, 40, 2380, 1680] },         // all of it
];
type Cam = { c: Pt; z: number };
const camera = (k: number, W: number, H: number): Cam => {
  const { pic, rect } = STOPS[k], a = toFrame(pic, [rect[0], rect[1]]), b = toFrame(pic, [rect[2], rect[3]]);
  return { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z: Math.min(W / (b[0] - a[0]), H / (b[1] - a[1])) };
};
/** Where a painting's pixel lands, measured from the stage's centre. */
const seen = (cam: Cam, n: Pic, p: number[]): Pt => { const q = toFrame(n, p); return [cam.z * (q[0] - cam.c[0]), cam.z * (q[1] - cam.c[1])]; };
const place = (x: number, y: number) => `translate(calc(50cqw + ${r1(x)}px), calc(50cqh + ${r1(y)}px))`;
/** Which painting each level is of, and how opaque each painting is there: the cut is a crossfade. */
const SHOWN: Pic[] = ["ward", "panorama", "world", "world"];

/* ── what is drawn on each painting ── */
/* 1 · the ward: a ring on every dog the record holds */
const DOGS = (SHEET.ward.animals ?? []).filter((a) => a.kind === "dog");
const SUBJECT = DOGS.find((d) => d.id === "d-banyan-3") ?? DOGS[0];

/* 2 and 3 · round areas, packed as the product packs them, shaded by how much of each is recorded.
   The shading is illustrative: it is heaviest where the work began and thins with distance. */
const wobble = (x: number, y: number) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v) - 0.5; };
const band = (d: number, steps: number[]) => { const i = steps.findIndex((lim) => d < lim); return i < 0 ? 0 : 5 - i; };
const PANO_GRID = lattice(SHEET.panorama, [], 10.5);
const PANO_AREAS = PANO_GRID.cover((a) => a.c[0] > 330 && a.c[0] < 2900 && a.c[1] > 170 && a.c[1] < 860 && Math.abs((a.c[0] - 1600) / 1330) + Math.abs((a.c[1] - 515) / 400) * 0.5 < 1.04, 18)
  .map((a) => ({ a, n: band(Math.hypot(a.map[0] - 8, (a.map[1] + 6) * 1.25) + wobble(a.map[0], a.map[1]) * 16, [16, 30, 46, 62, 80]) }))
  .filter(({ n }) => n > 0);
const WORLD_GRID = lattice(SHEET.world, [], 17);
const WORLD_AREAS = WORLD_GRID.cover((a) => a.c[0] > 360 && a.c[0] < 2290 && a.c[1] > 150 && a.c[1] < 1540 && (a.map[1] < -12 || (a.map[1] > 12 && a.map[1] < 120)), 16)
  .map((a) => ({ a, n: a.map[1] > 0 ? -1 : band(Math.hypot(a.map[0] + 20, (a.map[1] + 70) * 1.1) + wobble(a.map[0], a.map[1]) * 30, [30, 58, 88, 122, 165]) }))
  .filter(({ a, n }) => n !== 0 && (n > 0 || (a.map[0] > -95 && a.map[0] < 110 && a.map[1] < 100)));
const ripple = (list: { a: Area }[], from: Pt) => list.map(({ a }) => Math.hypot(a.map[0] - from[0], a.map[1] - from[1]));

/* 4 · the institutions that share the record, and the routes between them */
/* `short` is the name on a narrow stage, where the full names would crowd each other (the step's words name each in full) */
const INSTS: { id: string; name: string; short: string; side: "l" | "c" | "r" }[] = [
  { id: "hospital", name: "Hospital", short: "Hospital", side: "l" },
  { id: "lab", name: "Laboratory", short: "Laboratory", side: "c" },
  { id: "office", name: "Government office", short: "Office", side: "r" },
  { id: "vetcentre", name: "Veterinary centre", short: "Vet centre", side: "r" },
  { id: "farm-dairy", name: "Dairy farm", short: "Dairy farm", side: "l" },
];
const ROUTES: [string, string][] = [["vetcentre", "hospital"], ["hospital", "lab"], ["hospital", "office"], ["office", "vetcentre"], ["vetcentre", "lab"], ["vetcentre", "farm-dairy"]];

/* ── the words ── */
type Level = { name: string; now: boolean; line: string; read: [string, string, string]; bar: [number, number, number]; key?: "cover" | "next"; aria: string };
const LEVELS: Level[] = [
  { name: "Ward", now: true, line: "Every animal is recorded where it was found, and every visit after adds to its history.",
    read: ["Hundreds", "Months", "One or two"], bar: [0.08, 0.12, 0.06],
    aria: "A painted ward, close up, with a ring on every dog the record holds." },
  { name: "City", now: true, line: "Ward by ward, the record covers a city, shaded by how much of each area is recorded.",
    read: ["Thousands", "A year or more", "A handful"], bar: [0.3, 0.34, 0.18], key: "cover",
    aria: "The camera pulls back to the streets around the ward, covered in round areas shaded by how much of each is recorded." },
  { name: "Region", now: false, line: "The same record can reach past the city, to the river, the farms and the villages around it.",
    read: ["Hundreds of thousands", "Several years", "Dozens"], bar: [0.62, 0.66, 0.55], key: "next",
    aria: "Further back: the city, its hospital and laboratory, the river and the farms. The city is shaded by coverage; the farms and villages are outlined, not yet recorded." },
  { name: "Network", now: false, line: "Hospitals, laboratories, veterinary services, farms and government offices work from one record, each seeing only what its role allows.",
    read: ["Millions", "Many years", "Hundreds"], bar: [1, 1, 1],
    aria: "The whole region, with a hospital, a laboratory, a government office, a veterinary centre and a dairy farm marked and joined by routes." },
];
const READ = ["Records", "History", "Institutions"];

function Key({ kind }: { kind: "cover" | "next" }) {
  return (
    <p className="zo-key" aria-hidden>
      <span className="zo-key-sw">{[2, 3, 5].map((n) => <i key={n} className={`is-n${n}`} />)}</span>Less to more recorded
      {kind === "next" ? <><i className="zo-key-none" />Not yet recorded</> : null}
    </p>
  );
}

export function ZoomOut({
  name = "How it compounds", eyebrow = "How it compounds", title = "Every deployment makes the next smarter.",
  lede = "One ward becomes a city, then a region, and the record deepens with every visit.", tone, id = "zoom-out", more,
}: { name?: string; eyebrow?: ReactNode; title?: ReactNode; lede?: ReactNode; tone?: "tint" | "deep"; id?: string; more?: ReactNode }) {
  const scene = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [level, setLevel] = useState(0);
  const [size, setSize] = useState<{ W: number; H: number }>({ W: 800, H: 720 });

  /* the stage's size sets the camera */
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => { const r = el.getBoundingClientRect(); if (r.width > 0 && r.height > 0) setSize({ W: r.width, H: r.height }); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* the step that is reading sets the level: past the middle of the screen, or on a phone, past the middle of what the held painting leaves */
  useEffect(() => {
    const root = scene.current, st = stage.current;
    if (!root || !st) return;
    const steps = Array.from(root.querySelectorAll<HTMLElement>(".zo-step"));
    const stacked = window.matchMedia("(max-width: 899px)");
    let raf = 0;
    const read = () => {
      raf = 0;
      const vh = window.innerHeight, top = stacked.matches ? Math.max(0, st.getBoundingClientRect().bottom) : 0;
      const line = top + (vh - top) * (stacked.matches ? 0.42 : 0.58);
      let k = 0;
      steps.forEach((s, i) => { const r = s.getBoundingClientRect(); if ((stacked.matches ? r.top + 24 : r.top + r.height / 2) < line) k = i; });
      setLevel(k);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    stacked.addEventListener("change", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); stacked.removeEventListener("change", on); if (raf) cancelAnimationFrame(raf); };
  }, []);

  const { W, H } = size;
  const cam = camera(level, W, H);
  /* stroke widths and radii are set in screen pixels at the level each drawing belongs to */
  const unit = (n: Pic, k: number) => 1 / (camera(k, W, H).z * AFF[n].a);
  const uWard = unit("ward", 0), uPano = unit("panorama", 1), uArea = unit("world", 2), uNet = unit("world", 3);
  const L = LEVELS[level];

  const layer = (n: Pic): CSSProperties => {
    const o = seen(cam, n, [0, 0]);
    return { width: ART[n].w, height: ART[n].h, transform: `${place(o[0], o[1])} scale(${r4(cam.z * AFF[n].a)})`, opacity: SHOWN[level] === n ? 1 : 0 };
  };
  const pin = (n: Pic, p: number[]): CSSProperties => { const q = seen(cam, n, p); return { transform: place(q[0], q[1]) }; };
  const panoFrom = ripple(PANO_AREAS, [8, -6]), worldFrom = ripple(WORLD_AREAS, [-20, -70]);
  /* a name that would run off the stage goes to the other side of its building */
  const net = camera(3, W, H);
  const label = (t: (typeof INSTS)[number]) => (W < 500 ? t.short : t.name);
  const side = (t: (typeof INSTS)[number]) => {
    const x = seen(net, "world", by("world", t.id).at)[0], w = label(t).length * 6.8 + 34;
    if (t.side !== "l" && x + (t.side === "r" ? w : w / 2) > W / 2 - 6) return "l";
    if (t.side !== "r" && x - (t.side === "l" ? w : w / 2) < -W / 2 + 6) return "r";
    return t.side;
  };
  const on = (k: number) => (level === k ? " is-on" : "");

  return (
    <FxSec name={name} id={id} eyebrow={eyebrow} title={title} lede={lede} tone={tone} more={more}>
      <div className="sy-wrap fx-body zo" ref={scene}>
        <div className="zo-scene">
          <div className="zo-stick">
            <div className="zo-stage" ref={stage} data-level={level} role="img" aria-label={`Illustration, ${L.name.toLowerCase()}. ${L.aria} The record, illustrative: records ${L.read[0].toLowerCase()}, history ${L.read[1].toLowerCase()}, institutions ${L.read[2].toLowerCase()}.`}>
              <div className="zo-cam fx-wash is-square">
                {/* 2 · the streets around the ward */}
                <div className="zo-l is-panorama" style={layer("panorama")}>
                  <Painting name="panorama" sizes="(max-width: 899px) 900px, 1900px" scale={false} />
                  <svg className="zo-ov" viewBox={`0 0 ${ART.panorama.w} ${ART.panorama.h}`} aria-hidden>
                    <g className={`zo-areas${on(1)}`}>
                      {PANO_AREAS.map(({ a, n }, i) => <ellipse key={a.key} className={`zo-area is-n${n}`} style={{ "--d": `${Math.round(panoFrom[i] * 7)}ms`, strokeWidth: 1.4 * uPano } as CSSProperties} cx={a.c[0]} cy={a.c[1]} rx={PANO_GRID.rx * 0.9} ry={PANO_GRID.ry * 0.9} />)}
                    </g>
                  </svg>
                </div>
                {/* 1 · the ward, close */}
                <div className="zo-l is-ward" style={layer("ward")}>
                  <Painting name="ward" sizes="(max-width: 899px) 820px, 1700px" scale={false} />
                  <svg className="zo-ov" viewBox={`0 0 ${ART.ward.w} ${ART.ward.h}`} aria-hidden>
                    <g className={`zo-dots${on(0)}`}>
                      {DOGS.map((d, i) => <circle key={d.id} className={`zo-dot${d === SUBJECT ? " is-subject" : ""}`} style={{ "--d": `${i * 45}ms`, "--u": uWard, strokeWidth: 2 * uWard } as CSSProperties} cx={d.at[0]} cy={d.at[1] - 4} r={11 * uWard} />)}
                    </g>
                  </svg>
                </div>
                {/* 3 and 4 · the region: the city, the river, the farms */}
                <div className="zo-l is-world" style={layer("world")}>
                  <Painting name="world" sizes="(max-width: 899px) 700px, 1400px" scale={false} />
                  <svg className="zo-ov" viewBox={`0 0 ${ART.world.w} ${ART.world.h}`} aria-hidden>
                    <g className={`zo-areas${on(2)}`}>
                      {WORLD_AREAS.map(({ a, n }, i) => <ellipse key={a.key} className={`zo-area is-n${n < 0 ? "x" : n}`} style={{ "--d": `${Math.round(worldFrom[i] * 3)}ms`, strokeWidth: 1.4 * uArea, strokeDasharray: n < 0 ? `${4 * uArea} ${4 * uArea}` : undefined } as CSSProperties} cx={a.c[0]} cy={a.c[1]} rx={WORLD_GRID.rx * 0.9} ry={WORLD_GRID.ry * 0.9} />)}
                    </g>
                    <g className={`zo-net${on(3)}`}>
                      {ROUTES.map(([a, b], i) => <path key={`${a}-${b}`} className="zo-route" pathLength={1} style={{ "--d": `${i * 110}ms`, strokeWidth: 2 * uNet } as CSSProperties} d={arc(by("world", a).base, by("world", b).base, 0.32)} />)}
                      {INSTS.map((t, i) => { const p = by("world", t.id); return p.poly
                        ? <polygon key={t.id} className="zo-inst" style={{ "--d": `${i * 90}ms`, strokeWidth: 2 * uNet } as CSSProperties} points={p.poly.map((q) => `${q[0]},${q[1]}`).join(" ")} />
                        : <ellipse key={t.id} className="zo-inst" style={{ "--d": `${i * 90}ms`, strokeWidth: 2 * uNet } as CSSProperties} cx={p.base[0]} cy={p.base[1]} rx={22 * SHEET.world.s} ry={22 * SHEET.world.s * SHEET.world.k} />; })}
                      {INSTS.map((t) => { const p = by("world", t.id); return <circle key={t.id} className="zo-node" style={{ strokeWidth: 2 * uNet } as CSSProperties} cx={p.base[0]} cy={p.base[1]} r={4.5 * uNet} />; })}
                    </g>
                  </svg>
                </div>
              </div>

              {/* names on the painting, outside its shore so they stay sharp */}
              <div className={`zo-pin is-tag${on(0)}`} style={pin("ward", SUBJECT.at)}><span>Subject 0417</span></div>
              {INSTS.map((t, i) => <div key={t.id} className={`zo-pin is-inst is-${side(t)}${on(3)}`} style={{ ...pin("world", by("world", t.id).at), "--d": `${i * 90}ms` } as CSSProperties}><span><i aria-hidden />{label(t)}</span></div>)}

              {/* the record so far */}
              <div className="zo-card">
                <p className="zo-card-h">The record<span className="sy-st is-demo">Illustrative</span></p>
                <dl>
                  {READ.map((r, j) => (
                    <div key={r}>
                      <dt>{r}</dt>
                      <dd>
                        <span className="zo-v">{LEVELS.map((l, k) => <span key={k} className={k === level ? "is-on" : undefined}>{l.read[j]}</span>)}</span>
                        <span className="zo-bar"><i style={{ width: `${L.bar[j] * 100}%` }} /></span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>

          <ol className="zo-steps">
            {LEVELS.map((l, k) => (
              <li key={l.name} className={`zo-step${k === level ? " is-on" : ""}`} aria-current={k === level ? "step" : undefined}>
                <p className="zo-step-n"><span>{String(k + 1).padStart(2, "0")}</span>{l.now ? <span className="sy-st is-live">Today</span> : <span className="sy-st is-ahead">Where this goes</span>}</p>
                <h3 className="zo-step-h">{l.name}</h3>
                <p className="zo-step-p">{l.line}</p>
                {l.key ? <Key kind={l.key} /> : null}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </FxSec>
  );
}

"use client";

/* ════════════════════════════════════════════════════════════════════
   How deployments compound: one ward, then a city, then many, then the
   institutions around them.

   One framed stage and a camera that pulls back. Each level is a layer
   drawn at the stage's own size, centred on the same point, and each sits
   inside the next exactly where the next one draws its centre: the
   painted ward is the middle cell of the city, the city is the middle of
   the region, the region is the middle of the ring. So a single number,
   the camera's level (--zo-z, 0 to 3), places every layer: layer k is
   scaled by exp(λk − c), where c is how far the camera has pulled back
   (zoomout.css).

   Where the browser has scroll timelines and motion is welcome, the
   section holds still while the page scrolls and the camera pulls back
   continuously; the four buttons scroll to their level. Everywhere else
   the buttons switch level, and the stage crossfades.

   Geometry is in stage units: 1200 units is the stage's shorter side, the
   origin is its centre. Everything here is illustrative and says so.
   ════════════════════════════════════════════════════════════════════ */

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { FxSec } from "../fx/parts";
import { Painting } from "../Painting";
import "./zoomout.css";

type P2 = [number, number];

/* ── the four levels ── */
type Level = { name: string; now: boolean; line: string; read: [string, string, string]; aria: string };
const LEVELS: Level[] = [
  {
    name: "Ward", now: true, line: "Every animal recorded where it was found, and every visit after.",
    read: ["Hundreds", "Months", "One or two"],
    aria: "Illustration. One ward, painted, with a dot on each recorded animal.",
  },
  {
    name: "City", now: true, line: "The ward becomes one area of a city, shaded by how much of it the work has reached.",
    read: ["Thousands", "A year or more", "A handful"],
    aria: "Illustration. The ward is now one round area among many across a city, each shaded by coverage. Hatched areas are not recorded yet.",
  },
  {
    name: "Cities", now: false, line: "Cities that keep the same record can be compared, and learn from each other.",
    read: ["Hundreds of thousands", "Several years", "Dozens"],
    aria: "Illustration. The city is one of several on a painted region. It is shaded; the others are grey, marked as where this goes, and joined to it by dashed lines.",
  },
  {
    name: "Network", now: false, line: "Five kinds of institution work from one record. Each opens only what its role allows.",
    read: ["Millions", "Many years", "Hundreds"],
    aria: "Illustration. The region sits inside a ring of five kinds of institution, municipal bodies, veterinary services, laboratories, research groups and public health units, each joined to the record in the middle.",
  },
];
/* the readout: each row grows along its own curve, written as the bar's length at each level */
const READ: { label: string; v: [number, number, number, number] }[] = [
  { label: "Records", v: [0.08, 0.28, 0.64, 1] },
  { label: "History", v: [0.14, 0.38, 0.7, 1] },
  { label: "Institutions", v: [0.05, 0.2, 0.55, 1] },
];
/* where each level is held, as a share of the pinned scroll (matches the keyframes in zoomout.css) */
const STOPS = [0.02, 0.35, 0.66, 0.97];
const levelAt = (p: number) => (p < 0.17 ? 0 : p < 0.51 ? 1 : p < 0.82 ? 2 : 3);

/* ── shapes: a seeded wobble round an ellipse, the way a brush leaves an edge ── */
const rand = (seed: number) => {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
const HARM = [2, 3, 4, 5, 7, 11, 13];
type Blob = { c: P2; rx: number; ry: number; h: [number, number][] };
const blob = (c: P2, rx: number, ry: number, seed: number, amp = 0.1): Blob => { const r = rand(seed); return { c, rx, ry, h: HARM.map((n) => [((r() * 2 - 1) * amp * 2) / n, r() * Math.PI * 2]) }; };
const rho = (b: Blob, a: number, upTo = 5) => 1 + b.h.reduce((s, [m, p], i) => (HARM[i] <= upTo ? s + m * Math.sin(HARM[i] * a + p) : s), 0);
/** how far a point is from the blob's centre, as a share of the way to its edge */
const reach = (b: Blob, x: number, y: number) => { const dx = (x - b.c[0]) / b.rx, dy = (y - b.c[1]) / b.ry; return Math.hypot(dx, dy) / rho(b, Math.atan2(dy, dx)); };
const f1 = (v: number) => Math.round(v * 10) / 10;
function outline(b: Blob, k = 1, n = 96) {
  const p: P2[] = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, r = rho(b, a, 13) * k; return [b.c[0] + b.rx * r * Math.cos(a), b.c[1] + b.ry * r * Math.sin(a)]; });
  const at = (i: number) => p[(i + n) % n];
  let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [a, b0, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${f1(b0[0] + (c[0] - a[0]) / 6)} ${f1(b0[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b0[0]) / 6)} ${f1(c[1] - (e[1] - b0[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`;
  }
  return `${d}Z`;
}
/** round areas packed in rows, kept to those that sit wholly inside a blob */
function pack(b: Blob, pitch: number, r: number) {
  const row = (pitch * Math.sqrt(3)) / 2, out: P2[] = [];
  const nx = Math.ceil(b.rx * 1.3 / pitch) + 1, ny = Math.ceil(b.ry * 1.3 / row) + 1;
  for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) {
    const x = b.c[0] + (i + (j & 1 ? 0.5 : 0)) * pitch, y = b.c[1] + j * row;
    const edge = Math.min(b.rx, b.ry);
    if (reach(b, x, y) <= 1 - (r * 0.7) / edge) out.push([x, y]);
  }
  return out;
}
const dots = (pts: P2[], r: number) => pts.map(([x, y]) => `M${f1(x - r)} ${f1(y)}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`).join("");

/* ── level 1: a city of round areas, shaded by coverage; the middle one is the ward ── */
const CELL = 44, PITCH = 96;
const CITY = blob([0, 0], 520, 420, 11, 0.09);
const CELLS = (() => {
  const r = rand(5);
  return pack(CITY, PITCH, CELL).map(([x, y]) => {
    const d = reach(CITY, x, y), v = 1.06 - 1.12 * d + (r() - 0.5) * 0.36;
    const n = x === 0 && y === 0 ? 5 : Math.hypot(x, y) < PITCH * 1.1 ? Math.max(3, v > 0.72 ? 4 : 3) : v > 0.72 ? 4 : v > 0.5 ? 3 : v > 0.3 ? 2 : v > 0.12 ? 1 : 0;
    return { x, y, n };
  });
})();

/* ── level 2: the city on a painted region, among others that could keep the same record ── */
const S_CITY = 5;                                  // the city is a fifth of its own size here
const REGION = [blob([0, 0], 820, 520, 3, 0.11), blob([-22, 14], 790, 494, 8, 0.12)];
/* the pigment's mottle: paper-grain noise, drawn once as an image so it costs nothing to scale */
const MOTTLE = `data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='420' height='420'><filter id='n' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.007 .011' numOctaves='3' seed='4' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .55 0 0 0 0 .43 0 0 0 0 .25 0 0 0 .9 -.36'/></filter><rect width='420' height='420' filter='url(#n)'/></svg>")}`;
const OTHERS: Blob[] = [
  blob([-430, -250], 92, 66, 31, 0.16), blob([-520, 110], 66, 50, 32, 0.16), blob([-230, 290], 80, 56, 33, 0.16), blob([250, -300], 72, 54, 34, 0.16),
  blob([500, -70], 96, 70, 35, 0.16), blob([360, 280], 66, 50, 36, 0.16), blob([-110, -340], 50, 40, 37, 0.16), blob([110, 360], 48, 36, 38, 0.16),
];
const OTHER_DOTS = dots(OTHERS.flatMap((b) => pack(b, PITCH / S_CITY, CELL / S_CITY)), f1(CELL / S_CITY));
const edgeToward = (b: Blob, to: P2, pad: number): P2 => { const a = Math.atan2((to[1] - b.c[1]) / b.ry, (to[0] - b.c[0]) / b.rx), r = rho(b, a); return [b.c[0] + (b.rx * r + pad) * Math.cos(a), b.c[1] + (b.ry * r + pad) * Math.sin(a)]; };
const HOME: Blob = { ...CITY, rx: CITY.rx / S_CITY, ry: CITY.ry / S_CITY };
const LINKS: [Blob, Blob][] = [[HOME, OTHERS[0]], [HOME, OTHERS[2]], [HOME, OTHERS[3]], [HOME, OTHERS[4]], [HOME, OTHERS[5]], [OTHERS[0], OTHERS[6]], [OTHERS[1], OTHERS[2]], [OTHERS[4], OTHERS[5]], [OTHERS[3], OTHERS[6]], [OTHERS[2], OTHERS[7]]];
const link = ([a, b]: [Blob, Blob]) => {
  const p = edgeToward(a, b.c, 14), q = edgeToward(b, a.c, 14), m: P2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const n: P2 = [-(q[1] - p[1]) * 0.12, (q[0] - p[0]) * 0.12];
  return `M${f1(p[0])} ${f1(p[1])}Q${f1(m[0] + n[0])} ${f1(m[1] + n[1])} ${f1(q[0])} ${f1(q[1])}`;
};

/* ── level 3: five kinds of institution round the record ── */
const S_REGION = 3.6;
const RING = 430;
const KINDS = ["Municipal bodies", "Veterinary services", "Laboratories", "Research groups", "Public health units"];
const KIND_AT: P2[] = KINDS.map((_, i) => { const a = ((-90 + i * 72) * Math.PI) / 180; return [f1(RING * Math.cos(a)), f1(RING * Math.sin(a))]; });
const CORE: Blob = { ...REGION[0], rx: REGION[0].rx / S_REGION, ry: REGION[0].ry / S_REGION };

/* ── level 0: the painted ward, and a few of the animals on its record ── */
const WARD_FOCUS: P2 = [1128, 850];               // the painting's own pixels, set at the stage's centre
const WARD_K = 1.5;                                // stage units per painting pixel
const WARD_DOGS: P2[] = [[1112.5, 774.6], [1049, 777.2], [1162.8, 766.9], [1250.7, 759.7], [1437.8, 963], [1334.2, 1241.3], [869.5, 942.8], [864, 995.9], [1356.3, 594.5]];
const toStage = ([x, y]: P2): P2 => [f1((x - WARD_FOCUS[0]) * WARD_K), f1((y - WARD_FOCUS[1]) * WARD_K)];

const at = ([x, y]: P2) => ({ "--x": x, "--y": y }) as CSSProperties;
const VB = "-600 -600 1200 1200";

function Stage({ level }: { level: number }) {
  return (
    <div className="zo-stage" role="img" aria-label={LEVELS[level].aria} data-level={level}>
      {/* 3 · the network: drawn first, so it sits furthest back */}
      <div className="zo-l is-3">
        <svg viewBox={VB} preserveAspectRatio="xMidYMid meet" aria-hidden focusable="false">
          <circle className="zo-ring" r={RING} />
          {KIND_AT.map((p, i) => { const q = edgeToward(CORE, p, 16), e: P2 = [p[0] * (1 - 34 / RING), p[1] * (1 - 34 / RING)]; return <path key={i} className="zo-spoke" d={`M${f1(q[0])} ${f1(q[1])}L${f1(e[0])} ${f1(e[1])}`} />; })}
        </svg>
      </div>

      {/* 2 · the region, and the other cities on it */}
      <div className="zo-l is-2">
        <svg viewBox={VB} preserveAspectRatio="xMidYMid meet" aria-hidden focusable="false">
          <defs><pattern id="zo-mottle" patternUnits="userSpaceOnUse" width="420" height="420"><image href={MOTTLE} width="420" height="420" /></pattern></defs>
          {REGION.map((b, i) => <path key={i} className={`zo-wash is-${i}`} d={outline(b)} />)}
          <path className="zo-wash is-m" d={outline(REGION[0])} />
          {LINKS.map((l, i) => <path key={i} className="zo-link" d={link(l)} />)}
          <path className="zo-other" d={OTHER_DOTS} />
        </svg>
        <span className="zo-note is-2" style={at([0, HOME.ry + 34])}>This city</span>
      </div>

      {/* 1 · the city */}
      <div className="zo-l is-1">
        <svg viewBox={VB} preserveAspectRatio="xMidYMid meet" aria-hidden focusable="false">
          <defs>
            <pattern id="zo-hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="9" height="9" fill="#f6f1e4" /><line x1="0" y1="0" x2="0" y2="9" stroke="#11243f" strokeWidth="2.2" opacity="0.34" /></pattern>
          </defs>
          <path className="zo-limit" d={outline({ ...CITY, rx: CITY.rx + 46, ry: CITY.ry + 46 })} />
          {CELLS.map((c) => <circle key={`${c.x}-${c.y}`} className={`zo-cell is-n${c.n}`} cx={f1(c.x)} cy={f1(c.y)} r={CELL} style={c.n === 0 ? { fill: "url(#zo-hatch)" } : undefined} />)}
          <circle className="zo-here" r={CELL + 9} />
        </svg>
        <span className="zo-note is-1" style={at([0, -CELL - 36])}>This ward</span>
      </div>

      {/* 0 · the ward, painted */}
      <div className="zo-l is-0">
        <div className="zo-ward"><Painting name="ward" sizes="(max-width: 760px) 300vw, 1850px" scale={false} /></div>
        {WARD_DOGS.map((d, i) => <span key={i} className="zo-dog" style={at(toStage(d))} />)}
        <span className="zo-tag" style={at(toStage(WARD_DOGS[2]))}>Subject 0417</span>
      </div>

      {/* 3 again · the institutions' names ride with the ring, above everything they surround */}
      <div className="zo-l is-3">
        <ul className="zo-kinds">{KINDS.map((k, i) => <li key={k} className={`zo-kind is-${i}`} style={at(KIND_AT[i])}><i />{k}</li>)}</ul>
        <span className="zo-note is-3" style={at([0, CORE.ry + 40])}>One record</span>
      </div>

      {/* what is fixed to the frame, not the ground */}
      <span className="sy-st is-demo zo-illus">Illustrative</span>
      <div className="zo-legend" data-level={level}>
        <p className="is-0"><i className="zo-key-dog" />Recorded animal</p>
        <p className="is-1"><span className="zo-key-ramp"><i /><i /><i /><i /></span>Coverage, low to high<i className="zo-key-hatch" />Not recorded</p>
        <p className="is-2"><i className="zo-key-home" />Today<i className="zo-key-other" />Where this goes</p>
        <p className="is-3"><i className="zo-key-kind" />Kind of institution</p>
      </div>
    </div>
  );
}

const Now = ({ l }: { l: Level }) => <>
  <p className="zo-now-h"><b>{l.name}</b><span className={`sy-st ${l.now ? "is-live" : "is-ahead"}`}>{l.now ? "Today" : "Where this goes"}</span></p>
  <p className="zo-now-p">{l.line}</p>
</>;

/** Whether the camera follows the page: scroll timelines, the maths the camera needs, and motion welcome. Mirrors the @supports and @media in zoomout.css. */
function useCamera() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setOn(!mq.matches && CSS.supports("animation-timeline: view()") && CSS.supports("scale: exp(1)"));
    read();
    mq.addEventListener("change", read);
    return () => mq.removeEventListener("change", read);
  }, []);
  return on;
}

export function ZoomOut({
  name = "How it compounds", eyebrow = "How it compounds", title = "Every deployment makes the next one smarter.",
  lede = "One ward becomes a city, then many. The record deepens with every visit, and the intelligence compounds.", tone, id = "zoom-out", more,
}: { name?: string; eyebrow?: ReactNode; title?: ReactNode; lede?: ReactNode; tone?: "tint" | "deep"; id?: string; more?: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [level, setLevel] = useState(0);
  const camera = useCamera();

  /* with the camera on, the level shown in the controls is read from the scroll */
  useEffect(() => {
    const el = track.current;
    if (!camera || !el) return;
    let raf = 0, live = false;
    const read = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), span = r.height - window.innerHeight;
      setLevel(levelAt(span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0));
    };
    const on = () => { if (live && !raf) raf = window.requestAnimationFrame(read); };
    const io = new IntersectionObserver(([e]) => { live = e.isIntersecting; on(); });
    io.observe(el);
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    read();
    return () => { io.disconnect(); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); if (raf) window.cancelAnimationFrame(raf); };
  }, [camera]);

  const go = (k: number) => {
    const el = track.current;
    if (!el) return;
    if (camera) {
      const top = el.getBoundingClientRect().top + window.scrollY, span = el.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + STOPS[k] * span, behavior: "smooth" });
      return;
    }
    if (k === level) return;
    const doc = document as Document & { startViewTransition?: (update: () => void) => { finished: Promise<void> } };
    if (!doc.startViewTransition) { setLevel(k); return; }
    el.classList.add("is-fading");
    doc.startViewTransition(() => flushSync(() => setLevel(k))).finished.finally(() => el.classList.remove("is-fading"));
  };

  const L = LEVELS[level];
  return (
    <FxSec name={name} id={id} eyebrow={eyebrow} title={title} lede={lede} tone={tone} more={more}>
      <div ref={track} className="zo" style={{ "--zo-z": level } as CSSProperties}>
        <div className="zo-pin">
          <div className="sy-wrap zo-grid">
            <div className="zo-view"><Stage level={level} /></div>
            <div className="zo-panel">
              <div className="zo-steps">
                {[0, 2].map((g) => (
                  <div key={g} className={`zo-group${g ? " is-ahead" : ""}`} role="group" aria-labelledby={`${id}-g${g}`}>
                    <p id={`${id}-g${g}`} className="zo-group-h">{g ? "Where this goes" : "Today"}</p>
                    {[g, g + 1].map((k) => (
                      <button key={k} type="button" className="zo-step" aria-pressed={level === k} onClick={() => go(k)}>
                        <b>{String(k + 1).padStart(2, "0")}</b>{LEVELS[k].name}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
              {/* every level's words are laid in the same place, unseen, so the panel keeps one height while the camera moves */}
              <div className="zo-now zo-stack">
                {LEVELS.map((l) => <div key={l.name} className="zo-size" aria-hidden><Now l={l} /></div>)}
                <div aria-live="polite"><Now l={L} /></div>
              </div>
              <div className="zo-read">
                <p className="zo-read-h">What the record holds<span className="sy-st is-demo">Illustrative</span></p>
                <dl>
                  {READ.map((r, i) => (
                    <div key={r.label} style={{ "--v0": r.v[0], "--v1": r.v[1], "--v2": r.v[2], "--v3": r.v[3] } as CSSProperties}>
                      <dt>{r.label}</dt>
                      <dd>
                        <span className="zo-stack">{LEVELS.map((l) => <span key={l.name} className="zo-size" aria-hidden>{l.read[i]}</span>)}<span>{L.read[i]}</span></span>
                        <i className="zo-bar" aria-hidden><i /></i>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
    </FxSec>
  );
}

/* ════════════════════════════════════════════════════════════════════
   What Junewell builds: fragmented data in, intelligence out.

   One drawing read in the direction the work runs. Loose papers of the
   kind an institution already keeps (a spreadsheet corner, a handwritten
   register, a phone capture, a lab slip, a database table, a PDF, a map
   sheet) each give up one cell or line. The threads meet in a small graph
   of typed things and one subject's history, and from there land on the
   place itself: the painted ward, with its round areas shaded by the
   animals counted in each, one area lit, and the action somebody is
   assigned there.

   The same parts are laid out twice: across the page on a wide screen,
   and down it on a phone, with the threads running downward. Where the
   browser has scroll timelines the threads draw as the section crosses
   the screen (weave.css); everywhere else the drawing is simply finished.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { FxSec } from "../fx/parts";
import { Painting } from "../Painting";
import { ART } from "../art";
import wardJson from "../art/ward.json";
import { lattice, type Man } from "../geo";
import { platform, type PlatformId } from "../platforms";
import "./weave.css";

type P2 = [number, number];
type Place = [x: number, y: number, rot: number];
type FragId = "sheet" | "register" | "phone" | "slip" | "db" | "pdf" | "map";
type NodeId = "subject" | "place" | "event" | "sample" | "inst";

/* ── the papers, each drawn in its own coordinates; `out` is the cell or line a thread leaves from ── */
const Paper = ({ w, h, d }: { w: number; h: number; d?: string }) => d
  ? <><path className="wv-shade" d={d} transform="translate(2 3)" /><path className="wv-paper" d={d} /></>
  : <><rect className="wv-shade" x="2" y="3" width={w} height={h} rx="2.5" /><rect className="wv-paper" width={w} height={h} rx="2.5" /></>;
const Bar = ({ x, y, w }: { x: number; y: number; w: number }) => <rect className="wv-bar" x={x} y={y - 2.5} width={w} height="5" rx="2.5" />;

const FRAGS: Record<FragId, { out: P2; down: P2; draw: ReactNode }> = {
  /* a spreadsheet's top-left corner, torn off along the right and the bottom */
  sheet: {
    out: [86, 48], down: [54, 58],
    draw: <>
      <text className="wv-t is-cap" x="0" y="-8">Herd register</text>
      <Paper w={150} h={98} d="M0 0 H150 L146 14 L150 27 L145 41 L150 55 L146 70 L150 84 L147 98 L132 95 L118 98 L103 95 L88 98 L74 95 L59 98 L44 95 L30 98 L15 95 L0 98 Z" />
      <path className="wv-head" d="M0.6 0.6 H149.4 L146.6 14 L148 18 H0.6 Z" />
      <path className="wv-rule" d="M22 0 V95 M86 0 V95 M0 18 H148 M0 38 H146 M0 58 H149 M0 78 H148" />
      <text className="wv-m is-dim" x="54" y="13.5" textAnchor="middle">A</text>
      <text className="wv-m is-dim" x="116" y="13.5" textAnchor="middle">B</text>
      {[1, 2, 3].map((n) => <text key={n} className="wv-m is-dim" x="11" y={n * 20 + 12.5} textAnchor="middle">{n}</text>)}
      <Bar x={30} y={28} w={36} /><Bar x={94} y={28} w={40} />
      <Bar x={94} y={48} w={28} />
      <Bar x={30} y={68} w={44} /><Bar x={94} y={68} w={34} />
      <Bar x={30} y={87} w={30} />
      <rect className="wv-hit" x="22" y="38" width="64" height="20" />
      <text className="wv-m is-hit" x="54" y="52.5" textAnchor="middle">Tag 0417</text>
    </>,
  },
  /* a ruled register page, written by hand */
  register: {
    out: [128, 62], down: [76, 67],
    draw: <>
      <Paper w={138} h={108} />
      <path className="wv-rule" d="M0 30 H138 M0 49 H138 M0 68 H138 M0 87 H138" />
      <path className="wv-margin" d="M20 0 V108" />
      <text className="wv-s is-title" x="27" y="21">Vaccine register</text>
      <path className="wv-hand" d="M27 43 q5 -6 9 0 t9 0 t8 -1 M62 43 q4 -5 8 0 t9 -1 M92 43 q5 -6 10 0 t10 0 t8 -1" />
      <rect className="wv-hit" x="24" y="51" width="106" height="16" rx="2" />
      <text className="wv-s is-hit" x="27" y="63.5">14 · F · 02/09</text>
      <path className="wv-hand" d="M27 81 q5 -6 9 0 t9 0 M56 81 q4 -5 8 0 t9 -1 t8 0 M98 81 q5 -6 10 0 t10 0" />
      <path className="wv-hand" d="M27 100 q5 -6 9 0 t9 0 t8 -1 M66 100 q4 -5 8 0 t9 -1" />
    </>,
  },
  /* a phone, mid-capture: a photograph, a pin, two lines */
  phone: {
    out: [50, 77], down: [19, 77],
    draw: <>
      <rect className="wv-shade" x="2" y="3" width="64" height="116" rx="10" />
      <rect className="wv-phone" width="64" height="116" rx="10" />
      <rect className="wv-photo" x="6" y="12" width="52" height="46" rx="3" />
      <path className="wv-photo-hill" d="M6 50 L22 34 L33 45 L43 30 L58 47 V55 a3 3 0 0 1 -3 3 H9 a3 3 0 0 1 -3 -3 Z" />
      <circle className="wv-photo-sun" cx="46" cy="22" r="4.5" />
      <rect className="wv-hit" x="6" y="67" width="52" height="20" rx="3" />
      <path className="wv-pin" d="M19 71 a5.5 5.5 0 0 1 5.5 5.5 c0 4 -5.5 8.5 -5.5 8.5 s-5.5 -4.5 -5.5 -8.5 a5.5 5.5 0 0 1 5.5 -5.5 Z" />
      <Bar x={30} y={77} w={22} />
      <Bar x={10} y={97} w={34} />
      <rect className="wv-bar" x="24" y="5" width="16" height="3" rx="1.5" />
      <text className="wv-t is-cap" x="32" y="134" textAnchor="middle">Field capture</text>
    </>,
  },
  /* a laboratory slip, perforated along the top */
  slip: {
    out: [112, 43], down: [60, 50],
    draw: <>
      <Paper w={124} h={72} />
      <path className="wv-perf" d="M0 8 H124" />
      <text className="wv-t is-cap" x="10" y="27">Lab result</text>
      <rect className="wv-hit" x="6" y="34" width="108" height="18" rx="2" />
      <text className="wv-m is-hit" x="10" y="47.5">Sample 2291</text>
      <rect className="wv-box" x="10" y="57" width="8" height="8" /><Bar x={24} y={61} w={30} /><rect className="wv-box is-on" x="64" y="57" width="8" height="8" /><Bar x={78} y={61} w={24} />
    </>,
  },
  /* a database table */
  db: {
    out: [0, 53], down: [52, 62],
    draw: <>
      <text className="wv-t is-cap" x="0" y="-8">Hospital line list</text>
      <Paper w={146} h={86} />
      <path className="wv-dbhead" d="M0.6 3 a2.4 2.4 0 0 1 2.4 -2.4 H143 a2.4 2.4 0 0 1 2.4 2.4 V24 H0.6 Z" />
      <path className="wv-cyl" d="M9 8 a6 2.4 0 0 1 12 0 v9 a6 2.4 0 0 1 -12 0 Z M9 8 a6 2.4 0 0 0 12 0 M9 12.5 a6 2.4 0 0 0 12 0" />
      <text className="wv-m is-on-ink" x="28" y="17">line_list</text>
      <path className="wv-rule" d="M0 44 H146 M0 64 H146 M48 24 V86 M100 24 V86" />
      <Bar x={8} y={34} w={28} /><Bar x={56} y={34} w={34} /><Bar x={108} y={34} w={24} />
      <rect className="wv-hit" x="0.6" y="44" width="144.8" height="20" />
      <rect className="wv-bar is-hit" x="8" y="51.5" width="30" height="5" rx="2.5" /><rect className="wv-bar is-hit" x="56" y="51.5" width="26" height="5" rx="2.5" /><rect className="wv-bar is-hit" x="108" y="51.5" width="28" height="5" rx="2.5" />
      <Bar x={8} y={75} w={24} /><Bar x={56} y={75} w={36} /><Bar x={108} y={75} w={20} />
    </>,
  },
  /* a PDF, one corner folded */
  pdf: {
    out: [78, 55], down: [44, 60],
    draw: <>
      <Paper w={88} h={110} d="M2.5 0 H68 L88 20 V107.5 a2.5 2.5 0 0 1 -2.5 2.5 H2.5 a2.5 2.5 0 0 1 -2.5 -2.5 V2.5 a2.5 2.5 0 0 1 2.5 -2.5 Z" />
      <path className="wv-fold" d="M68 0 V17 a3 3 0 0 0 3 3 H88 Z" />
      <rect className="wv-bar is-strong" x="10" y="14" width="42" height="6" rx="3" />
      <Bar x={10} y={34} w={66} /><Bar x={10} y={44} w={58} />
      <rect className="wv-hit" x="6" y="49" width="74" height="12" rx="2" />
      <rect className="wv-bar is-hit" x="10" y="52.5" width="62" height="5" rx="2.5" />
      <Bar x={10} y={66} w={66} /><Bar x={10} y={76} w={40} />
      <rect className="wv-pdftag" x="8" y="86" width="36" height="17" rx="2" />
      <text className="wv-m is-on-flame" x="26" y="98.5" textAnchor="middle">PDF</text>
    </>,
  },
  /* a folded map sheet with one place marked */
  map: {
    out: [70, 30], down: [70, 42],
    draw: <>
      <Paper w={118} h={90} />
      <path className="wv-map-land" d="M0.6 58 C22 44 34 70 58 56 S96 30 117.4 44 V87 a2.4 2.4 0 0 1 -2.4 2.4 H3 a2.4 2.4 0 0 1 -2.4 -2.4 Z" />
      <path className="wv-map-water" d="M0 26 C20 18 30 34 50 26 S84 8 118 16" />
      <path className="wv-contour" d="M14 76 C30 62 44 80 62 70 S96 52 110 60 M26 86 C40 74 56 88 74 80" />
      <path className="wv-crease" d="M39.3 0 V90 M78.6 0 V90" />
      <circle className="wv-hit is-ring" cx="70" cy="42" r="12" />
      <path className="wv-pin" d="M70 26 a7 7 0 0 1 7 7 c0 5 -7 11 -7 11 s-7 -6 -7 -11 a7 7 0 0 1 7 -7 Z" />
      <circle className="wv-pin-eye" cx="70" cy="33" r="2.4" />
      <text className="wv-t is-cap" x="59" y="106" textAnchor="middle">Map sheet</text>
    </>,
  },
};

/* ── the connected side: typed things, how they relate, and one subject over time ── */
const NODES: Record<NodeId, { label: string; w: number; h: number }> = {
  subject: { label: "Subject", w: 104, h: 46 },
  place: { label: "Place", w: 78, h: 30 },
  event: { label: "Event", w: 80, h: 30 },
  sample: { label: "Sample", w: 88, h: 30 },
  inst: { label: "Institution", w: 110, h: 30 },
};
const GLYPH: Record<NodeId, ReactNode> = {
  subject: null,
  place: <path d="M0 -6 a4.6 4.6 0 0 1 4.6 4.6 c0 3.4 -4.6 7.4 -4.6 7.4 s-4.6 -4 -4.6 -7.4 a4.6 4.6 0 0 1 4.6 -4.6 Z" />,
  event: <rect x="-4.6" y="-4.6" width="9.2" height="9.2" transform="rotate(45)" />,
  sample: <circle r="5" />,
  inst: <rect x="-5" y="-5" width="10" height="10" rx="1.5" />,
};
const EDGES: { a: NodeId; b: NodeId; label: string }[] = [
  { a: "subject", b: "place", label: "found in" },
  { a: "subject", b: "event", label: "received" },
  { a: "subject", b: "sample", label: "sampled" },
  { a: "sample", b: "inst", label: "tested by" },
  { a: "event", b: "inst", label: "given by" },
];
const THREADS: [FragId, NodeId][] = [["sheet", "subject"], ["register", "event"], ["phone", "place"], ["slip", "sample"], ["db", "subject"], ["pdf", "inst"], ["map", "place"]];
const HISTORY: { t: string; d: string; open?: boolean }[] = [
  { t: "Registered", d: "Mar 2025" }, { t: "Vaccinated", d: "Sep 2025" }, { t: "Sampled", d: "Jan 2026" }, { t: "Visit due", d: "Sep 2026", open: true },
];

/* the place: the painted ward, in round areas packed as the product packs them. Each is shaded by the
   dogs painted inside it, counted from the painting's own manifest; the lit one holds the most. */
const WARD = wardJson as unknown as Man & { animals: { kind: string; tag?: string; map: number[] }[] };
const GRID = lattice(WARD, WARD.animals.filter((a) => a.kind === "dog"), 11, [-6, -14]);
const CELLS = GRID.cover(() => true, 8);
const LIT_CELL = CELLS.reduce((a, b) => (b.n > a.n ? b : a));
const unsurveyed = (a: (typeof CELLS)[number]) => a.map[0] > 26 && a.map[1] < -30;

/* ── two arrangements of the same parts ── */
type Lay = {
  id: string; w: number; h: number; down: boolean;
  frag: Record<FragId, Place>;
  node: Record<NodeId, P2>;
  bend: P2;                                   // where the one curved relation passes
  hist: [x: number, y: number, w: number];
  place: [x: number, y: number, w: number, h: number];   // where the painting sits in the drawing
  crop: [x: number, y: number, w: number];                // the part of the ward it shows, in the painting's pixels
  wash: "tall" | "square"; key: P2; act: [x: number, y: number, w: number];
};
const WIDE: Lay = {
  id: "w", w: 1200, h: 560, down: false,
  frag: { sheet: [8, 40, -4], register: [200, 10, 5], phone: [148, 168, -7], slip: [6, 196, 3], db: [226, 196, -3], pdf: [40, 340, -6], map: [196, 360, 6] },
  node: { event: [650, 46], place: [490, 118], subject: [612, 202], sample: [484, 286], inst: [668, 356] },
  bend: [772, 204],
  hist: [436, 438, 336],
  place: [800, 8, 400, 500], crop: [690, 330, 900], wash: "tall", key: [836, 536], act: [1012, 296, 184],
};
const TALL: Lay = {
  id: "t", w: 360, h: 1342, down: true,
  frag: { sheet: [10, 62, -4], register: [208, 44, 5], slip: [8, 190, 3], db: [204, 196, -3], map: [14, 296, -4], phone: [150, 290, 4], pdf: [256, 300, 5] },
  node: { place: [96, 540], event: [268, 546], subject: [180, 634], sample: [78, 728], inst: [264, 738] },
  bend: [338, 640],
  hist: [18, 806, 324],
  place: [0, 966, 360, 360], crop: [680, 420, 900], wash: "square", key: [20, 950], act: [128, 1214, 216],
};

const rot = ([x, y, r]: Place, [ax, ay]: P2): P2 => { const t = (r * Math.PI) / 180; return [x + ax * Math.cos(t) - ay * Math.sin(t), y + ax * Math.sin(t) + ay * Math.cos(t)]; };
const n1 = (v: number) => Math.round(v * 10) / 10;
/* a thread: leaves and arrives along the direction of travel */
const thread = (a: P2, b: P2, down: boolean, k = 0.5) => down
  ? `M${n1(a[0])} ${n1(a[1])} C${n1(a[0])} ${n1(a[1] + (b[1] - a[1]) * k)} ${n1(b[0])} ${n1(b[1] - (b[1] - a[1]) * k)} ${n1(b[0])} ${n1(b[1])}`
  : `M${n1(a[0])} ${n1(a[1])} C${n1(a[0] + (b[0] - a[0]) * k)} ${n1(a[1])} ${n1(b[0] - (b[0] - a[0]) * k)} ${n1(b[1])} ${n1(b[0])} ${n1(b[1])}`;

function Drawing({ L }: { L: Lay }) {
  const edgeIn = (id: NodeId, i: number, of: number): P2 => {            // where the i-th of `of` threads meets a node
    const [cx, cy] = L.node[id], { w, h } = NODES[id], off = of > 1 ? (i - (of - 1) / 2) : 0;
    return L.down ? [cx + off * 16, cy - h / 2] : [cx - w / 2, cy + off * 9];
  };
  const edgeOut = (id: NodeId, dy = 0): P2 => { const [cx, cy] = L.node[id], { w, h } = NODES[id]; return L.down ? [cx + dy, cy + h / 2] : [cx + w / 2, cy + dy]; };
  const seen: Partial<Record<NodeId, number>> = {};
  const count = (id: NodeId) => THREADS.filter((t) => t[1] === id).length;
  const [bx, by, bw] = L.place, [cx0, cy0, cw] = L.crop, k = bw / cw;
  const onPlace = (p: number[]): P2 => [n1(bx + (p[0] - cx0) * k), n1(by + (p[1] - cy0) * k)];
  const rx = n1(GRID.rx * k * 0.92), ry = n1(GRID.ry * k * 0.92);
  const cells = CELLS.filter((a) => { const [x, y] = onPlace(a.c); return x > bx + rx * 0.7 && x < bx + bw - rx * 0.7 && y > by + ry * 1.4 && y < by + L.place[3] - ry * 1.4; });
  const lit = onPlace(LIT_CELL.c);
  const [ax, ay, aw] = L.act, ah = 112;
  const [hx, hy, hw] = L.hist, step = hw / HISTORY.length;
  const sub = L.node.subject;

  const ph = L.place[3], placeBox = { left: `${(bx / L.w) * 100}%`, top: `${(by / L.h) * 100}%`, width: `${(bw / L.w) * 100}%`, height: `${(ph / L.h) * 100}%`,
    "--pw": `${(ART.ward.w / cw) * 100}%`, "--pl": `${(-cx0 / cw) * 100}%`, "--pt": `${(-cy0 / (cw * ph / bw)) * 100}%` } as CSSProperties;

  return (
    <div className={`wv-lay is-${L.id}`}>
    {/* the painted ward, under the drawing: it dries out into the paper, and the areas and the card are drawn over it */}
    <div className={`wv-place fx-wash is-${L.wash}`} style={placeBox}><Painting name="ward" sizes={L.down ? "(max-width: 600px) 1100px, 1400px" : "1300px"} scale={false} /></div>
    <svg className={`wv-svg is-${L.id}`} viewBox={`0 0 ${L.w} ${L.h}`} role="img"
      aria-label="Illustration. Seven kinds of source, a spreadsheet, a handwritten register, a phone capture, a lab slip, a database table, a PDF and a map sheet, each give one line to a connected graph of a subject, a place, an event, a sample and an institution, with the subject's history underneath. From the graph the threads land on a painted ward, divided into round areas shaded by the animals recorded in each, with the busiest area lit and an action card on it: team assigned, Ward 14, evidence required.">
      <defs>
        <pattern id={`wv-hatch-${L.id}`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><line x1="0" y1="0" x2="0" y2="5" stroke="#11243f" strokeWidth="1.3" opacity="0.42" /></pattern>
      </defs>

      {/* 1 · the papers */}
      <g className="wv-frags">
        {(Object.keys(L.frag) as FragId[]).map((id, i) => { const [x, y, r] = L.frag[id]; return <g key={id} className={`wv-frag is-${id}`} style={{ "--i": i } as CSSProperties} transform={`translate(${x} ${y}) rotate(${r})`}>{FRAGS[id].draw}</g>; })}
      </g>

      {/* 2 · relations, then the threads that feed them, then the things themselves */}
      <g className="wv-edges">
        {EDGES.map((e) => {
          const a = L.node[e.a], b = L.node[e.b], curved = e.a === "event" && e.b === "inst";
          const t = L.down ? 0.5 : 0.3, mid: P2 = curved ? [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * L.bend[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * L.bend[1] + t * t * b[1]] : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          return <g key={e.label}>
            <path className="wv-edge" pathLength={1} d={curved ? `M${a[0]} ${a[1]} Q${L.bend[0]} ${L.bend[1]} ${b[0]} ${b[1]}` : `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} />
            <text className="wv-t is-rel" x={mid[0]} y={mid[1] + 4} textAnchor="middle">{e.label}</text>
          </g>;
        })}
      </g>
      <g className="wv-threads is-a">
        {THREADS.map(([f, n]) => { const i = seen[n] ?? 0; seen[n] = i + 1; const from = rot(L.frag[f], L.down ? FRAGS[f].down : FRAGS[f].out); return <g key={f}><path className="wv-th" pathLength={1} d={thread(from, edgeIn(n, i, count(n)), L.down, L.down ? 0.5 : 0.46)} /><circle className="wv-th-end" cx={n1(from[0])} cy={n1(from[1])} r="2.6" /></g>; })}
      </g>
      <g className="wv-nodes">
        {(Object.keys(NODES) as NodeId[]).map((id, i) => { const [x, y] = L.node[id], { w, h, label } = NODES[id]; return (
          <g key={id} className={`wv-node is-${id}`} style={{ "--i": i } as CSSProperties} transform={`translate(${x} ${y})`}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} />
            {id === "subject"
              ? <><text className="wv-t is-node" x="0" y="-2" textAnchor="middle">{label}</text><text className="wv-m is-node" x="0" y="14" textAnchor="middle">0417</text></>
              : <><g className="wv-glyph" transform={`translate(${-w / 2 + 17} 0)`}>{GLYPH[id]}</g><text className="wv-t is-node" x={-w / 2 + 30} y="4.5">{label}</text></>}
          </g>
        ); })}
      </g>

      {/* one subject, over time */}
      <g className="wv-hist">
        <path className="wv-hist-drop" pathLength={1} d={L.down ? `M${sub[0]} ${sub[1] + 23} V${hy + 14}` : `M${sub[0] - 30} ${sub[1] + 23} C${sub[0] - 30} ${hy - 40} ${hx + 8} ${hy - 60} ${hx + 8} ${hy + 30}`} />
        <text className="wv-t is-cap" x={hx} y={L.down ? hy + 30 : hy + 6}>Subject 0417, over time</text>
        <path className="wv-hist-line" pathLength={1} d={`M${hx + 8} ${hy + 50} H${hx + hw - step / 2 + 8}`} />
        {HISTORY.map((e, i) => <g key={e.t} className="wv-hist-ev" style={{ "--i": i } as CSSProperties} transform={`translate(${hx + 8 + step * i} ${hy + 50})`}>
          <circle className={e.open ? "is-open" : undefined} r="5" />
          <text className="wv-t is-ev" x="-5" y="23">{e.t}</text>
          <text className="wv-m is-dim" x="-5" y="39">{e.d}</text>
        </g>)}
      </g>

      {/* 3 · what it becomes: the place itself, read by area, and an action there */}
      <g className="wv-threads is-b">
        <path className="wv-th" pathLength={1} d={thread(L.down ? [hx + hw * 0.3, hy + 98] : edgeOut("subject"), L.down ? [lit[0] - 10, lit[1] - ry] : [lit[0] - rx, lit[1] + 6], L.down, 0.5)} />
        <path className="wv-th" pathLength={1} d={thread(L.down ? [hx + hw * 0.72, hy + 98] : edgeOut("inst"), L.down ? [ax + aw * 0.74, ay] : [ax, ay + ah * 0.6], L.down, 0.5)} />
        {L.down ? null : <path className="wv-th" pathLength={1} d={thread([hx + hw - step / 2 + 14, hy + 50], [ax, ay + ah * 0.8], false, 0.5)} />}
      </g>
      <g className="wv-out is-areas">
        {cells.map((a) => { const [x, y] = onPlace(a.c); const cls = a === LIT_CELL ? "is-lit" : unsurveyed(a) ? "is-none" : `is-n${Math.min(a.n, 2)}`; return <ellipse key={a.key} className={`wv-area ${cls}`} style={cls === "is-none" ? { fill: `url(#wv-hatch-${L.id})` } : undefined} cx={x} cy={y} rx={rx} ry={ry} />; })}
        <ellipse className="wv-area-ring" cx={lit[0]} cy={lit[1]} rx={rx + 5} ry={ry + 5} />
      </g>
      <g className="wv-mapkey" transform={`translate(${L.key[0]} ${L.key[1]})`}>
        <ellipse className="wv-area is-lit" cx="7" cy="-4.5" rx="8" ry="5" /><text className="wv-t is-key" x="21" y="0">Most animals recorded</text>
        <g transform={L.down ? "translate(170 0)" : "translate(176 0)"}>
          <ellipse className="wv-area is-none" style={{ fill: `url(#wv-hatch-${L.id})` }} cx="7" cy="-4.5" rx="8" ry="5" /><text className="wv-t is-key" x="21" y="0">Not surveyed</text>
        </g>
      </g>
      <g className="wv-threads is-c">
        <path className="wv-th" pathLength={1} d={L.down ? thread([lit[0] + rx * 0.5, lit[1] + ry * 0.8], [ax + aw * 0.3, ay], true, 0.5) : thread([lit[0] + rx, lit[1]], [ax + aw * 0.36, ay], true, 0.55)} />
      </g>
      <g className="wv-out is-act" transform={`translate(${ax} ${ay})`}>
        <rect className="wv-shade" x="2" y="4" width={aw} height={ah} rx="6" />
        <rect className="wv-act-card" width={aw} height={ah} rx="6" />
        <path className="wv-act-top" d={`M0 6 a6 6 0 0 1 6 -6 H${aw - 6} a6 6 0 0 1 6 6 V8 H0 Z`} />
        <text className="wv-t is-act" x="14" y="36">Team assigned</text>
        <text className="wv-t is-ev" x="14" y="57">Ward 14</text>
        <rect className="wv-chip" x="13" y="72" width={aw - 26} height="26" rx="13" />
        <path className="wv-chip-mark" d="M25 85 l4 4 l7 -8" />
        <text className="wv-t is-chip" x="42" y="89.5">Evidence required</text>
        {L.down ? <g className="wv-crew" transform={`translate(${aw - 62} 26)`}>{[0, 1, 2].map((i) => <circle key={i} cx={i * 17} cy="8" r="10" />)}</g> : null}
      </g>
    </svg>
    </div>
  );
}

const KEY: { id: PlatformId; does: string; zone: string }[] = [
  { id: "sangam", does: "Connect", zone: "a" },
  { id: "drishti", does: "Discover", zone: "b" },
  { id: "chakra", does: "Operationalise", zone: "c" },
  { id: "kaju", does: "Intelligence across everything", zone: "k" },
];

export function Weave({
  name = "What Junewell builds", eyebrow = "What Junewell builds", title = "Fragmented data in. Intelligence out.",
  lede = "Junewell connects what institutions already keep, finds what it means, and turns it into action.", tone, id = "weave", more,
}: { name?: string; eyebrow?: ReactNode; title?: ReactNode; lede?: ReactNode; tone?: "tint" | "deep"; id?: string; more?: ReactNode }) {
  return (
    <FxSec name={name} id={id} eyebrow={eyebrow} title={title} lede={lede} tone={tone} more={more}>
      <div className="sy-wrap fx-body wv">
        <div className="wv-fig">
          <span className="sy-st is-demo wv-demo">Demo data</span>
          <Drawing L={WIDE} />
          <Drawing L={TALL} />
          <ul className="wv-key" aria-label="The platform behind each stage">
            {KEY.map((k) => { const p = platform(k.id); return (
              <li key={k.id} className={`is-${k.zone}`} data-pf={k.id}>
                <Link href={p.href}><b>{p.name}</b><span>{k.does}</span></Link>
              </li>
            ); })}
          </ul>
        </div>
      </div>
    </FxSec>
  );
}

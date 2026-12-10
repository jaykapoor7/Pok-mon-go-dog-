/* A rural block, drawn for this page: fields in strips, a river, a road
   and tracks, four villages and the herds kept around them. It is the
   ground every livestock figure stands on, so a herd is in the same
   place in the hero, the visit story and the surveillance map. Nothing
   here is a real place. Everything is placed by a fixed seed, so the
   server and the browser draw the same picture. */

import { useId, type ReactNode } from "react";

export const LV_W = 1200, LV_H = 900;
export type LvPlace = { id: string; name: string; at: [number, number] };
export const LV_VILLAGES: LvPlace[] = [
  { id: "va", name: "Village A", at: [300, 170] },
  { id: "vb", name: "Village B", at: [770, 285] },
  { id: "vc", name: "Village C", at: [215, 650] },
  { id: "vd", name: "Village D", at: [935, 640] },
];
export const LV_POST: LvPlace = { id: "post", name: "Veterinary post", at: [812, 318] };
export const LV_HERDS: LvPlace[] = [
  { id: "036", name: "Herd 036", at: [985, 150] },
  { id: "038", name: "Herd 038", at: [480, 205] },
  { id: "039", name: "Herd 039", at: [125, 420] },
  { id: "041", name: "Herd 041", at: [625, 615] },
  { id: "044", name: "Herd 044", at: [1015, 410] },
  { id: "047", name: "Herd 047", at: [395, 770] },
  { id: "049", name: "Herd 049", at: [735, 790] },
];
export const lvHerd = (id: string) => LV_HERDS.find((h) => h.id === id) as LvPlace;

/* a small fixed-seed generator: the same numbers every time */
function seeded(seed: number) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
const r1 = (v: number) => Math.round(v * 10) / 10;

const RIVER = "M-30 235 C150 290 250 415 420 440 S640 385 760 500 S930 725 1230 765";
const ROAD = "M-30 665 C160 640 300 600 430 540 S600 365 770 300 S1040 220 1230 175";
const TRACKS = ["M300 -30 C320 110 360 215 335 330", "M770 300 C815 420 900 520 930 640 S880 820 890 930", "M215 650 C290 700 340 740 395 770", "M625 615 C560 590 480 570 430 540"];

const TONES = ["#c6d0a2", "#b4bf8b", "#e2d49b", "#d6bd7d", "#d3dcb6", "#dbcfb1", "#bfcb98", "#e6dcae", "#c9c08a"];
type Field = { d: string; fill: string; strips: string[] };
function fields(): Field[] {
  const rnd = seeded(41), COLS = 7, ROWS = 6, cw = LV_W / (COLS - 1), ch = LV_H / (ROWS - 1);
  /* a jittered lattice of corners, then one field per cell, pulled in a little so paths show between them */
  const pt: [number, number][][] = [];
  for (let j = 0; j <= ROWS; j++) { pt.push([]); for (let i = 0; i <= COLS; i++) pt[j].push([(i - 0.5) * cw + (rnd() - 0.5) * cw * 0.42, (j - 0.5) * ch + (rnd() - 0.5) * ch * 0.42]); }
  const out: Field[] = [];
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
    const q = [pt[j][i], pt[j][i + 1], pt[j + 1][i + 1], pt[j + 1][i]];
    const cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, cy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
    const p = q.map(([x, y]) => [x + (cx - x) * 0.07, y + (cy - y) * 0.07]);
    const fill = TONES[Math.floor(rnd() * TONES.length)], n = rnd() < 0.72 ? 5 + Math.floor(rnd() * 7) : 0, across = rnd() < 0.5;
    const strips: string[] = [];
    for (let k = 1; k < n; k++) {
      const t = k / n, [a, b, c, d] = across ? [p[0], p[3], p[1], p[2]] : [p[0], p[1], p[3], p[2]];
      strips.push(`M${r1(a[0] + (b[0] - a[0]) * t)} ${r1(a[1] + (b[1] - a[1]) * t)}L${r1(c[0] + (d[0] - c[0]) * t)} ${r1(c[1] + (d[1] - c[1]) * t)}`);
    }
    out.push({ d: `M${p.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}Z`, fill, strips });
  }
  return out;
}
const FIELDS = fields();

const ROOFS = ["#c7724d", "#b5603f", "#d48a5f", "#9e5a3c", "#e0c9a6"];
const HOUSES = LV_VILLAGES.map((v, k) => { const rnd = seeded(7 + k * 13); return Array.from({ length: 9 + (k % 3) * 2 }, () => { const a = rnd() * Math.PI * 2, d = 10 + rnd() * 44; return { x: r1(v.at[0] + Math.cos(a) * d * 1.25), y: r1(v.at[1] + Math.sin(a) * d * 0.8), w: r1(13 + rnd() * 9), h: r1(10 + rnd() * 5), rot: Math.round(rnd() * 50 - 25), fill: ROOFS[Math.floor(rnd() * ROOFS.length)] }; }); });
const COATS = ["#7a5a43", "#f6f0e2", "#3b342e", "#a9825f", "#f6f0e2", "#8c6a4f"];
const ANIMALS = LV_HERDS.map((h, k) => { const rnd = seeded(101 + k * 17); return Array.from({ length: 10 + Math.floor(rnd() * 6) }, () => { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 23; return { x: r1(h.at[0] + Math.cos(a) * d), y: r1(h.at[1] + Math.sin(a) * d * 0.8), rot: Math.round(rnd() * 180), fill: COATS[Math.floor(rnd() * COATS.length)] }; }); });
const TREE_AT: [number, number, number][] = [[150, 250, 7], [255, 370, 9], [470, 470, 8], [640, 380, 9], [790, 560, 8], [900, 690, 9], [1080, 700, 7], [60, 560, 6], [560, 120, 7], [1100, 300, 6], [330, 250, 5], [700, 230, 5], [160, 720, 5], [1000, 580, 5], [520, 690, 6], [860, 90, 6]];
const TREES = TREE_AT.flatMap(([x, y, n], k) => { const rnd = seeded(300 + k); return Array.from({ length: n }, () => ({ x: r1(x + (rnd() - 0.5) * 90), y: r1(y + (rnd() - 0.5) * 60), r: r1(6 + rnd() * 7), dark: rnd() < 0.4 })); });

/** The block. `view` crops it (x, y, width, height in its own 1200 by 900 units); `children` are drawn over it in the same units. */
export function LvBlock({ view = [0, 0, LV_W, LV_H], children, grain = true, className = "" }: { view?: [number, number, number, number]; children?: ReactNode; grain?: boolean; className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg className={`lv-block ${className}`} viewBox={view.join(" ")} preserveAspectRatio="xMidYMid slice" aria-hidden focusable="false">
      <defs>
        <filter id={`${id}w`} x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="4" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" /></filter>
        <filter id={`${id}g`} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="9" /><feColorMatrix values="0 0 0 0 0.25  0 0 0 0 0.2  0 0 0 0 0.12  0 0 0 0.5 -0.12" /></filter>
        <filter id={`${id}p`} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="3" seed="21" /><feColorMatrix values="0 0 0 0 1  0 0 0 0 0.97  0 0 0 0 0.88  0 0 0 1.5 -0.55" /></filter>
      </defs>
      <rect x="-60" y="-60" width={LV_W + 120} height={LV_H + 120} fill="#e7dfc6" />
      <g filter={`url(#${id}w)`}>
        {FIELDS.map((f, k) => <g key={k}><path d={f.d} fill={f.fill} stroke="rgba(88, 96, 52, 0.3)" strokeWidth="1.4" />{f.strips.length ? <path d={f.strips.join("")} fill="none" stroke="rgba(72, 84, 44, 0.2)" strokeWidth="1.3" /> : null}</g>)}
        <path d={RIVER} fill="none" stroke="#e9e1c9" strokeWidth="72" strokeLinecap="round" />
        <path d={RIVER} fill="none" stroke="#9fc3d1" strokeWidth="44" strokeLinecap="round" />
        <path d={RIVER} fill="none" stroke="#c2dde5" strokeWidth="22" strokeLinecap="round" />
        <path d={RIVER} fill="none" stroke="rgba(255, 255, 255, 0.5)" strokeWidth="2" strokeDasharray="26 50" />
        {LV_VILLAGES.map((v) => <ellipse key={v.id} cx={v.at[0]} cy={v.at[1]} rx="82" ry="54" fill="#efe6cd" />)}
        {LV_HERDS.map((h) => <ellipse key={h.id} cx={h.at[0]} cy={h.at[1]} rx="40" ry="33" fill="#dfe3bf" />)}
        {TRACKS.map((d) => <path key={d} d={d} fill="none" stroke="#f4ecd6" strokeWidth="6" strokeLinecap="round" />)}
        <path d={ROAD} fill="none" stroke="#bfae84" strokeWidth="14" strokeLinecap="round" />
        <path d={ROAD} fill="none" stroke="#f8f2e0" strokeWidth="10" strokeLinecap="round" />
        {TREES.map((t, k) => <circle key={k} cx={t.x} cy={t.y} r={t.r} fill={t.dark ? "#5f8256" : "#7f9d67"} opacity="0.88" />)}
      </g>
      {grain ? <rect x="-60" y="-60" width={LV_W + 120} height={LV_H + 120} filter={`url(#${id}p)`} opacity="0.5" /> : null}
      {HOUSES.map((hs, k) => <g key={k}>{hs.map((h, n) => <rect key={n} x={h.x - h.w / 2} y={h.y - h.h / 2} width={h.w} height={h.h} rx="1.4" fill={h.fill} stroke="rgba(60, 36, 22, 0.45)" strokeWidth="0.9" transform={`rotate(${h.rot} ${h.x} ${h.y})`} />)}</g>)}
      <g transform={`translate(${LV_POST.at[0]} ${LV_POST.at[1]})`}><rect x="-17" y="-12" width="34" height="24" rx="2" fill="#fcfbf7" stroke="#0756d6" strokeWidth="2" /><path d="M0 -6V6M-6 0H6" stroke="#0756d6" strokeWidth="3" /></g>
      {ANIMALS.map((as, k) => <g key={k}><ellipse cx={LV_HERDS[k].at[0]} cy={LV_HERDS[k].at[1]} rx="33" ry="27" fill="none" stroke="rgba(60, 36, 22, 0.5)" strokeWidth="1.3" strokeDasharray="5 4" />{as.map((a, n) => <ellipse key={n} cx={a.x} cy={a.y} rx="4.6" ry="2.7" fill={a.fill} stroke="rgba(40, 28, 20, 0.6)" strokeWidth="0.7" transform={`rotate(${a.rot} ${a.x} ${a.y})`} />)}</g>)}
      {grain ? <rect x="-60" y="-60" width={LV_W + 120} height={LV_H + 120} filter={`url(#${id}g)`} opacity="0.55" style={{ mixBlendMode: "multiply" }} /> : null}
      {children}
    </svg>
  );
}

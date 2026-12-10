/* What a deployment leaves behind, drawn once.

   Time runs left to right. The top row is one animal in one place, its
   events named as they are recorded. Under it, more animals join as the
   deployment goes on, each a row of its own, and together they are a
   dataset. On the right the dataset opens toward two uses that do not
   exist yet, and are drawn dotted for that reason.

   The picture is an illustration of the shape of the record, not a chart
   of any partner's figures. It is drawn twice, wide and tall, so a phone
   gets a picture made for it. It animates from `is-in` (Reveal) and
   rests finished without it. */

import type { CSSProperties } from "react";
import { Reveal } from "../fx/Reveal";

const EVENTS: [number, string][] = [[1, "Recorded"], [2, "Sterilised"], [3, "Vaccinated"], [7, "Seen again"], [12, "Booster"]];
const TICKS = [1, 3, 6, 9, 12];
/* the other animals: the month each joined the record and the months something was recorded for it. Fixed, so the picture is the same on every render. */
const ROWS: number[][] = [
  [1, 2, 4, 8, 12], [1, 3, 6, 11], [2, 3, 5, 9], [3, 4, 7, 10, 12], [4, 5, 9], [5, 6, 8, 12], [6, 7, 11], [7, 9, 10], [8, 9, 12], [10, 11],
];
const OUTLETS = ["Research", "Vaccine intelligence"];
const LABEL = "An illustration. Along a time axis of twelve months, one animal in one place gathers five recorded events: recorded, sterilised, vaccinated, seen again, booster. Below it more animals join month by month and stack into a governed dataset. The dataset leads to two outlets, Research and Vaccine intelligence. Both are research opportunities and are not live.";

type Lay = {
  w: number; h: number; x0: number; x1: number; life: number; lev: number[]; rows: number; gap: number; axis: number;
  one: [number, number, "start" | "end"]; many: [number, number, "start" | "end"]; stackLabels: boolean;
  from: [number, number]; outs: { x: number; y: number; w: number; h: number; to: [number, number] }[];
};
const WIDE: Lay = {
  w: 1040, h: 372, x0: 176, x1: 690, life: 98, lev: [72, 50, 72, 72, 72], rows: 146, gap: 15, axis: 312,
  one: [0, 94, "start"], many: [0, 206, "start"], stackLabels: true,
  from: [716, 198], outs: [{ x: 806, y: 86, w: 230, h: 92, to: [806, 132] }, { x: 806, y: 220, w: 230, h: 92, to: [806, 266] }],
};
const TALL: Lay = {
  w: 360, h: 492, x0: 26, x1: 334, life: 110, lev: [46, 66, 86, 66, 86], rows: 172, gap: 14, axis: 322,
  one: [26, 18, "start"], many: [26, 150, "start"], stackLabels: false,
  from: [180, 356], outs: [{ x: 6, y: 398, w: 168, h: 88, to: [90, 398] }, { x: 186, y: 398, w: 168, h: 88, to: [270, 398] }],
};
const V = (i: number) => ({ "--i": i }) as CSSProperties;

function Drawing({ l, id }: { l: Lay; id: string }) {
  const X = (t: number) => Math.round((l.x0 + ((t - 1) / 11) * (l.x1 - l.x0)) * 10) / 10;
  const tall = l === TALL;
  const bandTop = l.rows - 12, bandBot = l.rows + (ROWS.length - 1) * l.gap + 12;
  return (
    <svg className={`ow-bd ${id}`} viewBox={`0 0 ${l.w} ${l.h}`} aria-hidden focusable="false">
      {/* the dataset's ground */}
      <rect className="ow-bd-band" x={l.x0 - 14} y={bandTop} width={l.x1 - l.x0 + 28} height={bandBot - bandTop} rx="8" />

      {/* one animal, one place */}
      <text className="ow-bd-h" x={l.one[0]} y={l.one[1]} textAnchor={l.one[2]}>One animal</text>
      <text className="ow-bd-s" x={l.one[0] + (tall ? 92 : 0)} y={l.one[1] + (tall ? 0 : 17)} textAnchor={l.one[2]}>one place, over months</text>
      <line className="ow-bd-rail" x1={l.x0} x2={l.x1} y1={l.life} y2={l.life} />
      <line className="ow-bd-life" pathLength={1} x1={l.x0} x2={l.x1} y1={l.life} y2={l.life} />
      {EVENTS.map(([t, name], i) => {
        const x = X(t), y = l.lev[i], end = i === EVENTS.length - 1;
        return (
          <g key={name} className="ow-bd-ev" style={V(i)}>
            <line x1={x} x2={x} y1={y + 5} y2={l.life - 7} />
            <circle cx={x} cy={l.life} r="5.5" />
            <text x={end ? x + 5 : tall && i < 3 ? x - 3 : x} y={y} textAnchor={end ? "end" : tall && i < 3 ? "start" : "middle"}>{name}</text>
          </g>
        );
      })}

      {/* many animals, many places */}
      <text className="ow-bd-h" x={l.many[0]} y={l.many[1]} textAnchor={l.many[2]}>Governed dataset</text>
      <text className="ow-bd-s" x={l.many[0] + (tall ? 142 : 0)} y={l.many[1] + (tall ? 0 : 17)} textAnchor={l.many[2]}>many animals, many places</text>
      {l.stackLabels ? <text className="ow-bd-s" x={l.many[0]} y={l.many[1] + 34}>source kept on every row</text> : null}
      {ROWS.map((r, i) => {
        const y = l.rows + i * l.gap;
        return (
          <g key={i} className="ow-bd-row" style={V(i)}>
            <line x1={X(r[0])} x2={l.x1} y1={y} y2={y} />
            {r.map((t) => <circle key={t} cx={X(t)} cy={y} r="3.2" />)}
          </g>
        );
      })}

      {/* time */}
      <line className="ow-bd-axis" x1={l.x0} x2={l.x1} y1={l.axis} y2={l.axis} />
      {TICKS.map((t) => <g key={t} className="ow-bd-tick"><line x1={X(t)} x2={X(t)} y1={l.axis} y2={l.axis + 5} />{tall && t === 3 ? null : <text x={X(t)} y={l.axis + 19} textAnchor={t === 1 ? "start" : t === 12 ? "end" : "middle"}>{t === 1 ? "Month 1" : t}</text>}</g>)}

      {/* what it could support, later */}
      {l.outs.map((o, i) => {
        const [fx, fy] = l.from, [tx, ty] = o.to;
        const d = tall ? `M${fx} ${fy} C${fx} ${fy + 26} ${tx} ${ty - 26} ${tx} ${ty}` : `M${fx} ${fy} C${fx + 50} ${fy} ${tx - 50} ${ty} ${tx} ${ty}`;
        return (
          <g key={OUTLETS[i]}>
            <path className="ow-bd-flow" d={d} />
            <g className="ow-bd-out" style={V(i)}>
              <rect x={o.x} y={o.y} width={o.w} height={o.h} rx="7" />
              <text className="ow-bd-out-t" x={o.x + (tall ? 13 : 16)} y={o.y + 36}>{OUTLETS[i]}</text>
              <rect className="ow-bd-chip" x={o.x + (tall ? 13 : 16)} y={o.y + 52} width={tall ? 142 : 152} height="21" rx="3" />
              <text className="ow-bd-chip-t" x={o.x + (tall ? 20 : 24)} y={o.y + 66.5}>Research opportunity</text>
            </g>
          </g>
        );
      })}
      {tall ? <line className="ow-bd-stem" x1={l.from[0]} x2={l.from[0]} y1={l.axis + 26} y2={l.from[1]} /> : <line className="ow-bd-stem" x1={l.x1 + 14} x2={l.from[0]} y1={l.from[1]} y2={l.from[1]} />}
    </svg>
  );
}

export function OwBuild() {
  return (
    <Reveal className="ow-build">
      <figure role="img" aria-label={LABEL}>
        <Drawing l={WIDE} id="is-wide" />
        <Drawing l={TALL} id="is-tall" />
      </figure>
      <p className="ow-build-note"><span className="sy-st is-research">Research opportunity</span>Neither outlet is live. The drawing shows the shape of the record, not any partner&apos;s figures.</p>
    </Reveal>
  );
}

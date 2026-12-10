/* What the four platform pages share now that each one is told as
   infrastructure first and animal health second.

   ShownHere: one quiet line under a picture, saying that the example in
   it is the first deployment and not the edge of the platform.
   PfToday: the applications a demonstration uses, each with the stage
   platforms.ts gives it. PfNext: three uses the platform points toward,
   each a row with a small drawn diagram and a tag that says it is not
   built. Nothing in PfNext is a product, a customer or a date. */

import type { ReactNode } from "react";
import { StageMark } from "../PlatformBits";
import { platform, type PlatformId } from "../platforms";
import "./pf-shared.css";

export function ShownHere({ children, center = false }: { children?: ReactNode; center?: boolean }) {
  return <p className={`pf-shown${center ? " is-center" : ""}`}><i aria-hidden />{children ?? "Shown here: animal health, our first deployment."}</p>;
}

/** The named applications of one platform, with their stage read from platforms.ts. A name that no longer exists is left out. */
export function PfToday({ pf, apps }: { pf: PlatformId; apps: string[] }) {
  const all = platform(pf).apps;
  const list = apps.map((n) => all.find((a) => a.name === n)).filter((a) => !!a);
  return list.length ? (
    <ul className="pf-today" aria-label="Applications shown here, and the stage each has reached">
      {list.map((a) => <li key={a.name}><span>{a.name}</span><StageMark stage={a.stage} /></li>)}
    </ul>
  ) : null;
}

export type NextUse = { tag: "Emerging" | "Research"; field: string; title: string; line: string; glyph: GlyphName };
export function PfNext({ items }: { items: NextUse[] }) {
  return (
    <ol className="pf-next">
      {items.map((x) => (
        <li key={x.title}>
          <div className="pf-next-fig"><NextGlyph name={x.glyph} /></div>
          <div className="pf-next-t">
            <p className="pf-next-k"><span className={`sy-st ${x.tag === "Research" ? "is-research" : "is-ahead"}`}>{x.tag}</span><em>{x.field}</em></p>
            <h3>{x.title}</h3>
          </div>
          <p className="pf-next-l">{x.line}</p>
        </li>
      ))}
    </ol>
  );
}
export const NEXT_NOTE = "None of these is built or offered today. They are where the same infrastructure could be put to work next.";

/* ── The small diagrams. One idea each, drawn on a 160 by 64 field. ── */
export type GlyphName = "sg-herd" | "sg-cold" | "sg-research" | "dr-signal" | "dr-cohort" | "dr-model" | "ck-response" | "ck-sites" | "ck-verify" | "kj-read" | "kj-brief" | "kj-plan";
const SPARK = "M0 -11C0.7 -3.8 3.8 -0.7 11 0C3.8 0.7 0.7 3.8 0 11C-0.7 3.8 -3.8 0.7 -11 0C-3.8 -0.7 -0.7 -3.8 0 -11Z";
const rows = (x: number, y: number, w: number[], gap = 7) => w.map((l, i) => <line key={i} className="g-l is-thin" x1={x} x2={x + l} y1={y + i * gap} y2={y + i * gap} />);
const tick = (x: number, y: number) => <path className="g-on" d={`M${x - 3.5} ${y} l2.6 2.8 l4.6 -5.6`} />;

function NextGlyph({ name }: { name: GlyphName }) {
  return (
    <svg className="pf-glyph" viewBox="0 0 160 64" aria-hidden focusable="false">
      {name === "sg-herd" ? <>
        <rect className="g-l" x="4" y="5" width="42" height="23" rx="2.5" />{rows(11, 12, [28, 22, 26], 5)}
        <rect className="g-l" x="4" y="37" width="42" height="23" rx="2.5" />{[0, 1, 2, 3].map((i) => <circle key={i} className={i === 2 ? "g-dot" : "g-l is-thin"} cx={13 + i * 8} cy="48.5" r="2.6" />)}
        <path className="g-on" d="M46 16.5C72 16.5 70 32 96 32" /><path className="g-on" d="M46 48.5C72 48.5 70 32 96 32" /><circle className="g-dot" cx="96" cy="32" r="3.6" />
        <rect className="g-soft" x="108" y="13" width="48" height="38" rx="3" />{rows(116, 23, [32, 24, 28], 9)}
      </> : null}
      {name === "sg-cold" ? <>
        <line className="g-l is-dash" x1="6" x2="154" y1="10" y2="10" /><line className="g-l is-dash" x1="6" x2="154" y1="27" y2="27" />
        <path className="g-on" d="M8 20L28 18L46 21L62 17L80 22L98 19L112 7L124 18L152 20" /><circle className="g-dot" cx="112" cy="7" r="3.2" />
        <line className="g-l" x1="14" x2="146" y1="49" y2="49" />
        {[14, 58, 102, 146].map((x, i) => <g key={x}><rect className={i === 2 ? "g-soft" : "g-card"} x={x - 8} y="41" width="16" height="16" rx="2.5" /><line className="g-l is-thin" x1={x} x2={x} y1="27" y2="41" /></g>)}
      </> : null}
      {name === "sg-research" ? <>
        {[6, 26, 46].map((y, i) => <g key={y}><rect className="g-l" x="4" y={y} width="20" height="13" rx="2" /><path className="g-on" d={`M24 ${y + 6.5}C44 ${y + 6.5} 42 32 62 32`} style={{ opacity: i === 1 ? 1 : 0.75 }} /></g>)}
        <path className="g-soft" d="M62 20c0 -6 28 -6 28 0v24c0 6 -28 6 -28 0Z" /><path className="g-l" d="M62 20c0 6 28 6 28 0M62 32c0 6 28 6 28 0" />
        <line className="g-l" x1="90" x2="112" y1="32" y2="32" />
        <rect className="g-card" x="112" y="14" width="44" height="36" rx="3" /><path className="g-l is-thin" d="M112 26h44M112 38h44M127 14v36M142 14v36" /><rect className="g-fill" x="127" y="26" width="15" height="12" />
      </> : null}
      {name === "dr-signal" ? <>
        <rect className="g-band" x="6" y="34" width="148" height="18" rx="2" />
        <line className="g-l is-dash" x1="6" x2="154" y1="34" y2="34" />
        <path className="g-on" d="M6 46L20 42L34 47L48 41L62 45L76 40L90 44L104 30L116 10L128 24L142 20L154 22" />
        <line className="g-l is-thin" x1="116" x2="116" y1="10" y2="58" /><circle className="g-dot" cx="116" cy="10" r="3.8" /><circle className="g-ring" cx="116" cy="10" r="8" />
        <line className="g-l" x1="6" x2="154" y1="58" y2="58" />
      </> : null}
      {name === "dr-cohort" ? <>
        {[0, 1, 2, 3].map((j) => [0, 1, 2, 3, 4, 5, 6].map((i) => { const pick = (i * 3 + j * 5) % 4 === 0; return <circle key={`${i}${j}`} className={pick ? "g-dot" : "g-l is-thin"} cx={9 + i * 11} cy={11 + j * 14} r="3" />; }))}
        <path className="g-l" d="M86 32h22" /><path className="g-l" d="M103 27l6 5l-6 5" />
        <rect className="g-soft" x="118" y="10" width="38" height="44" rx="19" />
        {[[130, 23], [144, 23], [130, 34], [144, 34], [130, 45], [144, 45]].map(([x, y]) => <circle key={`${x}${y}`} className="g-dot" cx={x} cy={y} r="3" />)}
      </> : null}
      {name === "dr-model" ? <>
        <path className="g-l" d="M8 6V56H154" />
        <path className="g-band" d="M82 28L152 8V40Z" />
        <path className="g-on" d="M10 50L26 46L42 44L58 36L70 34L82 28" />
        <path className="g-on is-dash" d="M82 28L152 22" /><path className="g-l is-dash" d="M82 28L152 8M82 28L152 40" />
        <line className="g-l is-thin" x1="82" x2="82" y1="8" y2="56" /><circle className="g-dot" cx="82" cy="28" r="3.4" />
      </> : null}
      {name === "ck-response" ? <>
        <circle className="g-dot" cx="14" cy="32" r="4" /><circle className="g-ring" cx="14" cy="32" r="9" /><circle className="g-ring is-far" cx="14" cy="32" r="14" />
        {[44, 84, 124].map((x, i) => <g key={x}><line className="g-l" x1={x - 12} x2={x} y1="32" y2="32" /><rect className={i < 2 ? "g-soft" : "g-l is-dash"} x={x} y="20" width="28" height="24" rx="3" />{i < 2 ? tick(x + 14, 32) : null}</g>)}
      </> : null}
      {name === "ck-sites" ? <>
        {[10, 32, 54].map((y, j) => <g key={y}><circle className="g-l" cx="12" cy={y} r="6" /><line className="g-l is-thin" x1="18" x2="30" y1={y} y2={y} />{[0, 1, 2, 3, 4].map((i) => <rect key={i} className={i < [4, 2, 3][j] ? "g-fill" : "g-l is-thin"} x={30 + i * 17} y={y - 5} width="13" height="10" rx="2" />)}</g>)}
        <path className="g-on" d="M124 10h10v44h-10" /><line className="g-on" x1="134" x2="146" y1="32" y2="32" /><circle className="g-dot" cx="150" cy="32" r="4" />
      </> : null}
      {name === "ck-verify" ? <>
        <rect className="g-card" x="4" y="12" width="46" height="40" rx="3" />{rows(12, 23, [30, 22, 26], 9)}
        <line className="g-l" x1="50" x2="118" y1="32" y2="32" />
        {[66, 84, 102].map((x) => <g key={x}><circle className="g-soft" cx={x} cy="32" r="7" />{tick(x, 32)}</g>)}
        <circle className="g-fill" cx="136" cy="32" r="16" /><path className="g-inv" d="M128 32l6 6.4l10.5 -12.6" />
      </> : null}
      {name === "kj-read" ? <>
        <rect className="g-l" x="4" y="6" width="34" height="22" rx="2.5" />{rows(10, 13, [22, 16], 7)}
        <rect className="g-l" x="4" y="36" width="34" height="22" rx="2.5" />{rows(10, 43, [18, 22], 7)}
        <path className="g-l is-dash" d="M38 17C56 17 56 32 68 32M38 47C56 47 56 32 68 32" />
        <path className="g-fill" d={SPARK} transform="translate(80 32)" />
        <line className="g-l is-dash" x1="92" x2="108" y1="32" y2="32" />
        <rect className="g-on is-dash" x="108" y="13" width="48" height="38" rx="3" />{rows(116, 23, [32, 24, 28], 9)}
      </> : null}
      {name === "kj-brief" ? <>
        <path className="g-fill" d={SPARK} transform="translate(16 32)" /><line className="g-l is-dash" x1="28" x2="42" y1="32" y2="32" />
        <rect className="g-card" x="42" y="6" width="114" height="52" rx="3" />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} className={i === 3 ? "g-fill" : "g-soft"} x={50 + i * 9} y={[38, 32, 35, 18, 28][i]} width="6" height={[12, 18, 15, 32, 22][i]} rx="1" />)}
        {rows(102, 17, [46, 38, 42], 8)}<circle className="g-dot" cx="104.5" cy="46" r="2.5" /><line className="g-on" x1="111" x2="146" y1="46" y2="46" />
      </> : null}
      {name === "kj-plan" ? <>
        <path className="g-fill" d={SPARK} transform="translate(16 32)" /><line className="g-l is-dash" x1="28" x2="42" y1="32" y2="32" />
        <rect className="g-on is-dash" x="42" y="6" width="62" height="52" rx="3" />
        {[18, 32, 46].map((y) => <g key={y}><rect className="g-l is-thin" x="50" y={y - 4} width="8" height="8" rx="1.5" /><line className="g-l is-thin" x1="64" x2="96" y1={y} y2={y} /></g>)}
        <line className="g-l" x1="104" x2="124" y1="32" y2="32" /><path className="g-l" d="M119 27l6 5l-6 5" />
        <circle className="g-l" cx="142" cy="24" r="6" /><path className="g-l" d="M130 48c0 -14 24 -14 24 0" />{tick(142, 53)}
      </> : null}
    </svg>
  );
}

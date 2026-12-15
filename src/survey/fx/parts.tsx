/* ════════════════════════════════════════════════════════════════════
   The public site's page kit.

   A page is a short run of sections, and every section is built around
   one picture that does something: a painted place with information
   drawn on it, a working product panel, a chart, a story that changes as
   the page moves. Words are few and sit beside the picture, not above a
   table. Sections are set apart by space and by the colour of the paper,
   not by rules. The parts here are the furniture; the pictures are each
   page's own.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowRight, Plus } from "lucide-react";
import type { ArtName } from "../art";
import { SV_FONTS } from "../fonts";
import { Painting } from "../Painting";
import { Glyph } from "../PlatformBits";
import { PLATFORMS, STAGES, platform, type PlatformId } from "../platforms";
import { SurveyFooter } from "../SurveyFooter";
import { SurveyNav } from "../SurveyNav";
import "../survey.css";
import "../home.css";
import "./fx.css";

export function FxPage({ id, pf, children }: { id: string; pf?: PlatformId; children: ReactNode }) {
  return (
    <div className={`sy fx ${SV_FONTS}`} data-page={id} data-pf={pf}>
      <SurveyNav />
      <main id="sy-main">{children}</main>
      <SurveyFooter />
    </div>
  );
}

export function Btn({ href, children, line = false, night = false }: { href: string; children: ReactNode; line?: boolean; night?: boolean }) {
  const cls = night ? (line ? "is-night-line" : "is-paper") : line ? "is-line" : "is-ink";
  return <Link className={`sy-btn ${cls}`} href={href}>{children}{line ? null : <ArrowRight size={16} aria-hidden />}</Link>;
}
export function Go({ href, children }: { href: string; children: ReactNode }) {
  return <Link className="sy-link" href={href}>{children}<ArrowRight size={15} aria-hidden /></Link>;
}

/** A page's opening: a few words on the left, and the picture, large, on the right (or underneath with `wide`). */
export function FxHero({ name, eyebrow, glyph, title, lede, actions, visual, wide = false, tone }: {
  name: string; eyebrow: ReactNode; glyph?: PlatformId; title: ReactNode; lede: ReactNode; actions?: ReactNode; visual: ReactNode; wide?: boolean; tone?: "night";
}) {
  return (
    <section className={`fx-hero${wide ? " is-wide" : ""}${tone === "night" ? " sy-night" : ""}`} data-sy-sheet="1" data-sy-name={name} aria-labelledby="fx-h">
      <div className="sy-wrap fx-hero-in">
        <div className="fx-hero-copy">
          <p className="fx-eyebrow">{glyph ? <Glyph id={glyph} size={22} /> : null}{eyebrow}</p>
          <h1 id="fx-h" className="fx-h1">{title}</h1>
          <p className="fx-lede">{lede}</p>
          {actions ? <div className="sy-acts">{actions}</div> : null}
        </div>
        <div className="fx-hero-visual">{visual}</div>
      </div>
    </section>
  );
}

/** A section: an eyebrow, a headline, a sentence or two, then the picture. `side` sets the words beside the picture instead of over it. */
export function FxSec({ name, eyebrow, title, lede, children, tone, id, center = false, side, flip = false, more, flush = false }: {
  name: string; eyebrow?: ReactNode; title: ReactNode; lede?: ReactNode; children?: ReactNode; tone?: "tint" | "night" | "deep"; id?: string; center?: boolean; side?: ReactNode; flip?: boolean; more?: ReactNode; flush?: boolean;
}) {
  const hid = id ? `${id}-h` : `fx-s-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const head = (
    <div className={`fx-head${center ? " is-center" : ""}`}>
      {eyebrow ? <p className="fx-eyebrow">{eyebrow}</p> : null}
      <h2 id={hid} className="fx-h2">{title}</h2>
      {lede ? <p className="fx-p">{lede}</p> : null}
      {more ? <div className="fx-more">{more}</div> : null}
    </div>
  );
  return (
    <section className={`fx-sec${tone === "night" ? " sy-night" : tone === "tint" ? " is-tint" : tone === "deep" ? " is-deep" : ""}${flush ? " is-flush" : ""}`} id={id} data-sy-sheet="" data-sy-name={name} aria-labelledby={hid}>
      {side ? <div className={`sy-wrap fx-split${flip ? " is-flip" : ""}`}>{head}<div className="fx-split-visual">{side}</div></div> : <div className="sy-wrap">{head}</div>}
      {children}
    </section>
  );
}

/** Content at the page's width, under a section's heading. */
export function Wrap({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`sy-wrap fx-body ${className}`}>{children}</div>;
}

/** Picture and words, side by side, turning about as they go down the page. */
export type Row = { title: ReactNode; body: ReactNode; visual: ReactNode; more?: ReactNode; kicker?: ReactNode };
export function FxRows({ rows }: { rows: Row[] }) {
  return (
    <div className="sy-wrap fx-rows">
      {rows.map((r, i) => (
        <div key={i} className={`fx-row${i % 2 ? " is-flip" : ""}`}>
          <div className="fx-row-visual">{r.visual}</div>
          <div className="fx-row-copy">
            {r.kicker ? <p className="fx-eyebrow">{r.kicker}</p> : null}
            <h3 className="fx-h3">{r.title}</h3>
            <p className="fx-p">{r.body}</p>
            {r.more}
          </div>
        </div>
      ))}
    </div>
  );
}

/** A piece of a painting, framed: `focus` is the point of the painting (as fractions) to centre, `zoom` how close to stand. */
/** Which wash shore suits a crop: wide, square or tall, from its aspect ratio ("4 / 3"). */
export function washShape(ratio: string): "wide" | "square" | "tall" {
  const [w, h] = ratio.split("/").map((n) => parseFloat(n));
  const r = w && h ? w / h : 1;
  return r > 1.2 ? "wide" : r < 0.85 ? "tall" : "square";
}

export function Crop({ art, focus = [0.5, 0.5], zoom = 1.6, ratio = "1 / 1", className = "", children }: { art: ArtName; focus?: [number, number]; zoom?: number; ratio?: string; className?: string; children?: ReactNode }) {
  return (
    <div className={`fx-crop ${className}`} style={{ aspectRatio: ratio, "--fx": focus[0], "--fy": focus[1], "--z": zoom } as CSSProperties}>
      {/* the painting dries out into the paper through a ragged watercolour shore (fx.css, .fx-wash); overlays sit above it, unmasked */}
      <div className={`fx-crop-ink fx-wash is-${washShape(ratio)}`}><Painting name={art} sizes="(max-width: 700px) 90vw, 420px" scale={false} /></div>
      {children}
    </div>
  );
}

/** Painted tiles: people, places or uses, each a crop of the ward with a name and a line. A tile with `href` is a link. */
export type Tile = { art: ArtName; focus?: [number, number]; zoom?: number; title: string; line: ReactNode; href?: string; pf?: PlatformId; over?: ReactNode };
export function FxTiles({ items, cols = 4, ratio = "4 / 3" }: { items: Tile[]; cols?: 2 | 3 | 4; ratio?: string }) {
  return (
    <ul className={`sy-wrap fx-tiles is-${cols}`}>
      {items.map((t) => {
        const inner = <>
          <Crop art={t.art} focus={t.focus} zoom={t.zoom} ratio={ratio}>{t.over}</Crop>
          <span className="fx-tile-t">{t.pf ? <Glyph id={t.pf} size={20} /> : null}{t.title}{t.href ? <ArrowRight size={16} aria-hidden /> : null}</span>
          <span className="fx-tile-l">{t.line}</span>
        </>;
        return <li key={t.title} data-pf={t.pf}>{t.href ? <Link href={t.href}>{inner}</Link> : <div>{inner}</div>}</li>;
      })}
    </ul>
  );
}

/** Short statements in columns: a bold name and a line. No rules, no numbers. */
export function FxPoints({ items, cols = 3 }: { items: [ReactNode, ReactNode][]; cols?: 2 | 3 | 4 }) {
  return <dl className={`fx-points is-${cols}`}>{items.map(([t, d], i) => <div key={i}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>;
}

/** The dark card: one place per page for the things an institution asks before it signs. */
export function FxDark({ name, eyebrow, title, lede, children, more, id }: { name: string; eyebrow?: ReactNode; title: ReactNode; lede?: ReactNode; children?: ReactNode; more?: ReactNode; id?: string }) {
  return (
    <section className="fx-sec fx-dark-sec" id={id} data-sy-sheet="" data-sy-name={name} aria-labelledby={`fx-d-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>
      <div className="sy-wrap">
        <div className="fx-dark sy-night">
          <div className="fx-head">
            {eyebrow ? <p className="fx-eyebrow">{eyebrow}</p> : null}
            <h2 id={`fx-d-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} className="fx-h2">{title}</h2>
            {lede ? <p className="fx-p">{lede}</p> : null}
          </div>
          {children}
          {more ? <div className="fx-more">{more}</div> : null}
        </div>
      </div>
    </section>
  );
}

/** The other platforms (or all four), as painted tiles that lead to their pages. */
const PF_TILE: Record<PlatformId, { art: ArtName; focus: [number, number]; zoom: number }> = {
  sangam: { art: "tank", focus: [0.52, 0.52], zoom: 1.5 },
  drishti: { art: "banyan", focus: [0.5, 0.5], zoom: 1.5 },
  chakra: { art: "office", focus: [0.55, 0.5], zoom: 1.5 },
  kaju: { art: "centre", focus: [0.5, 0.5], zoom: 1.5 },
};
const PF_LINE: Record<PlatformId, string> = {
  sangam: "Ingests files and registers, resolves rows to shared entities and keeps the source of every value.",
  drishti: "Draws records as maps and time series and runs versioned models on them.",
  chakra: "Runs field collection, workflows, approvals and verification against the same record.",
  kaju: "Queries, analyses and drafts through the product's tools, with the asker's permissions.",
};
/* What each platform does to the picture, drawn over its tile: sources meeting, areas shaded, a route run, records read. */
function Motif({ id }: { id: PlatformId }) {
  return (
    <svg className="fx-motif" data-pf={id} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden focusable="false">
      {id === "sangam" ? <>{[[30, 40], [20, 150], [40, 262], [150, 20]].map(([x, y], i) => <path key={i} className="fx-motif-line" pathLength={1} style={{ ["--i" as string]: i }} d={`M${x} ${y} C${x + 90} ${y} 170 150 232 150`} />)}<circle className="fx-motif-dot" cx="232" cy="150" r="9" /><rect className="fx-motif-card" x="250" y="118" width="112" height="64" rx="5" />{[0, 1, 2].map((i) => <line key={i} className="fx-motif-row" x1="262" x2={338 - i * 16} y1={136 + i * 14} y2={136 + i * 14} />)}</> : null}
      {id === "drishti" ? <>{[[150, 110, 2], [222, 110, 3], [186, 150, 3], [258, 150, 1], [114, 150, 1], [150, 190, 2], [222, 190, 0], [294, 190, 0]].map(([x, y, n], i) => <ellipse key={i} className={`fx-motif-area is-${n}`} style={{ ["--i" as string]: i }} cx={x} cy={y} rx="34" ry="21" />)}</> : null}
      {id === "chakra" ? <><path className="fx-motif-line" pathLength={1} d="M60 230 C120 120 200 250 250 150 S330 90 350 70" /><circle className="fx-motif-dot" cx="60" cy="230" r="7" />{[[168, 196], [250, 150], [350, 70]].map(([x, y], i) => <g key={i} className="fx-motif-tick" style={{ ["--i" as string]: i }}><circle cx={x} cy={y} r="13" /><path d={`M${x - 5} ${y} l4 4 l7 -8`} /></g>)}</> : null}
      {id === "kaju" ? <>{[[120, 90], [270, 120], [190, 210]].map(([x, y], i, a) => <g key={i}>{i ? <path className="fx-motif-line is-dash" pathLength={1} style={{ ["--i" as string]: i }} d={`M${a[i - 1][0]} ${a[i - 1][1]} Q${(a[i - 1][0] + x) / 2} ${Math.min(a[i - 1][1], y) - 40} ${x} ${y}`} /> : null}<path className="fx-motif-spark" style={{ ["--i" as string]: i }} transform={`translate(${x} ${y})`} d="M0 -20 L4.2 -4.2 L20 0 L4.2 4.2 L0 20 L-4.2 4.2 L-20 0 L-4.2 -4.2 Z" /></g>)}</> : null}
    </svg>
  );
}
export function FxPlatforms({ except }: { except?: PlatformId }) {
  const list = PLATFORMS.filter((p) => p.id !== except);
  return <FxTiles cols={list.length === 4 ? 4 : 3} items={list.map((p) => ({ ...PF_TILE[p.id], title: p.cap, line: PF_LINE[p.id], href: p.capHref, pf: p.id, over: <Motif id={p.id} /> }))} />;
}

/** What a platform ships, by maturity, said once and compactly. Read from platforms.ts. */
export function FxShipping({ pf }: { pf: PlatformId }) {
  const p = platform(pf);
  return (
    <div className="fx-ship">
      {STAGES.map((s) => { const apps = p.apps.filter((a) => a.stage === s.id); return apps.length ? (
        <div key={s.id} className={`fx-ship-col is-${s.id}`}>
          <p className="fx-ship-h"><i aria-hidden />{s.label}</p>
          <ul>{apps.map((a) => <li key={a.name}><b>{a.name}</b><span>{a.line}</span></li>)}</ul>
        </div>
      ) : null; })}
    </div>
  );
}

/** Questions, asked plainly and answered in a sentence or two. */
export function FxFaq({ items }: { items: [string, ReactNode][] }) {
  return (
    <div className="sy-wrap fx-faq">
      {items.map(([q, a]) => (
        <details key={q}><summary>{q}<Plus size={18} aria-hidden /></summary><div className="fx-p">{a}</div></details>
      ))}
    </div>
  );
}

/** The page's last word: one line, two ways forward, and the ward going on past the edge of the screen. */
export function FxCta({ title, lede, children }: { title: ReactNode; lede?: ReactNode; children: ReactNode }) {
  return (
    <section className="fx-cta" data-sy-sheet="" data-sy-name="Begin" aria-labelledby="fx-cta-h">
      <div className="sy-wrap fx-cta-in">
        <h2 id="fx-cta-h" className="fx-h1">{title}</h2>
        {lede ? <p className="fx-p">{lede}</p> : null}
        <div className="sy-acts">{children}</div>
      </div>
      <div className="fx-cta-art" aria-hidden><Painting name="panorama" sizes="(max-width: 900px) 1500px, 118vw" /></div>
    </section>
  );
}

/** A product window: the application's own face, with a title bar. Marked as a demonstration once, quietly, in the bar. */
export function FxWindow({ title, tag = "Demo data", children, className = "", dark = false }: { title: ReactNode; tag?: string | null; children: ReactNode; className?: string; dark?: boolean }) {
  return (
    <div className={`fx-win${dark ? " is-dark" : ""} ${className}`}>
      <div className="fx-win-bar"><i aria-hidden /><i aria-hidden /><i aria-hidden /><span>{title}</span>{tag ? <em>{tag}</em> : null}</div>
      <div className="fx-win-body">{children}</div>
    </div>
  );
}

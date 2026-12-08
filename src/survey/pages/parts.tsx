/* ════════════════════════════════════════════════════════════════════
   The inner pages of the survey site, as one small system.

   Every page under src/survey/pages is composed from these parts: the
   page frame, an opening, a numbered sheet, the list of platforms a
   solution stands on, a list of capabilities with their stage, a product
   panel, and a closing. The furniture underneath (the strip, the duo,
   the trio, the stage marks) is the homepage's own, from survey.css.

   Stages and platform names are read from platforms.ts, never retyped.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import type { ArtName } from "../art";
import { SV_FONTS } from "../fonts";
import { Painting } from "../Painting";
import { Glyph, StageMark } from "../PlatformBits";
import { PLATFORMS, SOLUTIONS, platform, type App, type PlatformId, type Stage } from "../platforms";
import { SurveyFooter } from "../SurveyFooter";
import { SurveyNav } from "../SurveyNav";
import "../survey.css";
import "../home.css";
import "../platform.css";
import "./pages.css";

/** The frame every inner page stands in. */
export function Page({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div className={`sy sy-pf sy-pg ${SV_FONTS}`} data-page={id}>
      <SurveyNav />
      <main id="sy-main">{children}</main>
      <SurveyFooter />
    </div>
  );
}

/** An application, by platform and name, exactly as platforms.ts states it. */
export function app(pf: PlatformId, name: string): App & { pf: PlatformId } {
  const a = platform(pf).apps.find((x) => x.name === name);
  if (!a) throw new Error(`No application "${name}" in ${pf}`);
  return { ...a, pf };
}
export const solution = (key: string) => {
  const s = SOLUTIONS.find((x) => x.key === key);
  if (!s) throw new Error(`No solution "${key}"`);
  return s;
};

export function Go({ href, children, small = false }: { href: string; children: ReactNode; small?: boolean }) {
  return <Link className={`sy-link${small ? " is-sm" : ""}`} href={href}>{children}<ArrowRight size={small ? 14 : 15} aria-hidden /></Link>;
}
export function Btn({ href, children, line = false }: { href: string; children: ReactNode; line?: boolean }) {
  return <Link className={`sy-btn ${line ? "is-line" : "is-ink"}`} href={href}>{children}{line ? null : <ArrowRight size={16} aria-hidden />}</Link>;
}

/** The platforms a page stands on, as one quiet line under its opening words. */
function UsesLine({ ids }: { ids: PlatformId[] }) {
  return (
    <p className="sy-pg-on">
      <span className="sy-m">Built on</span>
      {ids.map((id) => { const p = platform(id); return <Link key={id} href={p.href} data-pf={id}><Glyph id={id} size={20} />{p.name}</Link>; })}
    </p>
  );
}

/** A page's opening. `art` paints the place the page is about; `aside` puts a product panel there instead. */
export function Hero({ name, trail, title, lede, children, art, aside, uses }: {
  name: string; trail?: [string, string]; title: ReactNode; lede: ReactNode; children?: ReactNode; art?: ArtName; aside?: ReactNode; uses?: PlatformId[];
}) {
  return (
    <section className={`sy-pg-hero${art ? " is-art" : aside ? " is-panel" : " is-solo"}`} data-sy-sheet="1" data-sy-name={name} aria-labelledby="sy-pg-h">
      <div className="sy-wrap sy-pg-hero-in">
        <div className="sy-pg-copy">
          <p className="sy-pg-trail sy-m">{trail ? <><Link href={trail[1]}>{trail[0]}</Link><i aria-hidden>/</i></> : null}<span>{name}</span></p>
          <h1 id="sy-pg-h" className="sy-h1 sy-pg-h1">{title}</h1>
          <p className="sy-lede">{lede}</p>
          {children ? <div className="sy-acts">{children}</div> : null}
          {uses ? <UsesLine ids={uses} /> : null}
        </div>
        {art ? <figure className="sy-pf-art sy-pg-art" aria-hidden><Painting name={art} sizes="(max-width: 960px) 100vw, 52vw" eager /></figure> : null}
        {aside ? <div className="sy-pg-aside">{aside}</div> : null}
      </div>
    </section>
  );
}

/** One numbered sheet of a page. */
export function Sec({ n, name, note, title, lede, tone, id, children }: {
  n: number; name: string; note?: string; title: ReactNode; lede?: ReactNode; tone?: "tint" | "night"; id?: string; children?: ReactNode;
}) {
  const hid = `sy-pg-s${n}`;
  return (
    <section className={`sy-sec${tone === "night" ? " sy-night" : tone === "tint" ? " sy-pg-tint" : ""}`} id={id} data-sy-sheet={n} data-sy-name={name} aria-labelledby={hid}>
      <div className="sy-wrap">
        <div className="sy-sh"><span className="sy-m"><b>{String(n).padStart(2, "0")}</b> {name}</span>{note ? <span className="sy-m">{note}</span> : null}</div>
        <div className={`sy-duo${lede ? "" : " is-alone"}`}><h2 id={hid} className="sy-h2">{title}</h2>{lede ? <p className="sy-p is-lg">{lede}</p> : null}</div>
        {children}
      </div>
    </section>
  );
}

/** Three (or more) plain statements, ruled apart. */
export function Facts({ items, cols = 3 }: { items: [string, ReactNode][]; cols?: 2 | 3 | 4 }) {
  return <dl className={`sy-trio sy-pg-facts is-${cols}`}>{items.map(([t, d]) => <div key={t}><dt className="sy-h3">{t}</dt><dd className="sy-s">{d}</dd></div>)}</dl>;
}

/** Capabilities with the stage each one is at. Pass applications from platforms.ts (`app`), or a line of the page's own with a stage. */
export type Cap = { name: string; line: ReactNode; stage: Stage; pf?: PlatformId };
export function Caps({ items }: { items: Cap[] }) {
  return (
    <ul className="sy-pg-caps">
      {items.map((c) => (
        <li key={c.name} data-pf={c.pf}>
          <b>{c.name}</b>
          <span>{c.line}</span>
          <span className="sy-pg-caps-at">{c.pf ? <Link href={platform(c.pf).href} className="sy-m">{platform(c.pf).name}</Link> : null}<StageMark stage={c.stage} /></span>
        </li>
      ))}
    </ul>
  );
}

/** The platforms a solution uses, each with what it does here, each a link to its page. */
export function Uses({ n, ids, why, title = "One record underneath, several platforms at work.", lede }: {
  n: number; ids: PlatformId[]; why: Partial<Record<PlatformId, string>>; title?: ReactNode; lede?: ReactNode;
}) {
  const rest = PLATFORMS.filter((p) => !ids.includes(p.id));
  return (
    <Sec n={n} name="Platforms used" note={`${ids.length} of 4`} title={title} lede={lede ?? "A solution is not a separate product. It is the platforms below, configured for one institution's work, on the foundation all four share."}>
      <ul className="sy-pg-uses">
        {ids.map((id) => { const p = platform(id); return (
          <li key={id} data-pf={id}>
            <Link href={p.href}>
              <Glyph id={id} size={36} />
              <span className="sy-pg-uses-n"><b>{p.name}</b><span className="sy-m">{p.role}</span></span>
              <span className="sy-pg-uses-w">{why[id] ?? p.line}</span>
              <span className="sy-pg-uses-go">{p.name}, in full<ArrowRight size={15} aria-hidden /></span>
            </Link>
          </li>
        ); })}
      </ul>
      <p className="sy-data-more">
        <Go href="/platform">The foundation they share</Go>
        {rest.length ? <span className="sy-s sy-pg-uses-rest">Not used here: {rest.map((p, i) => <span key={p.id}>{i ? ", " : ""}<Link href={p.href}>{p.name}</Link></span>)}.</span> : null}
      </p>
    </Sec>
  );
}

/** A panel of the product, in the product's own face. Marked as illustrative unless told otherwise. */
export function Panel({ title, sub, tag = "Illustrative", foot, className = "", children, label }: {
  title: ReactNode; sub?: ReactNode; tag?: string | null; foot?: ReactNode; className?: string; children: ReactNode; label?: string;
}) {
  return (
    <div className={`sy-pn sy-onpaper ${className}`} role="group" aria-label={label ?? (typeof title === "string" ? `${title}${tag ? `, ${tag.toLowerCase()}` : ""}` : undefined)}>
      <div className="sy-pn-top"><p className="sy-pn-title"><b>{title}</b>{sub ? <small>{sub}</small> : null}</p>{tag ? <span className="sy-st is-demo">{tag}</span> : null}</div>
      {children}
      {foot ? <div className="sy-pn-foot">{foot}</div> : null}
    </div>
  );
}

/** A plain statement of where something stands, beside a stage mark. */
export function Stands({ stage, children }: { stage: Stage; children: ReactNode }) {
  return <div className="sy-pg-stands"><StageMark stage={stage} /><p className="sy-s">{children}</p></div>;
}

/** A page's last sheet: the statement, then what to do next. */
export function Close({ n, title, lede, children }: { n: number; title: ReactNode; lede: ReactNode; children: ReactNode }) {
  return (
    <section className="sy-pf-close sy-pg-close" data-sy-sheet={n} data-sy-name="Begin" aria-labelledby="sy-pg-close-h">
      <div className="sy-wrap sy-close-in">
        <h2 id="sy-pg-close-h" className="sy-h1 sy-pg-h1">{title}</h2>
        <div><p className="sy-lede">{lede}</p><div className="sy-acts">{children}</div></div>
      </div>
    </section>
  );
}

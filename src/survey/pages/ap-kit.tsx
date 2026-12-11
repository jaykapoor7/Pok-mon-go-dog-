/* ════════════════════════════════════════════════════════════════════
   The application pages' kit.

   Five pages (animal health, government, public health, life sciences,
   livestock) share one shape: what the application is, said once over a
   large painting of its own place; how it works, step by step, with the
   product's own card for each step (ApWork), or, on animal health only,
   as layers on the painted town (ap-layers); one availability line; and
   one thing to do next.

   A painting here has no box: it dries out into the paper through the
   watercolour shore (.fx-wash). Information is drawn on it in the
   painting's own pixels, and at most two small white cards float over
   it. Every number on a card is demonstration data and says so.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowRight, Check, Sparkle, TriangleAlert } from "lucide-react";
import banyan from "../art/banyan.json";
import centre from "../art/centre.json";
import farm from "../art/farm.json";
import hospital from "../art/hospital.json";
import lab from "../art/lab.json";
import office from "../art/office.json";
import plate from "../art/plate.json";
import plot from "../art/plot.json";
import tank from "../art/tank.json";
import ward from "../art/ward.json";
import world from "../art/world.json";
import type { ArtName } from "../art";
import { arc } from "../geo";
import { Painting } from "../Painting";
import { platform, type PlatformId } from "../platforms";
import { Reveal } from "../fx/Reveal";
import type { Manifest, Thing } from "../fx/Scene";
import { camera, shot, spot, type Cam } from "./ap-cam";

export { thing } from "../fx/Scene";
export type { Thing };

export type Art = Exclude<ArtName, "panorama">;
const MAN = { ward, plate, banyan, centre, hospital, office, plot, tank, world, farm, lab } as unknown as Record<Art, Manifest>;
/** A painting's manifest: its size, its projection and where each painted thing stands. */
export function man(name: Art): Manifest {
  const m = MAN[name] as Manifest & Partial<Manifest>;
  return { ...m, people: m.people ?? [], animals: m.animals ?? [], places: m.places ?? [] };
}

const V = (i: number) => ({ "--i": i }) as CSSProperties;

/* ── how far an application has got ───────────────────────────────── */
export type Tone = "live" | "staging" | "building" | "research";
const TONE: Record<Tone, string> = { live: "is-live", staging: "is-demo", building: "is-ahead", research: "is-research" };
export function StageTag({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={`sy-st ${TONE[tone]}`}>{children}</span>;
}

/* ── marks drawn on a painting, in its own pixels ─────────────────── */
type At = number[];
/** A ring on the ground under a painted thing, `r` metres across. */
export function Ring({ m, at, r = 4, i = 0, tone }: { m: Manifest; at: At; r?: number; i?: number; tone?: "flame" | "fill" | "quiet" }) {
  return <ellipse className={`ap-ring${tone ? ` is-${tone}` : ""}`} style={V(i)} cx={at[0]} cy={at[1]} rx={m.s * r} ry={m.s * m.k * r} />;
}
/** A round area on the ground, shaded by `level` (0 is unsurveyed). */
export function Area({ m, at, r, level, i = 0 }: { m: Manifest; at: At; r: number; level: 0 | 1 | 2 | 3; i?: number }) {
  return <ellipse className={`ap-area is-${level}`} style={V(i)} cx={at[0]} cy={at[1]} rx={m.s * r} ry={m.s * m.k * r} />;
}
/** A line thrown between two painted points; it draws itself in when its layer opens. */
export function Line({ a, b, bow = 0.16, i = 0, tone, d }: { a?: At; b?: At; bow?: number; i?: number; tone?: "flame" | "ink"; d?: string }) {
  return <path className={`ap-ln${tone ? ` is-${tone}` : ""}`} style={V(i)} pathLength={1} d={d ?? arc(a as At, b as At, bow)} />;
}
/** A dashed boundary around a painted place. */
export function Zone({ pts, i = 0 }: { pts: number[][]; i?: number }) {
  return <polygon className="ap-zone" style={V(i)} points={pts.map((p) => p.join(",")).join(" ")} />;
}
/** A checked unit of work (or, with `bad`, one that failed a check). `u` is painting pixels per screen pixel. */
export function Tick({ at, u, i = 0, bad = false }: { at: At; u: number; i?: number; bad?: boolean }) {
  return (
    <g className={`ap-tick${bad ? " is-bad" : ""}`} style={V(i)} transform={`translate(${at[0]} ${at[1]}) scale(${u})`}>
      <circle r="10" />
      {bad ? <path d="M0 -4.5 V1 M0 4.6 V4.7" /> : <path d="M-4.4 0.2 L-1.3 3.2 L4.6 -3.4" />}
    </g>
  );
}
/** Where Kaju found what it cites. */
export function Spark({ at, u, i = 0 }: { at: At; u: number; i?: number }) {
  return <path className="ap-spark" style={V(i)} transform={`translate(${at[0]} ${at[1]}) scale(${u})`} d="M0 -13 L2.8 -2.8 L13 0 L2.8 2.8 L0 13 L-2.8 2.8 L-13 0 L-2.8 -2.8 Z" />;
}
/** A recorded point: one animal, one visit. */
export function Dot({ at, u, i = 0, tone }: { at: At; u: number; i?: number; tone?: "flame" }) {
  return <circle className={`ap-dot${tone ? ` is-${tone}` : ""}`} style={V(i)} cx={at[0]} cy={at[1]} r={5 * u} />;
}

/* ── the small white cards that float over a painting ─────────────── */
/** The product application a card shows, named as platforms.ts names it. Availability is on /roadmap. */
export function Made({ pf, name }: { pf: PlatformId; name: string }) {
  const p = platform(pf), a = p.apps.find((x) => x.name === name);
  if (!a) throw new Error(`${p.name} has no application "${name}"`);
  return <p className="ap-made"><span>{p.name} · {a.name}</span></p>;
}
export function ApCard({ title, tag = "Sample data", stage, children, className = "" }: { title: ReactNode; tag?: string | null; stage?: [Tone, string]; children: ReactNode; className?: string }) {
  return (
    <div className={`ap-card ${className}`}>
      <header><b>{title}</b>{stage ? <StageTag tone={stage[0]}>{stage[1]}</StageTag> : null}{tag ? <em>{tag}</em> : null}</header>
      {children}
    </div>
  );
}
/** Lines of a record: a label, a value, and whether it is checked (ok), needs attention (warn) or is plain. */
export function Rows({ rows }: { rows: [ReactNode, ReactNode?, ("ok" | "warn")?][] }) {
  return (
    <ul className="ap-rows">
      {rows.map(([k, v, t], i) => (
        <li key={i} className={t ? `is-${t}` : undefined} style={V(i)}>
          {t ? <i aria-hidden>{t === "ok" ? <Check size={11} strokeWidth={3} /> : <TriangleAlert size={11} strokeWidth={2.4} />}</i> : null}
          <span>{k}</span>{v !== undefined ? <b>{v}</b> : null}
        </li>
      ))}
    </ul>
  );
}
/** One figure, large, under a hairline. */
export function Big({ label, value, note }: { label: ReactNode; value: ReactNode; note?: ReactNode }) {
  return <p className="ap-big"><span>{label}</span><b>{value}</b>{note ? <small>{note}</small> : null}</p>;
}
/** Shares by area against a target: a bar per area, the target as a tick. A null share has not been surveyed. */
export function Bars({ rows, target, unit = "%" }: { rows: [string, number | null][]; target?: number; unit?: string }) {
  return (
    <ul className="ap-bars" style={target !== undefined ? ({ "--t": target / 100 } as CSSProperties) : undefined}>
      {rows.map(([k, v], i) => (
        <li key={k} className={v === null ? "is-none" : target !== undefined && v >= target ? "is-at" : undefined} style={V(i)}>
          <span>{k}</span>
          <i aria-hidden><i style={{ "--v": (v ?? 0) / 100 } as CSSProperties} /></i>
          <b>{v === null ? "None yet" : `${v}${unit}`}</b>
        </li>
      ))}
    </ul>
  );
}
/** A map key: a swatch and what it means. */
export function Legend({ items }: { items: [string, ReactNode][] }) {
  return <ul className="ap-key">{items.map(([c, t], i) => <li key={i}><i className={c} aria-hidden />{t}</li>)}</ul>;
}
/** Kaju answering on the map: the question, what it did, and the answer, waiting for a person. */
export function KajuCard({ ask, did, answer, foot = "Waits for a person to confirm" }: { ask: string; did: string[]; answer: ReactNode; foot?: ReactNode }) {
  return (
    <div className="ap-card ap-kaju">
      <header><b><Sparkle size={13} aria-hidden />Kaju</b><em>Sample data</em></header>
      <p className="ap-kaju-ask">{ask}</p>
      <ul className="ap-kaju-did">{did.map((d) => <li key={d}>{d}</li>)}</ul>
      <p className="ap-kaju-ans">{answer}</p>
      <p className="ap-kaju-foot">{foot}</p>
    </div>
  );
}

/* ── the opening ──────────────────────────────────────────────────── */
export type ApHeroPin = { at: At; text: ReactNode; tone?: "id" | "flame" | "kaju" | "name" };
/** What the field needs, in a few words on the left, over a large painting of it on the right. On a phone the painting comes first. */
export function ApHero({ name, field, stage, title, lede, actions, art, cam, ratio = 1500 / 1100, draw, pins, cards, eager = true }: {
  name: string; field: string; stage: [Tone, string]; title: ReactNode; lede: ReactNode; actions: ReactNode;
  art: Art; cam: Cam; ratio?: number; draw?: (m: Manifest) => ReactNode; pins?: (m: Manifest) => ApHeroPin[]; cards?: [ReactNode, ReactNode?]; eager?: boolean;
}) {
  const m = man(art), s = shot(m, cam, ratio);
  return (
    <section className="ap-hero" data-sy-sheet="1" data-sy-name={name} aria-labelledby="fx-h">
      <div className="sy-wrap ap-hero-in">
        <div className="ap-hero-copy">
          <p className="ap-eyebrow"><span className="fx-eyebrow">{field}</span><StageTag tone={stage[0]}>{stage[1]}</StageTag></p>
          <h1 id="fx-h" className="fx-h1">{title}</h1>
          <p className="fx-lede">{lede}</p>
          <div className="sy-acts">{actions}</div>
        </div>
        <Reveal className="ap-hero-paint">
          <div className="ap-frame" style={{ aspectRatio: String(Math.round(ratio * 1000) / 1000) }}>
            <div className="ap-ink fx-wash is-wide">
              <div className="ap-cam" style={{ aspectRatio: `${m.w} / ${m.h}`, transform: camera(s) }}>
                <Painting name={art} sizes="(max-width: 960px) 130vw, 64vw" eager={eager} scale={false} />
                {draw ? <svg viewBox={`0 0 ${m.w} ${m.h}`} aria-hidden focusable="false">{draw(m)}</svg> : null}
              </div>
            </div>
            {pins ? <div className="ap-pins" aria-hidden>{pins(m).map((p, i) => { const o = spot(m, s, p.at); return (
              <span key={i} className={`${p.tone === "name" ? "sy-name" : "sy-tag"}${p.tone && p.tone !== "name" ? ` is-${p.tone}` : ""} is-on`} style={{ left: `${o.x}%`, top: `${o.y}%`, "--i": i } as CSSProperties}>{p.text}</span>
            ); })}</div> : null}
          </div>
          {cards?.[0] ? <div className="ap-float is-a">{cards[0]}</div> : null}
          {cards?.[1] ? <div className="ap-float is-b">{cards[1]}</div> : null}
        </Reveal>
      </div>
    </section>
  );
}

/* ── how the application works, as its own screens ─────────────────── */
export type WorkStep = { name: string; line: ReactNode; card: ReactNode };
/** The application's steps in order: a name, one full sentence, and the product's own card for that step. One "Sample data" label covers them all. */
export function ApWork({ title, lede, steps, foot, id = "work" }: { title: string; lede: ReactNode; steps: WorkStep[]; foot?: ReactNode; id?: string }) {
  return (
    <section className="ap-sec ap-work" id={id} data-sy-sheet="" data-sy-name={title} aria-labelledby={`${id}-h`}>
      <div className="sy-wrap">
        <div className="ap-work-head">
          <h2 id={`${id}-h`} className="fx-h2">{title}</h2>
          <p className="fx-lede">{lede}</p>
          <p className="ap-work-tag">Sample data</p>
        </div>
        <ol className="ap-work-steps">
          {steps.map((s, i) => (
            <li key={s.name}>
              <div className="ap-work-t"><span aria-hidden>{i + 1}</span><h3>{s.name}</h3><p>{s.line}</p></div>
              <div className="ap-work-c">{s.card}</div>
            </li>
          ))}
        </ol>
        {foot ? <p className="ap-work-foot">{foot}</p> : null}
      </div>
    </section>
  );
}

/** The page's one availability statement, with the link to the roadmap. */
export function Availability({ children }: { children: ReactNode }) {
  return <>{children} <Link href="/roadmap" className="ap-go">Availability by feature is on the roadmap<ArrowRight size={13} aria-hidden /></Link></>;
}

/** The availability statement as its own short band, for the page that keeps the layered scene. */
export function ApNote({ children, more }: { children: ReactNode; more?: ReactNode }) {
  return (
    <section className="ap-note-sec" aria-label="Availability">
      <div className="sy-wrap"><p className="ap-work-foot">{children}</p>{more ? <div className="fx-more">{more}</div> : null}</div>
    </section>
  );
}

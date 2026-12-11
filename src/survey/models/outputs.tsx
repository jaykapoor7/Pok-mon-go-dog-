/* ════════════════════════════════════════════════════════════════════
   A model's result, drawn. Never JSON: an estimate on a number line, a
   coverage per area against its target, team-days and what they buy, a
   ranked list of records. Each figure is paired with one plain sentence
   that says the same thing in words, which is also what a screen reader
   hears. The same pieces serve the Model Studio (full) and the small
   cards on the homepage painting (`compact`).
   ════════════════════════════════════════════════════════════════════ */

import type { CSSProperties } from "react";
import type { PopulationOut } from "@/lib/models/population";
import { VERDICT_WORD, type CoverageOut, type CoverageVerdict } from "@/lib/models/coverage";
import type { PlanOut } from "@/lib/models/planning";
import { BAND_WORD, type ReidBand, type ReidOut } from "@/lib/models/reid";
import "./models.css";

const n0 = (v: number) => Math.round(v).toLocaleString("en-GB");
export const pc = (v: number, dp = 1) => `${(v * 100).toFixed(dp).replace(/\.0$/, "")}%`;
/** A chance, without rounding a tiny one to zero or a near-certain one to a hundred. */
const chance = (v: number) => (v < 0.001 ? "under 0.1%" : v > 0.999 ? "over 99.9%" : pc(v));
const at = (v: number, lo: number, hi: number) => `${Math.max(0, Math.min(100, ((v - lo) / (hi - lo)) * 100))}%`;
const L = (v: string) => ({ "--at": v }) as CSSProperties;

/* ── population: the estimate on a number line ───────────────────────── */
export function populationSentence(o: PopulationOut) {
  return `About ${n0(o.estimate)} dogs live in this area. With ${pc(o.level, 0)} confidence the number is between ${n0(o.lower)} and ${n0(o.upper)}, and ${n0(o.known)} are known to exist.`;
}
export function PopulationLine({ o, compact = false }: { o: PopulationOut; compact?: boolean }) {
  const step = o.upper - Math.min(o.known, o.lower) > 400 ? 100 : 50;
  const lo = Math.floor((Math.min(o.known, o.lower) * 0.9) / step) * step;
  const hi = Math.ceil((o.upper * 1.06) / step) * step;
  const ticks: number[] = [];
  for (let t = lo; t <= hi; t += step) ticks.push(t);
  const every = Math.ceil(ticks.length / (compact ? 4 : 8));
  return (
    <figure className={`mo-pop${compact ? " is-compact" : ""}`}>
      <p className="mo-big"><b>{n0(o.estimate)}</b> <span>dogs, estimated</span></p>
      <p className="mo-sub">{pc(o.level, 0)} interval {n0(o.lower)} to {n0(o.upper)}</p>
      <div className="mo-line" aria-hidden>
        <i className="mo-line-axis" />
        <i className="mo-line-band" style={{ left: at(o.lower, lo, hi), width: `calc(${at(o.upper, lo, hi)} - ${at(o.lower, lo, hi)})` }} />
        <i className="mo-line-known" style={L(at(o.known, lo, hi))}><em>{n0(o.known)} known to exist</em></i>
        <i className="mo-line-dot" style={L(at(o.estimate, lo, hi))} />
        {ticks.map((t, k) => k % every ? null : <span key={t} className="mo-line-tick" style={L(at(t, lo, hi))}>{n0(t)}</span>)}
      </div>
      {compact ? null : <figcaption className="mo-say">{populationSentence(o)}</figcaption>}
    </figure>
  );
}

/* ── coverage: each area against the target ──────────────────────────── */
export function coverageSentence(o: CoverageOut) {
  return `${o.reached} of ${o.rows.length} ${o.rows.length === 1 ? "area has" : "areas have"} reached ${pc(o.target, 0)}. Pooled coverage is ${pc(o.pooled.coverage)}, between ${pc(o.pooled.lower)} and ${pc(o.pooled.upper)}.`;
}
export const verdictClass = (v: CoverageVerdict) => (v === "reached" ? "is-reached" : v === "not-reached" ? "is-short" : "is-close");
/** A share on a track from 0 to 100%, with its interval, where it started and the target. A negative target draws no target line. */
export function Track({ v, lower, upper, target, from }: { v: number; lower?: number; upper?: number; target: number; from?: number }) {
  return (
    <span className="mo-track" aria-hidden>
      {target >= 0 ? <i className="mo-track-target" style={L(pc(target, 2))} /> : null}
      {lower !== undefined && upper !== undefined ? <i className="mo-track-band" style={{ left: pc(lower, 2), width: pc(upper - lower, 2) }} /> : null}
      {from !== undefined ? <i className="mo-track-gain" style={{ left: pc(Math.min(from, v), 2), width: pc(Math.abs(v - from), 2) }} /> : null}
      {from !== undefined ? <i className="mo-track-from" style={L(pc(from, 2))} /> : null}
      <i className="mo-track-dot" style={L(pc(v, 2))} />
    </span>
  );
}
export function CoverageRows({ o, compact = false }: { o: CoverageOut; compact?: boolean }) {
  return (
    <figure className={`mo-cov${compact ? " is-compact" : ""}`}>
      <ul className="mo-rows">
        {o.rows.map((r) => (
          <li key={r.area} className={verdictClass(r.verdict)}>
            <b className="mo-rows-name">{r.area}</b>
            <Track v={r.coverage} lower={compact ? undefined : r.lower} upper={compact ? undefined : r.upper} target={o.target} />
            <span className="mo-rows-v"><b>{pc(r.coverage)}</b>{compact ? null : <small>{pc(r.lower)} to {pc(r.upper)}</small>}</span>
            <span className="mo-verdict"><i aria-hidden />{VERDICT_WORD[r.verdict]}</span>
            {compact ? null : <span className="mo-rows-more">Chance reached {chance(r.chance)}{r.toTarget === null ? "" : r.toTarget > 0 ? ` · ${n0(r.toTarget)} dogs still to vaccinate` : " · none still to vaccinate"}</span>}
          </li>
        ))}
        {compact ? null : (
          <li className="is-pooled">
            <b className="mo-rows-name">All areas</b>
            <Track v={o.pooled.coverage} lower={o.pooled.lower} upper={o.pooled.upper} target={o.target} />
            <span className="mo-rows-v"><b>{pc(o.pooled.coverage)}</b><small>{pc(o.pooled.lower)} to {pc(o.pooled.upper)}</small></span>
            <span className="mo-verdict is-quiet">Pooled</span>
          </li>
        )}
      </ul>
      <p className="mo-key" aria-hidden><i className="mo-key-target" />Target {pc(o.target, 0)}{compact ? null : <><i className="mo-key-band" />{pc(o.level, 0)} interval</>}</p>
      {compact ? null : <figcaption className="mo-say">{coverageSentence(o)}</figcaption>}
    </figure>
  );
}

/* ── planning: team-days, and what they buy ──────────────────────────── */
export function planSentence(o: PlanOut) {
  return `With ${o.budget} team-days, ${o.reaching} of ${o.rows.length} areas reach ${pc(o.target, 0)}. Splitting the same days by population reaches ${o.baseline.reaching}.`;
}
export function PlanView({ o, compact = false }: { o: PlanOut; compact?: boolean }) {
  const most = Math.max(1, ...o.rows.map((r) => r.teamDays));
  return (
    <figure className={`mo-plan${compact ? " is-compact" : ""}`}>
      <p className="mo-vs">
        <span><b>{o.reaching}</b> of {o.rows.length} areas reach {pc(o.target, 0)} with this plan</span>
        <span><b>{o.baseline.reaching}</b> of {o.rows.length} if split by population</span>
      </p>
      {compact ? null : (
        <ul className="mo-rows is-plan">
          {o.rows.map((r) => (
            <li key={r.area} className={r.reaches ? "is-reached" : "is-short"}>
              <b className="mo-rows-name">{r.area}</b>
              <span className="mo-days" aria-hidden><i style={{ width: `${(r.teamDays / most) * 100}%` }} /></span>
              <span className="mo-rows-v"><b>{r.teamDays}</b><small>{r.teamDays === 1 ? "team-day" : "team-days"}</small></span>
              <Track v={r.after} from={r.before} target={o.target} />
              <span className="mo-rows-v is-cov"><b>{pc(r.before, 0)} to {pc(r.after, 0)}</b><small>{r.reaches ? "Reaches target" : "Below target"}</small></span>
            </li>
          ))}
        </ul>
      )}
      <div className="mo-draft">
        <p className="mo-draft-h"><span className="mo-draft-tag">Draft</span>Draft tasks for Chakra, saved when a reviewer approves them.</p>
        <ol>
          {o.tasks.map((t) => compact
            ? <li key={t.area}><span><b>{t.area}</b> {n0(o.rows.find((r) => r.area === t.area)?.dogs ?? 0)} dogs</span><em>{t.teamDays} {t.teamDays === 1 ? "team-day" : "team-days"}</em></li>
            : <li key={t.area}><span>{t.title}</span><em>{t.teamDays} {t.teamDays === 1 ? "team-day" : "team-days"}</em></li>)}
        </ol>
      </div>
      {compact ? null : <figcaption className="mo-say">{planSentence(o)} {o.used} of {o.budget} team-days are used, for {n0(o.dogs)} dogs.</figcaption>}
    </figure>
  );
}

/* ── re-identification: ranked records ───────────────────────────────── */
export const bandClass = (b: ReidBand) => (b === "likely" ? "is-reached" : b === "possible" ? "is-close" : "is-quiet");
export function reidSentence(o: ReidOut) {
  const top = o.rows[0];
  return top ? `${o.considered} records compared. The closest agreement is ${top.name} (${top.id}), ${top.score.toFixed(2)}: ${BAND_WORD[top.band].toLowerCase()}. The ranking goes to a reviewer, who confirms or rejects the match.` : "No records to compare.";
}
export function ReidList({ o, compact = false, limit }: { o: ReidOut; compact?: boolean; limit?: number }) {
  const rows = limit ? o.rows.slice(0, limit) : o.rows;
  return (
    <figure className={`mo-reid${compact ? " is-compact" : ""}`}>
      <ol className="mo-rows is-reid">
        {rows.map((r, i) => (
          <li key={r.id} className={bandClass(r.band)}>
            <span className="mo-rank" aria-hidden>{i + 1}</span>
            <b className="mo-rows-name">{r.name} <span className="mo-id">{r.id}</span></b>
            <span className="mo-score" aria-hidden><i style={{ width: pc(r.score, 2) }} /></span>
            <span className="mo-rows-v"><b>{r.score.toFixed(2)}</b>{compact ? null : <small>agreement</small>}</span>
            <span className="mo-verdict"><i aria-hidden />{BAND_WORD[r.band]}</span>
            {compact ? null : (
              <span className="mo-rows-more">
                {r.agrees.length ? <>Agrees: {r.agrees.join(", ")}</> : "Nothing agrees"}
                {r.differs.length ? <> · Differs: {r.differs.join(", ")}</> : null}
                {` · ${n0(r.distance)} m away`}
              </span>
            )}
          </li>
        ))}
      </ol>
      {compact ? <p className="mo-person">A reviewer confirms or rejects each match.</p> : null}
      {compact ? null : <figcaption className="mo-say">{reidSentence(o)}</figcaption>}
    </figure>
  );
}

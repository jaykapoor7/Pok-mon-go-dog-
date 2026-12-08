/* The five pictures of Chakra's wheel, one per step of the story
   (Chakra.tsx sets them in a Spine). Each is a different object: a set
   of terms, a route on the painting, a phone, a claim being checked, a
   decision with its trail. They animate in CSS from one switch, `--on`,
   which chakra.css turns on when the step is the one on screen. */

import type { CSSProperties, ReactNode } from "react";
import { Camera, Check, FileText, MapPin, RotateCcw, Signal, TriangleAlert } from "lucide-react";
import { arc } from "../geo";
import { Painting } from "../Painting";
import { Crop } from "../fx/parts";
import { Reveal } from "../fx/Reveal";
import { manifest, thing } from "../fx/Scene";
import { CHECKS, CLAIMS, DOG, EVIDENCE, PACKAGE, PASSING, RATE, rupees } from "../story";

const i = (n: number) => ({ ["--i" as string]: n }) as CSSProperties;
const Fig = ({ k, children }: { k: string; children: ReactNode }) => <Reveal className={`ck-fig ck-${k}`}>{children}</Reveal>;

/* ── Plan: the terms, set once ─────────────────────────────────────── */
export function CkPlan() {
  return (
    <Fig k="plan">
      <div className="ck-doc">
        <Crop art="office" focus={[0.5, 0.52]} zoom={1.25} ratio="16 / 5" />
        <div className="ck-doc-in">
          <p className="ck-kick">Programme terms</p>
          <p className="ck-doc-t">Animal birth control programme</p>
          <p className="ck-parties"><span>Ward office</span><i aria-hidden /><span>Animal birth control centre</span></p>
          <dl>
            <div className="ck-a" style={i(1)}><dt>Rate</dt><dd><b>{rupees(RATE)}</b> for one sterilisation</dd></div>
            <div className="ck-a" style={i(2)}><dt>Accepted on</dt><dd>Work that passes every check</dd></div>
            <div className="ck-a" style={i(3)}><dt>This month</dt><dd>{CLAIMS.length} units planned, {PACKAGE.period}</dd></div>
          </dl>
          <p className="ck-kick">Evidence on every unit</p>
          <ul className="ck-chips">
            {EVIDENCE.map((e, k) => <li key={e} className="ck-a" style={i(4 + k)}><span className="ck-tick" style={i(5 + k)}><Check size={9} strokeWidth={3.4} aria-hidden /></span>{e}</li>)}
          </ul>
        </div>
      </div>
      <p className="ck-slip ck-a" style={i(9)}><b>{CHECKS.length} checks</b> will run on every claim made under these terms.</p>
    </Fig>
  );
}

/* ── Dispatch: a route, assigned on the painting ───────────────────── */
export function CkDispatch() {
  const m = manifest("plot");
  const team = thing(m, "team-2"), stops = ["d-plot-1", "d-plot-2", "d-mother"].map((d) => thing(m, d)), far = thing(m, "d-banyan-2");
  const pts = [team.base, ...stops.map((s) => s.base), far.base];
  const pos = (p: number[]): CSSProperties => ({ left: `${Math.round((p[0] / m.w) * 1000) / 10}%`, top: `${Math.round((p[1] / m.h) * 1000) / 10}%` });
  return (
    <Fig k="dispatch">
      <div className="ck-map" style={{ aspectRatio: `${m.w} / ${m.h}` }}>
        <Painting name="plot" sizes="(max-width: 960px) 100vw, 60vw" />
        <svg viewBox={`0 0 ${m.w} ${m.h}`} aria-hidden focusable="false">
          {pts.slice(1).map((p, k) => <path key={k} className="ck-draw" style={i(k * 3)} pathLength={1} d={arc(pts[k], p, k === 3 ? 0.2 : 0.3)} />)}
          <ellipse className="ck-ground ck-a" cx={team.base[0]} cy={team.base[1]} rx="46" ry="28" />
          {[...stops, far].map((s, k) => <ellipse key={s.id} className="ck-ground is-stop ck-a" style={i(k * 3 + 2)} cx={s.base[0]} cy={s.base[1]} rx="30" ry="18.6" />)}
        </svg>
        <div className="ck-map-pins" aria-hidden>
          <span className="sy-tag is-id" style={pos([team.at[0], team.at[1] - 12])}>Team 2</span>
          {[...stops, far].map((s, k) => <span key={s.id} className="ck-num ck-a" style={{ ...pos([s.base[0], s.base[1]]), ...i(k * 3 + 3) }}>{k + 1}</span>)}
        </div>
        <div className="sy-card ck-assign ck-a" style={i(2)}>
          <header><b>Today, Team 2</b><em className="sy-v is-blue">Assigned</em></header>
          <ol>
            <li><b>1 to 3</b><span>Vacant plot. Catch for sterilisation.</span></li>
            <li><b>4</b><span>The banyan. Follow-up, {DOG.id}.</span></li>
          </ol>
        </div>
      </div>
    </Fig>
  );
}

/* ── Capture: evidence, recorded where the work is done ────────────── */
export function CkCapture() {
  const rows: [typeof Camera, string, string][] = [[Camera, "Photograph", "10:42 am"], [MapPin, "Place", "Vacant plot, ward 12"], [FileText, "Procedure", "Caught for sterilisation"]];
  return (
    <Fig k="capture">
      <div className="ck-phone">
        <div className="ck-phone-bar"><span>10:42</span><span className="ck-off"><Signal size={11} aria-hidden />No signal</span></div>
        <p className="ck-phone-t">New record<small>Stop 2 of 4</small></p>
        <div className="ck-view">
          <Crop art="plot" focus={[0.578, 0.652]} zoom={4.2} ratio="4 / 3" />
          <i className="ck-brackets" aria-hidden /><i className="ck-flash" aria-hidden />
        </div>
        <ul>
          {rows.map(([I, k, v], n) => <li key={k} className="ck-a" style={i(3 + n * 2)}><I size={14} aria-hidden /><span>{k}</span><b>{v}</b><em className="ck-tick" style={i(4 + n * 2)}><Check size={9} strokeWidth={3.4} aria-hidden /></em></li>)}
        </ul>
        <p className="ck-save ck-a" style={i(10)}>Saved on this phone. It sends itself when signal returns.</p>
      </div>
      <div className="sy-card ck-unit-card ck-a" style={i(4)}>
        <header><b className="sy-code">ABC-0925</b><em className="sy-v">In progress</em></header>
        <p className="sy-card-sub">One unit, five pieces of evidence</p>
        <ul>
          {EVIDENCE.map((e, k) => <li key={e} className={k > 2 ? "is-later" : undefined}><span className={k > 2 ? "ck-wait" : "ck-tick"} style={i(6 + k * 2)}>{k > 2 ? null : <Check size={9} strokeWidth={3.4} aria-hidden />}</span>{e}<small>{k === 0 ? "Just now, on the street" : k === 1 ? "After surgery" : k === 2 ? "After surgery" : "At release"}</small></li>)}
        </ul>
      </div>
    </Fig>
  );
}

/* ── Verify: eight checks, run on every claim ──────────────────────── */
export function CkVerify() {
  const c = CLAIMS[3];
  return (
    <Fig k="verify">
      <div className="ck-pack">
        <p className="ck-kick">{PACKAGE.ref}, {CLAIMS.length} claims</p>
        <ul aria-hidden>
          {CLAIMS.map((x, k) => <li key={x.ref} className={`${x.issue ? "is-bad" : ""}${k === 3 ? " is-open" : ""}`} style={i(k)}><span>{x.ref.slice(4)}</span><em>{x.issue ? <TriangleAlert size={10} /> : <Check size={10} strokeWidth={3.2} />}</em></li>)}
        </ul>
        <p className="ck-pack-sum ck-a" style={i(14)}><b>{PASSING}</b> pass<span><b>{CLAIMS.length - PASSING}</b> to look at</span></p>
      </div>
      <div className="sy-card ck-claim">
        <header><b className="sy-code">{c.ref}</b><span className="ck-amt">{rupees(c.amount)}</span></header>
        <p className="sy-card-sub">Sterilisation, {c.date} 2026, animal {c.animal}</p>
        <ol>
          {CHECKS.map((t, k) => <li key={t} className={c.fails === k ? "is-bad" : undefined} style={i(k)}><span className="ck-tick" style={i(k)}>{c.fails === k ? <TriangleAlert size={9} aria-hidden /> : <Check size={9} strokeWidth={3.4} aria-hidden />}</span>{t}</li>)}
        </ol>
        <p className="ck-verdict ck-a" style={i(10)}><b>7 of 8 pass.</b> {c.issue}. A note to the operator is drafted.</p>
        <i className="ck-scan" aria-hidden />
      </div>
    </Fig>
  );
}

/* ── Decide: accepted or returned, with a name, and round again ────── */
const TRAIL: [string, string, string, string?][] = [
  ["30 Sep", "Package submitted", "Animal birth control centre"],
  ["30 Sep", "Eight checks run on 12 claims", "Chakra"],
  ["3 Oct", "ABC-0924 returned, with the reason", "Reviewing officer", "warn"],
  ["6 Oct", "Corrected and submitted again", "Animal birth control centre"],
  ["7 Oct", "ABC-0924 accepted", "Reviewing officer", "ok"],
];
export function CkDecide() {
  return (
    <Fig k="decide">
      <ol className="ck-trail">
        {TRAIL.map(([d, t, who, tone], k) => <li key={t} className={`ck-a${tone ? ` is-${tone}` : ""}`} style={i(k * 2)}><time>{d}</time><i aria-hidden>{tone === "warn" ? <RotateCcw size={10} strokeWidth={2.6} /> : tone === "ok" ? <Check size={10} strokeWidth={3.2} /> : null}</i><span><b>{t}</b><small>{who}</small></span></li>)}
      </ol>
      <div className="sy-card ck-sign ck-a" style={i(9)}>
        <div className="ck-sign-art" aria-hidden>
          <Crop art="office" focus={[0.5, 0.56]} zoom={2.1} ratio="16 / 8" />
          <span className="sy-tag is-id">Reviewing officer</span>
        </div>
        <div className="ck-sign-in">
          <header><b className="sy-code">ABC-0924</b><span className="ck-amt">{rupees(RATE)}</span></header>
          <p className="ck-sign-acts" aria-hidden><span className="is-on"><Check size={13} strokeWidth={3} />Accepted</span><span><RotateCcw size={13} />Return</span></p>
          <p className="ck-sign-note">Approved for payment. The payment itself stays in the office&rsquo;s own system.</p>
          <p className="ck-signer"><b>Signed by the reviewing officer</b><small>Ward office, 7 Oct 2026, 11:42 am</small></p>
        </div>
        <p className="ck-stamp" aria-hidden>Decided by name</p>
      </div>
    </Fig>
  );
}

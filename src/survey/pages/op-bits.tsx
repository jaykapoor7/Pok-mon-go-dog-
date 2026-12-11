/* Field operators: the pictures that need no state. A phone in the hand,
   the morning's queue, the day's route on the painted street, and one
   animal's evidence coming complete. Everything animates from a class a
   parent adds (`is-in` from a scene or a reveal, `is-on` from the step
   story), and rests in its finished state without it. */

import type { CSSProperties, ReactNode } from "react";
import { Camera, Check, CloudOff, FileCheck2, MapPin, RefreshCw, Wifi } from "lucide-react";
import type { ArtName } from "../art";
import { arc } from "../geo";
import { Crop } from "../fx/parts";
import { Reveal } from "../fx/Reveal";
import { Scene, manifest, thing } from "../fx/Scene";
import { EVIDENCE } from "../story";

const focusOf = (art: Exclude<ArtName, "panorama">, id: string, dy = 0): [number, number] => { const m = manifest(art), t = thing(m, id); return [Math.round((t.at[0] / m.w) * 1000) / 1000, Math.round(((t.at[1] + dy) / m.h) * 1000) / 1000]; };
const i = (n: number) => ({ "--i": n } as CSSProperties);

export function Phone({ children, className = "", label }: { children: ReactNode; className?: string; label: string }) {
  return <div className={`op-ph ${className}`} role="group" aria-label={label}><div className="op-ph-in">{children}</div></div>;
}

/** The hero's phone: one visit being captured. Photo, place, status, saved. */
export function CapturePhone() {
  return (
    <Phone label="A visit being recorded on a phone. Sample data." className="op-cap">
      <div className="op-ph-bar"><b>New visit</b><span className="op-chip is-ok"><Wifi size={11} aria-hidden />Online</span></div>
      <Crop art="plot" focus={focusOf("plot", "d-plot-1", 8)} zoom={5.2} ratio="4 / 3" className="op-shot"><span className="op-shot-tag"><Camera size={11} aria-hidden />Photo</span></Crop>
      <ul className="op-ticks">
        <li style={i(0)}><i aria-hidden><Check size={11} /></i><span>Photo taken</span></li>
        <li style={i(1)}><i aria-hidden><Check size={11} /></i><span>Place fixed<small>Vacant plot, Ward 12</small></span></li>
        <li style={i(2)}><i aria-hidden><Check size={11} /></i><span>Status<small>Sterilised, ear notched</small></span></li>
      </ul>
      <p className="op-saved" style={i(3)}><span>Saved</span><b className="sy-code">SP-D-9T3HXA</b></p>
    </Phone>
  );
}

/** The plot, with the visit landing on it: the team walks to the dog and a pin drops where it stands. */
export function HeroScene() {
  return (
    <Scene art="plot" eager sizes="(max-width: 960px) 110vw, 62vw" className="op-hero" card={<CapturePhone />}
      pins={(m) => [{ at: [thing(m, "d-plot-1").at[0] + 86, thing(m, "d-plot-1").at[1] + 6], text: "SP-D-9T3HXA", tone: "id", i: 9 }, { at: [thing(m, "team-1").at[0] - 30, thing(m, "team-1").at[1] - 12], text: "Field team", tone: "name", i: 1 }]}>
      {(m) => { const d = thing(m, "d-plot-1"), t = thing(m, "team-1"); return <>
        <path className="fx-route is-blue" pathLength={1} d={arc(t.base, d.base, 0.3)} />
        <ellipse className="fx-ring" style={i(8)} cx={d.base[0]} cy={d.base[1]} rx="46" ry="28.5" />
        <g className="op-pin" transform={`translate(${d.at[0]} ${d.at[1] - 6})`}><g><path d="M0 0C-13 -17 -21 -29 -21 -43A21 21 0 1 1 21 -43C21 -29 13 -17 0 0Z" /><circle cx="0" cy="-43" r="7.5" /></g></g>
      </>; }}
    </Scene>
  );
}

const STOPS: [string, string, string, string][] = [
  ["Post-operative check", "SP-D-4K7M2Q, vacant plot", "Day 3", "is-warn"],
  ["Draft to confirm", "New capture, the banyan", "Review", "is-blue"],
  ["Hospital follow-up", "Market street, asked two days ago", "Visit", "is-blue"],
];

/** Step one of the day: the team's own list, on the phone it will carry. */
export function MorningQueue() {
  return (
    <div className="op-morn">
      <Phone label="The day's stops on a field team's phone. Sample data.">
        <div className="op-ph-bar"><b>Today</b><span className="op-chip">3 stops</span></div>
        <ol className="op-stops">{STOPS.map(([t, r, n, c], k) => <li key={t} style={i(k)}><i aria-hidden>{k + 1}</i><span><b>{t}</b><small>{r}</small></span><em className={`sy-v ${c}`}>{n}</em></li>)}</ol>
        <p className="op-saved op-start"><span>Start the route</span><b>8:30 am</b></p>
      </Phone>
      <ul className="op-morn-side" aria-hidden>
        <li style={i(3)}><b>Priority order</b>Due checks are listed first, followed by drafts and then requests.</li>
        <li style={i(4)}><b>Reason for each stop</b>The record opens with the fields to capture on arrival.</li>
        <li style={i(5)}><b>Shared with the office</b>The coordinator works from the same list as the field team.</li>
      </ul>
    </div>
  );
}

/** Step two: the route, drawn on the street the team will walk. */
export function RouteScene() {
  return (
    <Scene art="banyan" sizes="(max-width: 960px) 100vw, 60vw" className="op-route"
      pins={(m) => [
        { at: [thing(m, "d-plot-2").at[0] + 10, thing(m, "d-plot-2").at[1] - 10], text: "1  Post-operative check", tone: "id", i: 2 },
        { at: [thing(m, "d-banyan-1").at[0], thing(m, "d-banyan-1").at[1] - 12], text: "2  Draft to confirm", tone: "id", i: 5 },
        { at: [thing(m, "d-market-1").at[0] + 30, thing(m, "d-market-1").at[1] - 12], text: "3  Hospital follow-up", tone: "flame", i: 8 },
      ]}>
      {(m) => { const a = thing(m, "team-1").base, b = thing(m, "d-plot-2").base, c = thing(m, "d-banyan-1").base, d = thing(m, "d-market-1").base; return <>
        <path className="fx-route is-blue op-route-l" pathLength={1} d={arc(a, b, -0.3)} />
        <path className="fx-route is-blue op-route-l" style={i(2)} pathLength={1} d={arc(b, c, 0.22)} />
        <path className="fx-route is-blue op-route-l" style={i(4)} pathLength={1} d={arc(c, d, 0.26)} />
        {[b, c, d].map((p, k) => <ellipse key={k} className={`fx-ring${k === 2 ? " is-flame" : ""}`} style={i(3 + k * 4)} cx={p[0]} cy={p[1]} rx="40" ry="24.8" />)}
        <ellipse className="fx-ring is-fill" cx={a[0]} cy={a[1]} rx="12" ry="7.4" />
      </>; }}
    </Scene>
  );
}

const SHOTS: { art: Exclude<ArtName, "panorama">; focus: [number, number]; zoom: number; pin?: boolean }[] = [
  { art: "plot", focus: focusOf("plot", "d-plot-1", 8), zoom: 5 },
  { art: "centre", focus: focusOf("centre", "vet", 20), zoom: 3.4 },
  { art: "banyan", focus: focusOf("banyan", "d-banyan-1", 10), zoom: 5.4 },
  { art: "plot", focus: focusOf("plot", "d-plot-2", 8), zoom: 4.6 },
  { art: "plot", focus: focusOf("plot", "plot", 30), zoom: 1.9, pin: true },
];

/** Step three: the same phone with no signal, then sending what it kept. */
export function SyncPhone() {
  return (
    <Reveal className="op-sync">
      <Phone label="A phone saving records without signal, then sending them. Sample data.">
        <div className="op-ph-bar"><b>Visits</b>
          <span className="op-swap"><span className="op-chip is-warn op-s-off"><CloudOff size={11} aria-hidden />No signal</span><span className="op-chip is-blue op-s-syn"><RefreshCw size={11} aria-hidden />Sending</span><span className="op-chip is-ok op-s-ok"><Wifi size={11} aria-hidden />All sent</span></span>
        </div>
        <ul className="op-sync-list">
          {[["SP-D-9T3HXA", "Capture, vacant plot", "9:12"], ["SP-D-4K7M2Q", "Post-operative check", "9:31"], ["SP-D-R5VJ8E", "Release, photo and place", "9:54"]].map(([id, what, at], k) => (
            <li key={id} style={i(k)}><Crop art={SHOTS[k === 1 ? 2 : k === 2 ? 3 : 0].art} focus={SHOTS[k === 1 ? 2 : k === 2 ? 3 : 0].focus} zoom={6} ratio="1 / 1" /><span><b className="sy-code">{id}</b><small>{what}</small></span><em><span className="op-l-kept">On this phone</span><span className="op-l-sent"><Check size={11} aria-hidden />Sent</span></em><time>{at}</time></li>
          ))}
        </ul>
        <div className="op-sync-bar" aria-hidden><i /></div>
        <p className="op-sync-say"><span className="op-s-off">3 records are stored on this phone.</span><span className="op-s-ok">3 records have reached the office in the order they were made.</span></p>
      </Phone>
      <div className="op-sync-side" aria-hidden>
        <span className="op-tower"><i /><i /><i /></span>
        <p><b>9:12</b>The phone is out of range and saves records locally.</p>
        <p><b>10:05</b>The phone is back in range and synchronises the saved records.</p>
      </div>
    </Reveal>
  );
}

/** Step four: one animal's five pieces of evidence, each arriving, until the unit is ready to claim. */
export function EvidenceBoard() {
  return (
    <Reveal className="op-ev">
      <header><span><b className="sy-code">SP-D-9T3HXA</b><small>Sterilisation, unit ABC-0923</small></span><em><b>{EVIDENCE.length} of {EVIDENCE.length}</b> on record</em></header>
      <ul>{EVIDENCE.map((e, k) => (
        <li key={e} style={i(k)}>
          <Crop art={SHOTS[k].art} focus={SHOTS[k].focus} zoom={SHOTS[k].zoom} ratio="1 / 1">{SHOTS[k].pin ? <MapPin className="op-ev-pin" size={22} aria-hidden /> : null}</Crop>
          <span><i aria-hidden><Check size={11} /></i>{e}</span>
        </li>
      ))}
        <li className="op-ev-done" style={i(EVIDENCE.length)}><FileCheck2 size={22} aria-hidden /><b>Ready to claim</b><small>Goes into September&apos;s package</small></li>
      </ul>
    </Reveal>
  );
}

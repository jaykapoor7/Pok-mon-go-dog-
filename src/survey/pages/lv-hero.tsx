/* The livestock hero: the block with a day's work drawn on it. A route
   leaves the veterinary post and calls at three herds; the other herds
   show whether this round has reached them; one herd's register card is
   open beside the map. Demo data. */

import type { CSSProperties } from "react";
import { Reveal } from "../fx/Reveal";
import { LV_H, LV_HERDS, LV_POST, LV_VILLAGES, LV_W, LvBlock, lvHerd } from "./lv-block";

const pos = (at: [number, number], dy = 0): CSSProperties => ({ left: `${Math.round((at[0] / LV_W) * 1000) / 10}%`, top: `${Math.round(((at[1] + dy) / LV_H) * 1000) / 10}%` });
const STOPS = ["044", "041", "049"];
const STATE: Record<string, "done" | "due"> = { "036": "done", "038": "done", "039": "due", "047": "due" };
const [a, b, c] = STOPS.map((s) => lvHerd(s).at);
const LEGS = [`M${LV_POST.at[0]} ${LV_POST.at[1]} Q940 320 ${a[0]} ${a[1]}`, `M${a[0]} ${a[1]} Q880 590 ${b[0]} ${b[1]}`, `M${b[0]} ${b[1]} Q640 730 ${c[0]} ${c[1]}`];

function Register() {
  return (
    <div className="sy-card lv-reg">
      <header><b className="sy-code">Herd 041</b><span className="lv-demo">Demo data</span></header>
      <h2>Village D, west fields</h2>
      <p className="sy-card-sub">46 animals: 34 cattle, 12 goats</p>
      <p className="lv-reg-bar" role="img" aria-label="41 of 46 animals vaccinated this round"><i style={{ "--v": 41 / 46 } as CSSProperties} /><span><b>41 of 46</b> vaccinated this round</span></p>
      <dl>
        <div><dt>Last visit</dt><dd>12 Mar</dd></div>
        <div><dt>Sample</dt><dd><span className="sy-code">S-2231</span><em className="sy-v is-warn">At laboratory</em></dd></div>
        <div><dt>Next due</dt><dd>5 animals, 26 Mar</dd></div>
      </dl>
    </div>
  );
}

export function LvHero() {
  return (
    <Reveal className="lv-hero">
      <div className="lv-hero-box" role="img" aria-label="A drawn rural block with four villages, a river and seven herds. Today's route runs from the veterinary post to Herd 044, Herd 041 and Herd 049. Two herds are visited this round and two are due. Demo data.">
        <LvBlock>
          {LEGS.map((d, k) => <path key={k} className="lv-route" style={{ "--i": k } as CSSProperties} pathLength={1} d={d} />)}
          <ellipse className="lv-halo" cx={b[0]} cy={b[1]} rx="52" ry="44" />
        </LvBlock>
        <div className="lv-pins" aria-hidden>
          {LV_VILLAGES.map((v) => <span key={v.id} className="lv-name" style={pos(v.at, -62)}>{v.name}</span>)}
          <span className="lv-pin is-post" style={pos(LV_POST.at, -20)}>Veterinary post</span>
          {LV_HERDS.map((h) => { const n = STOPS.indexOf(h.id); return n >= 0
            ? <span key={h.id} className={`lv-pin is-stop${h.id === "041" ? " is-open" : ""}`} style={{ ...pos(h.at, -34), "--i": n } as CSSProperties}><i>{n + 1}</i>{h.name}</span>
            : <span key={h.id} className={`lv-pin is-${STATE[h.id]}`} style={pos(h.at, -34)}><i />{h.name}</span>; })}
        </div>
      </div>
      <Register />
      <ul className="lv-hero-key" aria-label="Legend">
        <li><i className="is-stop">1</i>Today&apos;s route</li>
        <li><i className="is-done" />Visited this round</li>
        <li><i className="is-due" />Visit due</li>
      </ul>
    </Reveal>
  );
}

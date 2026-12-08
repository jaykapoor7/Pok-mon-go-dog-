"use client";

/* One bite report, followed like a thread.

   Four stops: the report at the hospital desk, the animal it was linked
   to, that animal's vaccination, and the area around it. Choosing a stop
   moves the painting to it, draws the line that led there and opens that
   record beside it. The first time it is seen it walks the thread once;
   any touch stops that. The area's counts are counted from the painting:
   the dogs standing within twenty metres, and which of them are notched. */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { projector, ring } from "../geo";
import { bend } from "./ph-bend";
import { Painting } from "../Painting";
import { dogs, manifest, thing } from "../fx/Scene";
import { useInView } from "../fx/useInView";
import { DOG } from "../story";

const H = manifest("hospital");
const P = thing(H, "patient"), D = thing(H, "d-banyan-3"), A = thing(H, "abc");
const AREA_MAP: [number, number] = [-3, -28], AREA_R = 20;
const AREA_C = projector(H)(AREA_MAP[0], AREA_MAP[1]);
const AREA = ring(H, AREA_R);
const NEAR = dogs(H).filter((d) => Math.hypot(d.map[0] - AREA_MAP[0], d.map[1] - AREA_MAP[1]) <= AREA_R);
const VACC = NEAR.filter((d) => d.tag === "notch").length;

type Row = [string, string, ("ok" | "warn" | "hid")?];
const STOPS: { name: string; code: string; title: string; focus: number[]; zoom: number; rows: Row[]; note: string }[] = [
  { name: "Report", code: "Bite report 0412", title: "A bite is reported at the hospital desk", focus: P.base, zoom: 1.9,
    rows: [["Reported", "21 Sep 2026, government hospital"], ["Where it happened", "Market street, near the banyan"], ["Patient", "Stays in the hospital's system", "hid"], ["Dose course", "Started, day 0 given", "ok"]],
    note: "The report carries a place and a time. It carries no name." },
  { name: "Animal", code: DOG.id, title: "The report is linked to one animal", focus: D.base, zoom: 2.3,
    rows: [["Animal", `${DOG.what}. ${DOG.coat}`], ["Usually seen", DOG.place], ["Linked by", "Field coordinator, confirmed", "ok"], ["Observation", "Day 4 of 10, alive and well", "ok"]],
    note: "The field team gets the place and the description, and finds the animal on record." },
  { name: "Vaccination", code: "Vaccination record", title: "Its vaccination is already on record", focus: A.base, zoom: 1.9,
    rows: [["Rabies vaccine", `Given ${DOG.vaccinated}`, "ok"], ["Given at", "Animal birth control centre"], ["Signed off", "Veterinarian, on the surgery register", "ok"], ["Next due", DOG.due]],
    note: "The hospital sees that the animal is vaccinated and when. It never sees the centre's claim." },
  { name: "Area", code: "The banyan area", title: "The area shows what to do next", focus: [H.w / 2, H.h / 2], zoom: 1,
    rows: [["Animals on record", `${NEAR.length}, within ${AREA_R} m`], ["Vaccinated", `${VACC} of ${NEAR.length}`, "ok"], ["No vaccination record", `${NEAR.length - VACC} animals`, "warn"], ["Bite reports, September", "1"]],
    note: "Two animals here have no vaccination on record. The field team sees them as follow-up." },
];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const r2 = (n: number) => Math.round(n * 100) / 100;
function camera(i: number) {
  const s = STOPS[i], z = s.zoom;
  return { z, tx: r2(clamp(0.5 - (s.focus[0] / H.w) * z, 1 - z, 0) * 100), ty: r2(clamp(0.5 - (s.focus[1] / H.h) * z, 1 - z, 0) * 100) };
}

export function PhTrace() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, "0px 0px -35% 0px");
  const [stop, setStop] = useState(0);
  const [auto, setAuto] = useState(false);
  const began = useRef(false);

  useEffect(() => {
    if (!seen || began.current) return;
    began.current = true;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setAuto(true);
  }, [seen]);
  useEffect(() => {
    if (!auto) return;
    const id = window.setTimeout(() => { if (stop < STOPS.length - 1) setStop(stop + 1); else setAuto(false); }, stop === 0 ? 2200 : 3000);
    return () => window.clearTimeout(id);
  }, [auto, stop]);

  const pick = (i: number) => { setAuto(false); setStop(i); };
  const cam = camera(stop);
  const pin = (p: number[], dy = 0): CSSProperties => ({ left: `${r2((p[0] / H.w) * cam.z * 100 + cam.tx)}%`, top: `${r2(((p[1] + dy) / H.h) * cam.z * 100 + cam.ty)}%` });
  const s = STOPS[stop];

  return (
    <div ref={root} className={`ph-trace${seen ? " is-in" : ""}`} data-stop={stop}>
      <div className="ph-trace-stage">
        <div className="ph-trace-cam" style={{ transform: `translate(${cam.tx}%, ${cam.ty}%) scale(${cam.z})` }}>
          <Painting name="hospital" sizes="(max-width: 960px) 180vw, 1500px" />
          <svg viewBox={`0 0 ${H.w} ${H.h}`} aria-hidden focusable="false">
            <g className={`ph-t-l${stop >= 3 ? " is-on" : ""}`}>
              <ellipse className="ph-t-area" cx={AREA_C[0]} cy={AREA_C[1]} rx={AREA.rx} ry={AREA.ry} />
              {NEAR.map((d) => <ellipse key={d.id} className={`ph-t-dot${d.tag === "notch" ? " is-vac" : ""}`} cx={d.base[0]} cy={d.base[1]} rx="17" ry="10.5" />)}
            </g>
            <path className={`ph-t-route is-neem${stop >= 2 ? " is-on" : ""}`} pathLength={1} d={bend(D.base, A.base, -0.22)} />
            <path className={`ph-t-route${stop >= 1 ? " is-on" : ""}`} pathLength={1} d={bend(P.base, D.base, -0.2)} />
            <ellipse className={`ph-t-ring is-neem${stop >= 2 ? " is-on" : ""}`} cx={A.base[0]} cy={A.base[1]} rx="60" ry="37" />
            <ellipse className={`ph-t-ring is-blue${stop >= 1 ? " is-on" : ""}`} cx={D.base[0]} cy={D.base[1]} rx="24" ry="15" />
            <ellipse className="ph-t-ring is-flame is-on" cx={P.base[0]} cy={P.base[1]} rx="26" ry="16" />
            <ellipse className="ph-t-core" cx={P.base[0]} cy={P.base[1]} rx="7" ry="4.4" />
          </svg>
        </div>
        <div className="ph-trace-pins" aria-hidden>
          <span className="sy-tag is-flame is-on" style={pin(P.at, -8)}>Bite report 0412</span>
          <span className={`sy-tag is-id${stop >= 1 ? " is-on" : ""}`} style={pin(D.at, -10)}>{DOG.id}</span>
          <span className={`sy-tag ph-tag-neem${stop >= 2 ? " is-on" : ""}`} style={pin(A.at, -6)}>Vaccinated {DOG.vaccinated.replace(" 2026", "")}</span>
          <span className={`sy-name${stop >= 3 ? " is-on" : ""}`} style={pin([AREA_C[0], AREA_C[1] - AREA.ry], -10)}>The banyan area</span>
        </div>
      </div>

      <div className="ph-trace-side">
        <ol className="ph-thread" aria-label="The stops along this bite report">
          {STOPS.map((x, i) => (
            <li key={x.name} className={stop === i ? "is-on" : stop > i ? "is-past" : undefined}>
              <button type="button" onClick={() => pick(i)} aria-current={stop === i ? "step" : undefined}>
                <i aria-hidden />
                <b>{x.name}</b>
              </button>
            </li>
          ))}
        </ol>
        <div className="ph-trace-rec" aria-live="polite" key={stop}>
          <p className="ph-trace-code">{s.code}</p>
          <h3>{s.title}</h3>
          <dl>
            {s.rows.map(([k, v, tone]) => <div key={k}><dt>{k}</dt><dd className={tone ? `is-${tone}` : undefined}>{v}</dd></div>)}
          </dl>
          <p>{s.note}</p>
        </div>
        <div className="ph-trace-nav">
          <button type="button" onClick={() => pick(Math.max(0, stop - 1))} disabled={stop === 0}>Back</button>
          <button type="button" className="is-next" onClick={() => pick(stop === STOPS.length - 1 ? 0 : stop + 1)}>{stop === STOPS.length - 1 ? "Start again" : `Follow it to the ${STOPS[stop + 1].name.toLowerCase()}`}</button>
        </div>
      </div>
    </div>
  );
}

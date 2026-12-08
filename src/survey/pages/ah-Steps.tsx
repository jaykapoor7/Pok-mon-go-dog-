/* One animal through a programme, as five pictures for the step story.

   Each picture is the same painted centre seen from where that step
   happens, with the thing the step leaves behind laid over it: a phone
   capture, a signed register line, a vaccination card beside the ear
   notch, a recovery chart, and the release point set against the catch
   point. The animal is the one the rest of the site follows, so its
   release photograph is missing here as it is everywhere else. */

import { Camera, Check, MapPin, TriangleAlert, WifiOff } from "lucide-react";
import { Reveal } from "../fx/Reveal";
import { thing } from "../fx/Scene";
import { DOG } from "../story";
import { AhShot } from "./ah-Shot";
import { bend } from "./ph-bend";

const short = (d: string) => d.replace(" 2026", "");
const brackets = (c: number[], w: number, h: number, n = 9) => {
  const [x, y] = [c[0] - w / 2, c[1] - h / 2];
  return `M${x} ${y + n}V${y}H${x + n}M${x + w - n} ${y}H${x + w}V${y + n}M${x + w} ${y + h - n}V${y + h}H${x + w - n}M${x + n} ${y + h}H${x}V${y + h - n}`;
};

export function AhCatch() {
  return (
    <Reveal className="ah-fig is-catch">
      <AhShot art="centre" zoom={2.2} focus={(m) => [thing(m, "d-plot-1").base[0] + 150, thing(m, "d-plot-1").base[1] + 20]}
        pins={(m) => [{ at: [thing(m, "d-plot-1").at[0], thing(m, "d-plot-1").at[1] - 22], text: "Caught here, 1 Sep", tone: "id" }]}>
        {(m) => { const d = thing(m, "d-plot-1"); return <>
          <path className="ah-brackets" d={brackets([d.at[0], d.at[1] + 8], 50, 46)} />
        </>; }}
      </AhShot>
      <div className="ah-over ah-phone">
        <div className="ah-phone-top"><span>New capture</span><em><WifiOff size={11} aria-hidden />No signal</em></div>
        <AhShot art="centre" className="ah-phone-photo" ratio={1.25} zoom={5} sizes="900px" focus={(m) => [thing(m, "d-plot-1").at[0], thing(m, "d-plot-1").at[1] + 6]} />
        <ul>
          <li><Camera size={13} aria-hidden /><span>Photograph</span><b>Taken</b></li>
          <li><MapPin size={13} aria-hidden /><span>Place and time</span><b>1 Sep, 6:52 am</b></li>
          <li><Check size={13} strokeWidth={2.6} aria-hidden /><span>Animal</span><b className="sy-code">{DOG.id}</b></li>
        </ul>
        <p>Saved on the phone. Sends when there is signal.</p>
      </div>
    </Reveal>
  );
}

export function AhSurgery() {
  return (
    <Reveal className="ah-fig is-surgery">
      <AhShot art="centre" zoom={2.1} focus={(m) => [thing(m, "abc").base[0] + 10, thing(m, "abc").base[1] + 10]}
        pins={(m) => [{ at: [thing(m, "abc").at[0] - 90, thing(m, "abc").at[1] + 30], text: "Operating theatre", tone: "name" }, { at: [thing(m, "vet").at[0], thing(m, "vet").at[1] - 12], text: "Veterinarian" }]}>
        {(m) => <ellipse className="fx-ring is-neem" cx={thing(m, "vet").base[0]} cy={thing(m, "vet").base[1]} rx="22" ry="13.6" />}
      </AhShot>
      <div className="ah-over ah-paper">
        <p className="ah-paper-h">Surgery register<em>Line 14</em></p>
        <dl>
          <div><dt>Animal</dt><dd className="sy-code">{DOG.id}</dd></div>
          <div><dt>Procedure</dt><dd>Sterilisation</dd></div>
          <div><dt>Date</dt><dd>{DOG.sterilised}</dd></div>
        </dl>
        <div className="ah-sign">
          <span>Veterinarian</span>
          <svg viewBox="0 0 180 54" aria-hidden focusable="false"><path pathLength={1} d="M8 38c10-22 18-30 22-22s-8 30-2 26 14-26 20-24-4 22 2 20 12-18 18-16 0 16 6 14 14-20 22-18-6 18 2 18 22-8 40-12M20 46c40-6 90-8 140-8" /></svg>
          <i className="ah-stamp"><Check size={12} strokeWidth={3} aria-hidden />Signed off</i>
        </div>
        <p className="ah-paper-f">A unit without this sign-off fails its check.</p>
      </div>
    </Reveal>
  );
}

export function AhVaccine() {
  return (
    <Reveal className="ah-fig is-vaccine">
      <AhShot art="centre" zoom={2.6} focus={(m) => [thing(m, "handler").base[0] + 110, thing(m, "handler").base[1] - 60]}
        pins={(m) => [{ at: [thing(m, "handler").at[0], thing(m, "handler").at[1] - 12], text: "Vaccinated before it leaves", tone: "neem" }]}>
        {(m) => <ellipse className="fx-ring is-neem" cx={thing(m, "handler").base[0]} cy={thing(m, "handler").base[1]} rx="22" ry="13.6" />}
      </AhShot>
      <div className="ah-over ah-vac">
        <p className="ah-paper-h">Rabies vaccination<em>Card</em></p>
        <div className="ah-vac-body">
          <svg className="ah-ear" viewBox="0 0 80 80" aria-hidden focusable="false">
            <path className="ah-ear-shape" d="M16 66C14 44 22 22 44 10c4 10 12 14 14 22l-9 3 11 6c0 12-8 22-22 27-8 2-16 2-22-2z" />
            <path className="ah-ear-in" d="M26 60c0-14 6-28 16-36" />
            <circle className="ah-ear-ring" cx="55" cy="36" r="13" />
          </svg>
          <svg viewBox="0 0 80 80" aria-hidden focusable="false">
            <circle className="ah-dial-bg" cx="40" cy="40" r="32" />
            <circle className="ah-dial" cx="40" cy="40" r="32" pathLength={1} transform="rotate(-90 40 40)" />
            <text x="40" y="38" textAnchor="middle">12</text><text className="is-s" x="40" y="51" textAnchor="middle">months</text>
          </svg>
          <dl>
            <div><dt>Given</dt><dd>{DOG.vaccinated}</dd></div>
            <div><dt>Next due</dt><dd>{DOG.due}</dd></div>
            <div><dt>Ear notch</dt><dd>Photographed</dd></div>
          </dl>
        </div>
        <p className="ah-paper-f">Counts toward vaccination coverage for its area.</p>
      </div>
    </Reveal>
  );
}

const SLOTS = ["2 Sep pm", "3 Sep am", "3 Sep pm", "4 Sep am", "4 Sep pm"];
const CHECKS: [string, number[]][] = [["Eating", [0, 1, 1, 1, 1]], ["Wound clean", [1, 1, 1, 1, 1]], ["Moving well", [0, 0, 1, 1, 1]]];

export function AhRecovery() {
  return (
    <Reveal className="ah-fig is-recovery">
      <AhShot art="centre" zoom={2.2} focus={(m) => [thing(m, "d-abc-1").base[0] + 130, thing(m, "d-abc-1").base[1] + 50]}
        pins={(m) => [{ at: [thing(m, "d-abc-1").base[0] + 30, thing(m, "d-abc-1").base[1] - 6], text: "Recovery kennels", tone: "name" }, { at: [thing(m, "d-abc-1").base[0] - 60, thing(m, "d-abc-1").base[1] + 12], text: "In recovery, 2 to 4 Sep", tone: "neem" }]} />
      <div className="ah-over ah-rec">
        <p className="ah-paper-h">Post-operative checks<em className="sy-code">{DOG.id}</em></p>
        <div className="ah-rec-grid" role="img" aria-label="Twice-daily checks from 2 to 4 September. All three checks pass from 3 September, afternoon.">
          <span />{SLOTS.map((s) => <span key={s} className="ah-rec-day">{s}</span>)}
          {CHECKS.map(([name, row], r) => [<span key={name} className="ah-rec-name">{name}</span>, ...row.map((ok, c) => <i key={`${name}${c}`} className={ok ? "is-ok" : "is-wait"} style={{ ["--i" as string]: c * 3 + r }} />)])}
        </div>
        <p className="ah-rec-fit"><Check size={14} strokeWidth={2.8} aria-hidden /><b>Fit for release</b>4 Sep, by the veterinarian</p>
      </div>
    </Reveal>
  );
}

export function AhRelease() {
  return (
    <Reveal className="ah-fig is-release">
      <AhShot art="centre" zoom={1.75} focus={(m) => [(thing(m, "d-plot-1").base[0] + thing(m, "abc").base[0]) / 2 - 20, (thing(m, "d-plot-1").base[1] + thing(m, "abc").base[1]) / 2 - 20]}
        pins={(m) => [{ at: [thing(m, "d-plot-1").at[0], thing(m, "d-plot-1").at[1] - 30], text: `Released ${short(DOG.released)}, where it was caught`, tone: "id" }]}>
        {(m) => { const d = thing(m, "d-plot-1"), a = thing(m, "abc"), v = thing(m, "van"); return <>
          <path className="fx-route is-blue" pathLength={1} d={bend(a.base, v.base, 0.3)} />
          <path className="fx-route is-blue" style={{ ["--i" as string]: 3 }} pathLength={1} d={bend(v.base, d.base, -0.24)} />
          <ellipse className="ah-catchpt" cx={d.base[0]} cy={d.base[1]} rx="44" ry="27.3" />
          <ellipse className="fx-ring is-fill" style={{ ["--i" as string]: 30 }} cx={d.base[0]} cy={d.base[1]} rx="9" ry="5.6" />
        </>; }}
      </AhShot>
      <div className="ah-over ah-rel">
        <p className="ah-paper-h">Release<em>{short(DOG.released)}</em></p>
        <ul>
          <li className="is-ok"><Check size={13} strokeWidth={2.8} aria-hidden /><span><b>Release location</b>4 m from the catch point</span></li>
          <li className="is-none"><TriangleAlert size={13} aria-hidden /><span><b>Release photo</b>Not recorded</span></li>
        </ul>
        <p className="ah-paper-f">4 of 5 pieces of evidence. The unit is flagged until the photo is added.</p>
      </div>
    </Reveal>
  );
}

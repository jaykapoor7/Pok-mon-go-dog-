/* One field visit, as four pictures for the step story. Each is the same
   drawn block seen from where the step happens, with what the step
   leaves behind laid over it: the visit opened on a phone, the animals
   examined one by one, the sample's label on its way to the laboratory,
   and the herd's record with the result on it. Herd 041 throughout. */

import type { CSSProperties, ReactNode } from "react";
import { Check, FlaskConical, MapPin, Syringe, Users, WifiOff } from "lucide-react";
import { Reveal } from "../fx/Reveal";
import { LV_POST, LvBlock, lvHerd } from "./lv-block";

const H = lvHerd("041").at;
const i = (n: number) => ({ "--i": n } as CSSProperties);

/* `label` names a place on the map, at a point in the block's own units */
function Fig({ view, name, draw, label, children }: { view: [number, number, number, number]; name: string; draw?: ReactNode; label?: { at: [number, number]; text: string }; children: ReactNode }) {
  return (
    <Reveal className={`lv-fig is-${name}`}>
      <div className="lv-fig-map">
        <LvBlock view={view} grain={false}>{draw}</LvBlock>
        {label ? <span className="lv-fig-lab" style={{ left: `${Math.round(((label.at[0] - view[0]) / view[2]) * 1000) / 10}%`, top: `${Math.round(((label.at[1] - view[1]) / view[3]) * 1000) / 10}%` }}>{label.text}</span> : null}
      </div>
      {children}
    </Reveal>
  );
}
function Phone({ title, chip, children, foot }: { title: string; chip: ReactNode; children: ReactNode; foot: ReactNode }) {
  return (
    <div className="lv-over lv-ph">
      <div className="lv-ph-in">
        <p className="lv-ph-bar"><b>{title}</b><em>{chip}</em></p>
        {children}
        <p className="lv-ph-foot">{foot}</p>
      </div>
    </div>
  );
}

export function LvVisit() {
  return (
    <Fig name="visit" view={[395, 440, 520, 325]} draw={<><ellipse className="lv-halo is-in" cx={H[0]} cy={H[1]} rx="46" ry="39" /><path className="lv-route is-in" d={`M930 640 Q780 640 ${H[0] + 44} ${H[1]}`} /></>}>
      <Phone title="Visit, Herd 041" chip={<><WifiOff size={11} aria-hidden />No signal</>} foot="Saved on the phone. Sends when there is signal.">
        <ul className="lv-ph-list">
          <li style={i(0)}><MapPin size={14} aria-hidden /><span>Place and time</span><b>12 Mar, 9:40 am</b></li>
          <li style={i(1)}><Users size={14} aria-hidden /><span>Keeper present</span><b>Yes</b></li>
          <li style={i(2)}><Check size={14} strokeWidth={2.6} aria-hidden /><span>Animals counted</span><b>46</b></li>
        </ul>
      </Phone>
    </Fig>
  );
}

const TAGS: [string, string, "ok" | "blue" | "none"][] = [["041-05", "Examined, vaccinated", "ok"], ["041-06", "Examined, vaccinated", "ok"], ["041-07", "Vaccinated, sample taken", "blue"], ["041-08", "Examined, vaccinated", "ok"], ["041-09", "Not presented", "none"]];
export function LvAnimals() {
  return (
    <Fig name="animals" view={[485, 510, 300, 188]} draw={<ellipse className="lv-halo is-in" cx={H[0]} cy={H[1]} rx="40" ry="34" />}>
      <Phone title="Animals, Herd 041" chip="41 of 46" foot="5 animals not presented stay due on the herd.">
        <ul className="lv-ph-tags">
          {TAGS.map(([tag, what, tone], k) => <li key={tag} style={i(k)}><b className="sy-code">{tag}</b><span>{what}</span><em className={`sy-v is-${tone}`}>{tone === "ok" ? <Syringe size={11} aria-hidden /> : tone === "blue" ? <FlaskConical size={11} aria-hidden /> : null}{tone === "none" ? "Due" : "Done"}</em></li>)}
        </ul>
      </Phone>
    </Fig>
  );
}

const CHAIN: [string, string][] = [["Taken", "12 Mar, 10:25 am"], ["Sealed", "12 Mar, 10:27 am"], ["Received", "13 Mar, Laboratory 2"]];
export function LvSample() {
  return (
    <Fig name="sample" view={[480, 200, 620, 388]} label={{ at: [LV_POST.at[0], LV_POST.at[1] - 40], text: "Veterinary post" }} draw={<><path className="lv-route is-in" d={`M${H[0]} ${H[1]} Q880 590 ${LV_POST.at[0] + 6} ${LV_POST.at[1] + 16}`} /><ellipse className="lv-halo is-in" cx={LV_POST.at[0]} cy={LV_POST.at[1]} rx="34" ry="28" /><ellipse className="lv-halo is-in is-thin" cx={H[0]} cy={H[1]} rx="40" ry="34" /></>}>
      <div className="lv-over lv-paper">
        <p className="lv-paper-h">Sample<em className="sy-code">S-2231</em></p>
        <svg className="lv-code" viewBox="0 0 120 26" preserveAspectRatio="none" aria-hidden focusable="false">{[2, 3, 1, 4, 2, 1, 3, 2, 4, 1, 2, 3, 1, 2, 4, 3, 1, 2, 2, 3, 1, 4, 2, 1].reduce<{ x: number; out: ReactNode[] }>((s, w, k) => ({ x: s.x + w + 2, out: k % 2 === 0 || w > 2 ? [...s.out, <rect key={k} x={s.x} y="0" width={w} height="26" />] : s.out }), { x: 0, out: [] }).out}</svg>
        <dl>
          <div><dt>From</dt><dd>Tag 041-07, Herd 041</dd></div>
          {CHAIN.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <p className="lv-paper-f">The label carries the animal and the herd, so the result knows where to return.</p>
      </div>
    </Fig>
  );
}

const LINE: [string, string, string][] = [["12 Mar", "Visit recorded", "46 animals counted"], ["12 Mar", "Vaccinated", "41 of 46"], ["13 Mar", "Sample S-2231 received", "Laboratory 2"], ["15 Mar", "Result linked", "Not detected"]];
export function LvResult() {
  return (
    <Fig name="result" view={[330, 400, 640, 400]} draw={<><ellipse className="lv-halo is-in" cx={H[0]} cy={H[1]} rx="46" ry="39" /><path className="lv-route is-in" d={`M930 520 Q800 560 ${H[0] + 46} ${H[1] - 6}`} /></>}>
      <div className="lv-over lv-paper lv-rec">
        <p className="lv-paper-h">Herd 041<em>Record</em></p>
        <ol>{LINE.map(([d, t, v], k) => <li key={t} className={k === 3 ? "is-new" : undefined} style={i(k)}><time>{d}</time><span><b>{t}</b>{v}</span></li>)}</ol>
        <p className="lv-paper-f">5 animals are still due. The next visit is already on the plan.</p>
      </div>
    </Fig>
  );
}

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import officeJson from "./art/office.json";
import { at, type Man } from "./geo";
import { Painting } from "./Painting";
import { StageMark } from "./PlatformBits";
import { Review } from "./Review";

/* Sheet 06: Chakra, institutional operations. Government procurement is
   where StrayPaw is bought: an office that pays by the unit checks each
   unit before it pays. The six stations are the whole cycle; the screen
   under them is the fifth, working, on illustrative records. The painted
   office stands over it, joined by one line. Review of packages runs on
   the demonstration site: the mark says so. */
type Thing = { id: string; at: number[]; base: number[] };
const M = officeJson as unknown as Man & { places: Thing[]; people: Thing[] };
const office = M.places.find((p) => p.id === "office") as Thing;
const clerk = M.people.find((p) => p.id === "clerk") as Thing;

const CHAIN: [string, string][] = [
  ["Contract", "Rates and required evidence, agreed once."],
  ["Work", "Done by the operator the programme funds."],
  ["Evidence", "Photographs, sign-offs and places, recorded as the work happens."],
  ["Claim", "One line per unit, linked to the animal."],
  ["Review", "Every line checked against the contract before an officer sees it."],
  ["Decision", "Accepted or returned, with a name and a reason."],
];

export function ReviewSheet() {
  return (
    <section className="sy-sec sy-office" data-sy-sheet="6" data-sy-name="Chakra" data-pf="chakra" aria-labelledby="sy-office-h">
      <div className="sy-wrap">
        <div className="sy-sh"><span className="sy-m"><b>06</b> Chakra <i>Institutional operations</i></span><span className="sy-m">Illustrative records</span></div>
        <div className="sy-office-head">
          <div className="sy-intro">
            <h2 id="sy-office-h" className="sy-h2">Pay for work that can be shown.</h2>
            <p className="sy-p is-lg">Chakra means wheel: plan, procure, carry out, verify, and again. Public programmes pay by the unit, so Chakra gives the paying office the same record the operator works on. Each claim arrives with its evidence, its veterinary sign-off and its contract rate, already checked. An officer decides each line, by name.</p>
          </div>
          <figure className="sy-office-art" aria-hidden>
            <Painting name="office" sizes="(max-width: 960px) 100vw, 640px" />
            <svg viewBox={`0 0 ${M.w} ${M.h}`}>
              <path className="sy-lead" d={`M${clerk.base[0]} ${clerk.base[1] + 4} V${M.h}`} />
              <ellipse className="sy-lead-ring" cx={clerk.base[0]} cy={clerk.base[1]} rx="30" ry="18.6" />
            </svg>
            <span className="sy-name" style={at(M, [office.at[0], office.at[1] - 14])}>Ward office</span>
            <span className="sy-tag is-id" style={at(M, [clerk.at[0], clerk.at[1] - 8])}>Reviewing officer</span>
          </figure>
        </div>
        <ol className="sy-chain" aria-label="From contract to payment decision">
          {CHAIN.map(([t, d], i) => <li key={t} className={i === 4 ? "is-on" : undefined}><span className="sy-m"><b>{i + 1}</b></span><b>{t}</b><span>{d}</span>{i === 4 ? <em>Shown below</em> : null}</li>)}
        </ol>
        <Review />
        <div className="sy-office-foot">
          <StageMark stage="staging" />
          <p className="sy-s">Review by a paying office runs on the demonstration site, with sample records. The office keeps its own payment system: Chakra records the decision, not the transfer.</p>
          <Link className="sy-link" href="/platforms/chakra">Chakra, in full<ArrowRight size={15} aria-hidden /></Link>
        </div>
      </div>
    </section>
  );
}

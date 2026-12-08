import Link from "next/link";
import { ArrowRight } from "lucide-react";
import officeJson from "./art/office.json";
import { at, type Man } from "./geo";
import { Painting } from "./Painting";
import { Review } from "./Review";

/* Sheet 06: Chakra, institutional operations. Government procurement is
   where Junewell is bought: an office that pays by the unit checks each
   unit before it pays. The six stations are the whole cycle; the screen
   under them is the fifth, working, on illustrative records. The painted
   office stands over it, joined by one line. Review of packages runs on
   the demonstration site: the mark says so. */
type Thing = { id: string; at: number[]; base: number[] };
const M = officeJson as unknown as Man & { places: Thing[]; people: Thing[] };
const office = M.places.find((p) => p.id === "office") as Thing;
const clerk = M.people.find((p) => p.id === "clerk") as Thing;

export function ReviewSheet() {
  return (
    <section className="sy-sec sy-office" data-sy-sheet="" data-sy-name="Chakra" data-pf="chakra" aria-labelledby="sy-office-h">
      <div className="sy-wrap">
        
        <div className="sy-office-head">
          <div className="sy-intro">
            <p className="fx-eyebrow">Chakra · Institutional operations</p>
            <h2 id="sy-office-h" className="fx-h2">Verify the work before you accept it.</h2>
            <p className="fx-p">Chakra runs operations on the same record the field works on. Every unit arrives with its evidence, sign-off and contract rate already checked. Accept what passes in one action and return the rest with a reason.</p>
            <div className="fx-more"><Link className="sy-link" href="/platforms/chakra">Explore Chakra<ArrowRight size={15} aria-hidden /></Link></div>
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
        <Review />
      </div>
    </section>
  );
}

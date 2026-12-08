import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Glyph } from "./PlatformBits";
import { PLATFORMS } from "./platforms";

/* Under the ward: the company in one band. What it is building (four
   platforms on one foundation) and the order it grows in, which is the
   commercial argument: procurement first, then the data that work
   produces, then what that data makes possible. */
const ORDER: [string, string][] = [
  ["Government procurement is the entry point.", "Public programmes already pay for work by the unit. StrayPaw is how an office checks that work before it pays."],
  ["Connected data is the foundation.", "Every programme run on the platform adds animals, places and events to one governed record."],
  ["Intelligence is the opportunity.", "With enough of a city on record, institutions can find better ways to operate, and test them."],
];

export function Thesis() {
  return (
    <section className="sy-thesis" aria-labelledby="sy-thesis-h">
      <div className="sy-wrap">
        <h2 id="sy-thesis-h" className="sy-thesis-h">Four platforms. One connected foundation.</h2>
        <ul className="sy-quad">
          {PLATFORMS.map((p) => (
            <li key={p.id} data-pf={p.id}>
              <Link href={p.href}>
                <Glyph id={p.id} />
                <span className="sy-quad-name">{p.name}<i>{p.means}</i></span>
                <span className="sy-m">{p.role}</span>
                <span className="sy-quad-line">{p.line}</span>
                <span className="sy-quad-go">{p.verb.replace(/\.$/, "")}<ArrowRight size={15} aria-hidden /></span>
              </Link>
            </li>
          ))}
        </ul>
        <ol className="sy-trio sy-thesis-order">
          {ORDER.map(([t, d], i) => <li key={t}><span className="sy-m"><b>{i + 1}</b></span><span className="sy-h3">{t}</span><span className="sy-s">{d}</span></li>)}
        </ol>
      </div>
    </section>
  );
}

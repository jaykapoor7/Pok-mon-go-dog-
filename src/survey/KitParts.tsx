/* ════════════════════════════════════════════════════════════════════
   The parts of the older page kit (src/sp4/site/kit.tsx, ProductPage.tsx)
   that the Survey system redraws rather than restyles.

   kit.css re-points that kit's tokens at the Survey palette and faces and
   redraws its parts on paper. Two places need other markup. The closing
   band: the kit centres it, a survey sheet sets the statement on the left
   and the next step beside it, as the homepage's last sheet does. And a
   product page's opening, which gains the painting of the place the page
   is about, so an inner page opens on the same ward as the homepage.

   The kit requires this module in the survey build only
   (process.env.MARKETING_EXPERIENCE, next.config.mjs), so neither these
   parts nor kit.css reach the other builds.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import type { ArtName } from "./art";
import { SV_FONTS } from "./fonts";
import { Painting } from "./Painting";
import "./kit.css";

/** What the kit's page wrapper carries: the Survey palette and faces. Never `.sy` itself, whose resets the kit's own buttons and product panels do not expect. */
export const KIT_CLASS = `sy-tokens sy-kit ${SV_FONTS}`;

type Cta = { href: string; label: string };

/** The kit's closing band, as a survey sheet: the statement, then what to do next. Same words, same links. */
export function KitClose({ a, b, sub, primary, secondary }: { a: ReactNode; b?: ReactNode; sub?: ReactNode; primary: Cta; secondary?: Cta | null }) {
  return (
    <section className="sy sy-kit-close" aria-labelledby="close-title">
      <div className="sy-wrap">
        <div className="sy-sh" aria-hidden><span className="sy-m"><b className="sy-kit-n" /></span></div>
        <div className={`sy-kit-close-in${sub ? "" : " is-bare"}`}>
          <h2 id="close-title" className="sy-h2">{a}{b && <>{" "}{b}</>}</h2>
          <div>
            {sub && <p className="sy-lede">{sub}</p>}
            <div className="sy-acts">
              <Link href={primary.href} className="sy-btn is-ink">{primary.label}<ArrowRight size={16} aria-hidden /></Link>
              {secondary && <Link href={secondary.href} className="sy-btn is-line">{secondary.label}</Link>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Which painting opens which product page, by the page's spec id. The
   pictures are of the illustrative ward (the margin says so on every
   page), so each is decoration to a screen reader. A page with no entry
   here opens without one. */
const HERO_ART: Record<string, ArtName> = {
  abc: "centre",
  arv: "centre",
  ngo: "plot",
  rc: "banyan",
  wa: "banyan",
  hosp: "hospital",
  funders: "tank",
  sec: "office",
  gov: "office",
};

/** The painting beside a product page's opening words. */
export function KitHeroArt({ id }: { id: string }) {
  const name = HERO_ART[id];
  if (!name) return null;
  return (
    <div className="sy-kit-art" aria-hidden>
      <Painting name={name} sizes="(max-width: 960px) min(92vw, 460px), 44vw" eager />
    </div>
  );
}

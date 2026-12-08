import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { LIVE_DEMO_PUBLIC, LIVE_DEMO_URL } from "@/lib/demo-site";
import { Painting } from "./Painting";

/* Sheet 10: begin. The ward once more, all of it, and the one thing to do
   next. How a pilot is scoped and priced repeats the page for municipal
   offices. */
export function Closing() {
  return (
    <section className="sy-close" data-sy-sheet="10" data-sy-name="Begin" aria-labelledby="sy-close-h">
      <div className="sy-wrap">
        <div className="sy-sh"><span className="sy-m"><b>10</b> Begin</span><span className="sy-m">One programme, one office</span></div>
        <div className="sy-close-in">
          <h2 id="sy-close-h" className="sy-h1">Start with one programme.</h2>
          <div>
            <p className="sy-lede">A first programme is scoped with the office and the operator it funds, before any work begins. It starts in Chakra, and everything it records stays yours.</p>
            <div className="sy-acts">
              <Link className="sy-btn is-ink" href="/demo">Book a demo<ArrowRight size={16} aria-hidden /></Link>
              {LIVE_DEMO_PUBLIC
                ? <a className="sy-btn is-line" href={LIVE_DEMO_URL}>Open the live demo<ArrowUpRight size={16} aria-hidden /></a>
                : <Link className="sy-btn is-line" href="/partner-apply">Partner with us</Link>}
            </div>
          </div>
        </div>
      </div>
      <div className="sy-close-art" aria-hidden>
        <Painting name="panorama" sizes="(max-width: 900px) 1500px, 118vw" />
      </div>
    </section>
  );
}

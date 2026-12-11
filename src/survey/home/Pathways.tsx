/* Section 06, work with us: the painted world again, seen whole, under one line. */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Painting } from "../Painting";
import "./pathways.css";

export function Pathways() {
  return (
    <section className="pw" data-sy-sheet="" data-sy-name="Work with us" aria-labelledby="pw-h">
      <div className="sy-wrap pw-in">
        <h2 id="pw-h" className="pw-h">A better understanding of life starts here.</h2>
        <p className="pw-p">Work with Junewell across institutional deployments, scientific research and data partnerships.</p>
        <div className="sy-acts pw-acts">
          <Link href="/studio" className="sy-btn is-ink">Explore Junewell<ArrowRight size={16} aria-hidden /></Link>
          <Link href="/contact" className="sy-btn is-line">Partner with us</Link>
        </div>
      </div>
      <div className="pw-art" aria-hidden><Painting name="world" sizes="100vw" scale={false} /></div>
    </section>
  );
}

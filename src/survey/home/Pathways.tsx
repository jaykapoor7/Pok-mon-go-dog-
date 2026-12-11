/* Section 07, work with us: one line, four ways in. */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Painting } from "../Painting";
import "./pathways.css";

const WAYS = [
  { h: "Governments and institutions", p: "Run and verify animal and public health programmes on one record.", href: "/for-governments", cta: "For governments" },
  { h: "Scientific collaborators", p: "Work with us on methods, models and studies over longitudinal field data.", href: "/research", cta: "Research partnerships" },
  { h: "Pharmaceutical and data partners", p: "Real-world evidence for veterinary and vaccine research, under owner permission.", href: "/applications/life-sciences", cta: "Life sciences" },
  { h: "Animal health and field organisations", p: "Record your work in the field and see what it adds up to.", href: "/for-ngos", cta: "For field organisations" },
];

export function Pathways() {
  return (
    <section className="pw" data-sy-sheet="" data-sy-name="Work with us" aria-labelledby="pw-h">
      <div className="pw-art" aria-hidden><Painting name="world" sizes="100vw" scale={false} /></div>
      <div className="sy-wrap pw-in">
        <h2 id="pw-h" className="pw-h">Let&apos;s build a better understanding of life.</h2>
        <ul className="pw-ways">
          {WAYS.map((w) => (
            <li key={w.h}>
              <h3>{w.h}</h3>
              <p>{w.p}</p>
              <Link href={w.href} className="sy-link">{w.cta}<ArrowRight size={15} aria-hidden /></Link>
            </li>
          ))}
        </ul>
        <div className="pw-acts">
          <Link href="/contact" className="sy-btn is-ink">Work with us<ArrowRight size={16} aria-hidden /></Link>
        </div>
      </div>
    </section>
  );
}

/* /demo and /contact: one page, two forms. The forms are the existing
   working components (DemoForm, ContactForm), which post to the existing
   /api/contact route. Nothing about how they send is changed here: they
   are set on survey paper (pages.css, .sy-fm-box). */

import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { DemoForm } from "@/sp3/site/DemoForm";
import { Page } from "./parts";

const COPY = {
  demo: {
    name: "Book a demo",
    title: "See it on a programme like yours.",
    lede: "A thirty-minute walkthrough with the people who build it. We start from the work your institution does, not from a script.",
    box: "Demo request",
    rules: [
      ["Your workflow", "From capture, or a bite at the desk, to the report, on a programme like yours."],
      ["Bring who does the work", "A coordinator, a veterinarian or clinician, and someone from the field team get the most from it."],
      ["Nothing starts without agreement", "A pilot is scoped in writing first: areas, partners, registers to bring in, and what success means."],
    ] as [string, string][],
    under: "We reply by email within two working days with times for a call.",
  },
  contact: {
    name: "Contact",
    title: "Write to us.",
    lede: "Questions, partnerships, corrections, or a question about how records are kept. A person reads every message.",
    box: "Message",
    rules: [
      ["Say where", "Your organisation and city help us send it to the right person."],
      ["Name the record", "For a correction, include the page or record identifier."],
      ["Security reports", "Describe the issue and how to reproduce it. We reply, fix, and credit you if you wish."],
    ] as [string, string][],
    under: "Your name and email are used only to handle your message.",
  },
};

const ROUTES: [string, string, string][] = [
  ["Report an animal", "No account needed. For an animal that needs help now.", "/community/report"],
  ["Apply for a workspace", "For organisations that run or fund programmes.", "/partner-apply"],
  ["Report a record or photograph", "Ask for something public to be reviewed or taken down.", "/report-content"],
  ["Request research data", "A stated purpose, and the owner's approval.", "/research/access"],
];

export function ContactPage({ mode }: { mode: "demo" | "contact" }) {
  const c = COPY[mode];
  return (
    <Page id="contact">
      <section className="sy-pg-hero is-form" data-sy-sheet="1" data-sy-name={c.name} aria-labelledby="sy-pg-h">
        <div className="sy-wrap sy-fm-grid">
          <div className="sy-fm-copy">
            <nav className="sy-fm-tabs" aria-label="Contact Junewell">
              <Link href="/demo" aria-current={mode === "demo" ? "page" : undefined}>Book a demo</Link>
              <Link href="/contact" aria-current={mode === "contact" ? "page" : undefined}>Send a message</Link>
            </nav>
            <h1 id="sy-pg-h" className="sy-h1 sy-pg-h1">{c.title}</h1>
            <p className="sy-lede">{c.lede}</p>
            <dl className="sy-rules">{c.rules.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
          </div>
          <div>
            <div className="sy-fm-box">
              <div className="sy-fm-head"><span className="sy-m"><b>{c.box}</b></span><span className="sy-m">Sent by email to the Junewell team</span></div>
              {mode === "demo" ? <Suspense fallback={<div className="sy-fm-wait" />}><DemoForm /></Suspense> : <ContactForm />}
            </div>
            <p className="sy-fm-under">{c.under} <Link href="/privacy">Privacy</Link></p>
          </div>
        </div>
      </section>

      <section className="sy-sec sy-pg-tint" data-sy-sheet="2" data-sy-name="Other routes" aria-labelledby="sy-pg-s2">
        <div className="sy-wrap">
          <div className="sy-sh"><span className="sy-m"><b>02</b> Other routes</span><span className="sy-m">If a form is not what you need</span></div>
          <div className="sy-duo is-alone"><h2 id="sy-pg-s2" className="sy-h2">Some things have a quicker way in.</h2></div>
          <ul className="sy-pg-routes">
            {ROUTES.map(([t, d, href]) => <li key={href}><Link href={href}><b>{t}<ArrowRight size={16} aria-hidden /></b><span>{d}</span></Link></li>)}
          </ul>
        </div>
      </section>
    </Page>
  );
}

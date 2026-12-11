/* /demo and /contact: one page, two forms. The forms are the existing
   working components (DemoForm, ContactForm), which post to the existing
   /api/contact route; nothing about what they ask or how they send is
   changed here. Around them: what happens after the form is sent, in
   three steps, and the direct routes for requests a form does not suit.
   Classes are `ctp-` because the contact form itself already owns `ct-`. */

import Link from "next/link";
import { Suspense, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { DemoForm } from "@/sp3/site/DemoForm";
import { FxPage } from "../fx/parts";
import { Reveal } from "../fx/Reveal";
import "./ct.css";

const COPY = {
  demo: {
    name: "Request a demo", eyebrow: "Request a demo",
    title: "Request a demo",
    lede: "A demo is a thirty-minute call with the people who build Junewell, and it follows the work your institution does.",
    box: "Demo request",
    steps: [
      ["Send the request", "The form is delivered to the Junewell team by email."],
      ["Choose a time", "We reply within two working days with times for a call."],
      ["Walk through your workflow", "It helps to bring a coordinator and someone who does the field or desk work. A pilot is scoped in writing before any work starts."],
    ] as [string, string][],
    under: "We reply by email within two working days.",
  },
  contact: {
    name: "Contact", eyebrow: "Contact",
    title: "Contact Junewell",
    lede: "Use this form for questions, partnerships, corrections to a record and security reports. Each message is read by a member of the Junewell team.",
    box: "Message",
    steps: [
      ["Give your organisation and city", "They route the message to the right person."],
      ["Name the record", "For a correction, include the page address or the record identifier."],
      ["Receive a reply by email", "For a security report we reply, fix the issue and credit you if you wish."],
    ] as [string, string][],
    under: "Your name and email address are used to handle your message.",
  },
};

const ROUTES: [string, string, string][] = [
  ["Report an animal", "For an animal that needs help now. No account is required.", "/community/report"],
  ["Apply for a workspace", "For organisations that run or fund programmes.", "/partner-apply"],
  ["Report a record or photograph", "Ask for a public record or photograph to be reviewed or removed.", "/report-content"],
  ["Request research data", "State the purpose, and the data owner decides the request.", "/research/access"],
];

export function ContactPage({ mode }: { mode: "demo" | "contact" }) {
  const c = COPY[mode];
  return (
    <FxPage id="contact">
      <section className="ctp-top" data-sy-sheet="1" data-sy-name={c.name} aria-labelledby="fx-h">
        <div className="sy-wrap ctp-grid">
          <div className="ctp-copy">
            <nav className="ctp-tabs" aria-label="Contact Junewell">
              <Link href="/demo" aria-current={mode === "demo" ? "page" : undefined}>Request a demo</Link>
              <Link href="/contact" aria-current={mode === "contact" ? "page" : undefined}>Send a message</Link>
            </nav>
            <h1 id="fx-h" className="fx-h1">{c.title}</h1>
            <p className="fx-lede">{c.lede}</p>
            <Reveal className="ctp-next">
              <p className="fx-eyebrow">What happens next</p>
              <ol>{c.steps.map(([t, d], i) => <li key={t} style={{ "--i": i } as CSSProperties}><i aria-hidden>{i + 1}</i><b>{t}</b><span>{d}</span></li>)}</ol>
            </Reveal>
          </div>
          <div className="ctp-side">
            <div className="ctp-box">
              <div className="ctp-head"><b>{c.box}</b><span>Sent by email to the Junewell team</span></div>
              {mode === "demo" ? <Suspense fallback={<div className="ctp-wait" />}><DemoForm /></Suspense> : <ContactForm />}
            </div>
            <p className="ctp-under">{c.under} <Link href="/privacy">Privacy</Link></p>
          </div>
        </div>
      </section>

      <section className="fx-sec is-tint" data-sy-sheet="" data-sy-name="Other routes" aria-labelledby="ctp-routes-h">
        <div className="sy-wrap">
          <div className="fx-head">
            <p className="fx-eyebrow">Other requests</p>
            <h2 id="ctp-routes-h" className="fx-h2">Direct routes for specific requests</h2>
          </div>
          <ul className="ctp-routes is-plain">
            {ROUTES.map(([t, d, href]) => (
              <li key={href}><Link href={href}>
                <span><b>{t}<ArrowRight size={16} aria-hidden /></b><small>{d}</small></span>
              </Link></li>
            ))}
          </ul>
        </div>
      </section>
    </FxPage>
  );
}

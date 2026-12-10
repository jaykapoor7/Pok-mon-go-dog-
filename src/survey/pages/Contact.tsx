/* /demo and /contact: one page, two forms. The forms are the existing
   working components (DemoForm, ContactForm), which post to the existing
   /api/contact route; nothing about what they ask or how they send is
   changed here. Around them: what happens after you press send, in three
   steps, a painted scene of who to bring or who reads it, and the
   quicker ways in for things a form is wrong for. Classes are `ctp-`
   because the contact form itself already owns `ct-`. */

import Link from "next/link";
import { Suspense, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { DemoForm } from "@/sp3/site/DemoForm";
import { arc } from "../geo";
import { Btn, Crop, FxCta, FxPage } from "../fx/parts";
import { Reveal } from "../fx/Reveal";
import { Scene, thing } from "../fx/Scene";
import type { ArtName } from "../art";
import "./ct.css";

const COPY = {
  demo: {
    name: "Request a demo", eyebrow: "Request a demo",
    title: "See it on a programme like yours.",
    lede: "Thirty minutes with the people who build it. We start from the work your institution does, not from a script.",
    box: "Demo request",
    steps: [
      ["Send the request", "It reaches the Junewell team by email."],
      ["Get times for a call", "We reply within two working days."],
      ["Walk through your workflow", "From capture, or a bite at the desk, to the report. A pilot is scoped in writing before anything starts."],
    ] as [string, string][],
    under: "We reply by email within two working days with times for a call.",
    scene: "Bring the people who do the work: a coordinator, a veterinarian or clinician, and someone from the field team.",
  },
  contact: {
    name: "Contact", eyebrow: "Contact",
    title: "Write to us.",
    lede: "Questions, partnerships, corrections, or how a record is kept. A person reads every message.",
    box: "Message",
    steps: [
      ["Say who and where", "Your organisation and city send it to the right person."],
      ["Name the record", "For a correction, include the page or the record identifier."],
      ["A person replies", "By email. For a security report we reply, fix, and credit you if you wish."],
    ] as [string, string][],
    under: "Your name and email are used only to handle your message.",
    scene: "Every message is read by a person on the Junewell team.",
  },
};

const ROUTES: [string, string, string, ArtName, [number, number]][] = [
  ["Report an animal", "No account needed. For an animal that needs help now.", "/community/report", "banyan", [0.5, 0.52]],
  ["Apply for a workspace", "For organisations that run or fund programmes.", "/partner-apply", "centre", [0.45, 0.42]],
  ["Report a record or photograph", "Ask for something public to be reviewed or taken down.", "/report-content", "plot", [0.55, 0.56]],
  ["Request research data", "A stated purpose, and the owner's approval.", "/research/access", "tank", [0.52, 0.5]],
];

function Who({ mode }: { mode: "demo" | "contact" }) {
  if (mode === "demo") return (
    <Scene art="centre" sizes="(max-width: 960px) 100vw, 40vw" className="ctp-scene"
      pins={(m) => [
        { at: [thing(m, "vet").at[0] - 46, thing(m, "vet").at[1] - 30], text: "A veterinarian", tone: "id" },
        { at: [thing(m, "handler").at[0] + 70, thing(m, "handler").at[1] + 34], text: "The field team", tone: "id" },
        { at: [thing(m, "abc").at[0] + 70, thing(m, "abc").at[1] - 20], text: "A coordinator", tone: "id" },
      ]}>
      {(m) => <>
        {["vet", "handler"].map((id, i) => <ellipse key={id} className="fx-ring" style={{ "--i": i } as CSSProperties} cx={thing(m, id).base[0]} cy={thing(m, id).base[1]} rx="34" ry="21" />)}
        <path className="fx-route is-blue" pathLength={1} d={arc(thing(m, "vet").base, thing(m, "handler").base, 0.3)} />
      </>}
    </Scene>
  );
  return (
    <Scene art="office" sizes="(max-width: 960px) 100vw, 40vw" className="ctp-scene"
      pins={(m) => [
        { at: [thing(m, "feeder").at[0] + 10, thing(m, "feeder").at[1] - 12], text: "Your message", tone: "id" },
        { at: [thing(m, "clerk").at[0], thing(m, "clerk").at[1] - 12], text: "Read by a person", tone: "id" },
      ]}>
      {(m) => <>
        <ellipse className="fx-ring" cx={thing(m, "clerk").base[0]} cy={thing(m, "clerk").base[1]} rx="34" ry="21" />
        <path className="fx-route is-blue" pathLength={1} d={arc(thing(m, "feeder").base, thing(m, "clerk").base, 0.24)} />
      </>}
    </Scene>
  );
}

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
            <figure className="ctp-fig">
              <Who mode={mode} />
              <figcaption>{c.scene}</figcaption>
            </figure>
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
            <p className="fx-eyebrow">Other ways in</p>
            <h2 id="ctp-routes-h" className="fx-h2">Some things have a quicker route.</h2>
          </div>
          <ul className="ctp-routes">
            {ROUTES.map(([t, d, href, art, focus]) => (
              <li key={href}><Link href={href}>
                <Crop art={art} focus={focus} zoom={2.2} ratio="1 / 1" />
                <span><b>{t}<ArrowRight size={16} aria-hidden /></b><small>{d}</small></span>
              </Link></li>
            ))}
          </ul>
        </div>
      </section>

      <FxCta title="Rather look around first?" lede="The public map, the four platforms and the way records are governed are all open to read.">
        <Btn href="/platform">How the platform works</Btn><Btn href="/data-governance" line>How records are kept</Btn>
        {mode === "contact" ? <Btn href="/demo" line>Request a demo</Btn> : null}
      </FxCta>
    </FxPage>
  );
}

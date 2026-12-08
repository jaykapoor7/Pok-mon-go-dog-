/* ════════════════════════════════════════════════════════════════════
   One page for each of the four platforms, from one template, so the
   four read as one studio's work: the name and what it means, the
   platform working on illustrative records, every application with its
   stage, how it joins the other three, and the foundation they share.
   Everything said here is read from platforms.ts.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SV_FONTS } from "./fonts";
import { Intelligence } from "./Intelligence";
import { KajuDemo } from "./KajuDemo";
import { Painting } from "./Painting";
import { Glyph, StageMark } from "./PlatformBits";
import { PLATFORMS, STAGES, platform, type PlatformId } from "./platforms";
import { RecordExplorer } from "./RecordExplorer";
import { Review } from "./Review";
import { SurveyFooter } from "./SurveyFooter";
import { SurveyNav } from "./SurveyNav";
import "./survey.css";
import "./home.css";
import "./platform.css";

const DEMO: Record<PlatformId, { h: string; p: string }> = {
  sangam: { h: "One animal, four institutions, and the records that join them.", p: "Open any record and follow it to the others. Change who is looking, and what each institution may open changes with it." },
  drishti: { h: "Questions no single register can answer.", p: "" },
  chakra: { h: "A month of claims, checked before an officer sees them.", p: "Each line carries its evidence and its contract rate. The officer accepts or returns it, by name." },
  kaju: { h: "Ask for the job. Check every step.", p: "Kaju reads with the asker's permissions, shows what it read, and prepares a change a person confirms." },
};

export function PlatformPage({ id }: { id: PlatformId }) {
  const p = platform(id), d = DEMO[id];
  const others = PLATFORMS.filter((x) => x.id !== id);
  return (
    <div className={`sy sy-pf ${SV_FONTS}`} data-pf={id}>
      <SurveyNav />
      <main id="sy-main">
        <section className="sy-pf-hero" data-sy-sheet="1" data-sy-name={p.name} aria-labelledby="sy-pf-h">
          <div className="sy-wrap sy-pf-hero-in">
            <div className="sy-pf-copy">
              <p className="sy-pf-role"><Glyph id={id} size={40} /><span className="sy-m">{p.role}</span></p>
              <h1 id="sy-pf-h" className="sy-h1">{p.name}<i>{p.means}</i></h1>
              <p className="sy-pf-verb">{p.verb}</p>
              <p className="sy-lede">{p.lede}</p>
              <div className="sy-acts">
                <Link href="/demo" className="sy-btn is-ink">Book a demo<ArrowRight size={16} aria-hidden /></Link>
                <a href="#applications" className="sy-btn is-line">Applications and their stage</a>
              </div>
            </div>
            <figure className="sy-pf-art" aria-hidden><Painting name={p.art} sizes="(max-width: 960px) 100vw, 52vw" eager /></figure>
          </div>
        </section>

        {id === "drishti" ? <Intelligence page /> : (
          <section className={`sy-sec sy-pf-demo${id === "sangam" ? " sy-night sy-data" : ""}`} data-pf={id} data-sy-sheet="2" data-sy-name="Demonstration" aria-labelledby="sy-pf-demo-h">
            <div className="sy-wrap">
              <div className="sy-sh"><span className="sy-m"><b>02</b> Demonstration</span><span className="sy-m">Illustrative records</span></div>
              <div className="sy-duo"><h2 id="sy-pf-demo-h" className="sy-h2">{d.h}</h2><p className="sy-p is-lg">{d.p}</p></div>
              {id === "sangam" ? <RecordExplorer /> : id === "chakra" ? <Review /> : <div className="sy-pf-kaju"><KajuDemo /></div>}
            </div>
          </section>
        )}

        <section className="sy-sec sy-pf-apps" id="applications" data-sy-sheet="3" data-sy-name="Applications" aria-labelledby="sy-pf-apps-h">
          <div className="sy-wrap">
            <div className="sy-sh"><span className="sy-m"><b>03</b> Applications</span><span className="sy-m">{p.apps.length} in {p.name}</span></div>
            <div className="sy-duo">
              <h2 id="sy-pf-apps-h" className="sy-h2">What {p.name} holds, and where each part stands.</h2>
              <p className="sy-p is-lg">Applications are the tools and workspaces inside a platform. Each is marked with its stage, so nothing here is mistaken for something it is not yet.</p>
            </div>
            <div className="sy-pf-groups">
              {STAGES.map((s) => { const apps = p.apps.filter((a) => a.stage === s.id); return apps.length ? (
                <div key={s.id} className="sy-pf-group">
                  <div><StageMark stage={s.id} /><p className="sy-s">{s.means}</p></div>
                  <ul>{apps.map((a) => <li key={a.name}><b>{a.name}</b><span>{a.line}</span></li>)}</ul>
                </div>
              ) : null; })}
            </div>
          </div>
        </section>

        <section className="sy-sec sy-pf-cycle" data-sy-sheet="4" data-sy-name="The cycle" aria-labelledby="sy-pf-cycle-h">
          <div className="sy-wrap">
            <div className="sy-sh"><span className="sy-m"><b>04</b> The cycle</span><span className="sy-m">One foundation</span></div>
            <div className="sy-duo">
              <h2 id="sy-pf-cycle-h" className="sy-h2">Four ways of working on the same world.</h2>
              <p className="sy-p is-lg">The platforms share one ontology, one set of identities and one set of permissions. They are not four databases: a record made in one is the same record in the others.</p>
            </div>
            <dl className="sy-trio">
              <div><dt className="sy-h3">What it takes</dt><dd className="sy-s">{p.with.takes}</dd></div>
              <div><dt className="sy-h3">What it gives</dt><dd className="sy-s">{p.with.gives}</dd></div>
              <div><dt className="sy-h3">{id === "kaju" ? "Where it works" : "Kaju, inside"}</dt><dd className="sy-s">{p.with.kaju}</dd></div>
            </dl>
            <ul className="sy-quad sy-pf-others">
              {others.map((o) => (
                <li key={o.id} data-pf={o.id}><Link href={o.href}><Glyph id={o.id} /><span className="sy-quad-name">{o.name}<i>{o.means}</i></span><span className="sy-m">{o.role}</span><span className="sy-quad-line">{o.line}</span><span className="sy-quad-go">{o.verb.replace(/\.$/, "")}<ArrowRight size={15} aria-hidden /></span></Link></li>
              ))}
            </ul>
          </div>
        </section>

        <section className="sy-pf-close" data-sy-sheet="5" data-sy-name="Begin" aria-labelledby="sy-pf-close-h">
          <div className="sy-wrap sy-close-in">
            <h2 id="sy-pf-close-h" className="sy-h1">Start with one programme.</h2>
            <div>
              <p className="sy-lede">A first programme is scoped with the office and the operator it funds, before any work begins. What it records stays yours.</p>
              <div className="sy-acts"><Link className="sy-btn is-ink" href="/demo">Book a demo<ArrowRight size={16} aria-hidden /></Link><Link className="sy-btn is-line" href="/platform">The shared foundation</Link></div>
            </div>
          </div>
        </section>
      </main>
      <SurveyFooter />
    </div>
  );
}

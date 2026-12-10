/* ════════════════════════════════════════════════════════════════════
   The Junewell homepage: "Make the world's data work."

   Junewell builds data and intelligence infrastructure; animal health is
   its first deployment. In order: the connected world, what Junewell
   builds, the same ward read four ways (one deployment, not the limit),
   where it is in use today, how deployments compound, an explorer for
   bringing your own data, the same platforms under other applications,
   who owns the data, and one thing to do next. Shown only when
   next.config.mjs says "survey".
   ════════════════════════════════════════════════════════════════════ */

import { PageView } from "@/components/analytics/PageView";
import { fieldPartnerStrip } from "@/sp3/customers";
import { ExplorerBlock } from "./ExplorerSection";
import { FieldSheet } from "./FieldSheet";
import { SV_FONTS } from "./fonts";
import { Btn, FxCta, FxDark, FxPoints, FxSec, Go } from "./fx/parts";
import { AppSwitch } from "./AppSwitch";
import { CityStory, Hero } from "./Hero";
import { Weave } from "./home/Weave";
import { ZoomOut } from "./home/ZoomOut";
import { Stack } from "./Stack";
import { SurveyFooter } from "./SurveyFooter";
import { SurveyNav } from "./SurveyNav";
import "./survey.css";
import "./home.css";

export const metadata = {
  title: "Junewell · Make the world\u2019s data work",
  description: "Junewell builds infrastructure to connect real-world data, uncover intelligence and turn it into institutional action, starting with animal and public health. Four platforms on one foundation: Sangam for data, Drishti for spatial intelligence, Chakra for operations, and Kaju for AI.",
};

export default function SurveyHome() {
  const partners = fieldPartnerStrip();
  const cities = new Set(partners.map((p) => p.city)).size;
  return (
    <div className={`sy sy-home fx ${SV_FONTS}`}>
      <PageView name="landing_view" />
      <SurveyNav />
      <main id="sy-main">
        <Hero />

        {/* 2. what Junewell builds */}
        <Weave more={<Go href="/platform">Platform architecture</Go>} />

        {/* 3. one world, four ways to understand it */}
        <div className="sy-wrap sy-city-head">
          <p className="fx-eyebrow">The platforms</p>
          <h2 id="sy-city-h" className="fx-h2">One world. Four ways to understand it.</h2>
          <p className="sy-shown"><i aria-hidden />Shown here: animal health, our first deployment</p>
        </div>
        <CityStory />
        <Stack />

        {/* 4. current deployments */}
        <FxSec name="Our work" tone="tint" eyebrow="Our work" title="Where we&rsquo;re putting intelligence to work."
          lede={`Our first deployment: animal health and rabies prevention. In the field with ${partners.length} partner organisations across ${cities} cities.`}
          more={<Go href="/our-work">Current deployments</Go>} flush>
          <div className="sy-belt">
            <div className="sy-belt-run">
              {[0, 1].map((k) => (
                <ul key={k} aria-hidden={k === 1 || undefined}>
                  {partners.map((p) => (
                    <li key={p.name}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {p.logo ? <img src={p.logo} alt="" loading="lazy" decoding="async" /> : null}
                      <span><b>{p.name}</b><small>{p.city}</small></span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </FxSec>
        <FieldSheet />

        {/* 5. how deployments compound */}
        <ZoomOut tone="tint" />

        {/* 6. scientific and commercial intelligence */}
        <FxSec name="Explore" eyebrow="Scientific intelligence" title="Bring your own data. See what it knows."
          lede="Switch datasets, filter by place and time, build a cohort. Or read your own spreadsheet, here in your browser. This is how researchers and vaccine teams would explore records in Drishti."
          more={<Go href="/applications/life-sciences">Life sciences</Go>}>
          <ExplorerBlock />
        </FxSec>

        {/* 7. applications */}
        <AppSwitch />

        <FxDark name="Your data" eyebrow="Governance" title="Your data stays yours."
          lede="The institution that records it owns it."
          more={<Btn href="/data-governance" night line>Data governance and security</Btn>}>
          <FxPoints cols={3} items={[
            ["Access by role", "Each institution opens only what its role allows."],
            ["Every change kept", "Who recorded it, from where, and who changed it."],
            ["AI under the same rules", "Kaju reads with your permissions. A person confirms."],
          ]} />
        </FxDark>

        <FxCta title="Work with Junewell." lede="Bring a programme, a dataset or a research question.">
          <Btn href="/contact">Work with us</Btn><Btn href="/demo" line>Request a demo</Btn>
        </FxCta>
      </main>
      <SurveyFooter />
    </div>
  );
}

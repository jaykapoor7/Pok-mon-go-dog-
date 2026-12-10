/* /platforms/drishti. Spatial and scientific intelligence.

   Told as infrastructure first: what Drishti does on any connected
   record (explore, analyse, model, publish), each with a working
   picture; then the one place it is at work today, coverage by area in
   animal health; then where it could go next, marked as not built; then
   the stage of every application. Facts and stages are read from
   platforms.ts. */

import { FxCta, FxDark, FxHero, FxPage, FxSec, FxShipping, Btn, Wrap } from "../fx/parts";
import { LayerMap } from "../fx/LayerMap";
import { Spine } from "../fx/Spine";
import { StageMark } from "../PlatformBits";
import { platform } from "../platforms";
import { DrTrend, DrWards } from "./dr-charts";
import { DrInvestigate } from "./dr-investigate";
import { DrResearch } from "./dr-research";
import { DrUnknown } from "./dr-unknown";
import { NEXT_NOTE, PfNext, PfToday, ShownHere } from "./pf-shared";
import "./drishti.css";

export function DrishtiPage() {
  const p = platform("drishti");
  const stage = (name: string) => p.apps.find((a) => a.name === name)?.stage;
  const mark = (name: string, note?: string) => { const s = stage(name); return s ? <p className="dr-stage"><StageMark stage={s} /><span>{name}{note ? `. ${note}` : ""}</span></p> : null; };
  return (
    <FxPage id="drishti" pf="drishti">
      <FxHero wide name={p.name} glyph="drishti" eyebrow={<>Drishti <span className="dr-eb">{p.role}</span></>}
        title={p.verb}
        lede={p.line}
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="#does" line>See what it does</Btn></>}
        visual={<><LayerMap /><ShownHere>Shown here: one ward in animal health, our first deployment.</ShownHere></>} />

      <FxSec name="What it does" id="does" eyebrow="What it does" title="From connected records to findings you can check."
        lede="Four capabilities, the same in any field. Each works on governed records, and each says what it does not know.">
        <Spine label="What Drishti does, in four capabilities" steps={[
          { name: "Explore", title: "Maps and spatial patterns", body: "Read any record by place. Areas nobody has surveyed are drawn as unknown and kept out of every total, so a gap is never mistaken for a zero.", visual: <DrUnknown />, more: <>{mark("Interactive Maps")}{mark("Geographic Layers")}</> },
          { name: "Analyse", title: "Charts, cohorts and change over time", body: "Measures share one axis of time, so a change in one can be read against the others. Every figure is counted from the records underneath, never typed in.", visual: <DrTrend />, more: <>{mark("Population Intelligence")}{mark("Spatial Analysis")}</> },
          { name: "Model", title: "Scenarios and models, with uncertainty", body: "A question, a named method, and a result that states its interval and what it cannot say. Scenario and simulation models are research and carry no date.", visual: <DrResearch />, more: <>{mark("Research Workspace")}{mark("Simulation and Optimization")}</> },
          { name: "Publish", title: "Findings that open down to the records", body: "A published figure is the sum of its parts. Open the total to its areas, an area to its records, and a record to the one thing it describes.", visual: <DrInvestigate />, more: <>{mark("Analytics")}{mark("Visualization Studio and Dashboard Builder")}</> },
        ]} />
        <div className="sy-wrap"><ShownHere /></div>
      </FxSec>

      <FxSec name="In use today" id="today" tone="tint" eyebrow="In use today" title="At work today: animal health."
        lede="Vaccination coverage in six wards, month by month, on one scale. A ward that was not surveyed shows a gap, never a zero."
        more={<PfToday pf="drishti" apps={["Interactive Maps", "Population Intelligence", "Analytics"]} />}>
        <Wrap><DrWards /></Wrap>
      </FxSec>

      <FxSec name="Where it goes next" eyebrow="Where it goes next" title="The same questions, for other fields."
        lede="Where, when, how much and how sure are asked of every connected record, whatever it describes.">
        <Wrap>
          <PfNext items={[
            { tag: "Emerging", field: "Public health", glyph: "dr-signal", title: "Disease surveillance signals", line: "Reports from clinics, laboratories and the field could be read together by place and week, so a rise above the usual range is seen with its evidence." },
            { tag: "Research", field: "Life sciences", glyph: "dr-cohort", title: "Cohort construction for research", line: "A study population could be defined once, with its inclusion rules written down, and rebuilt exactly as the underlying records change." },
            { tag: "Research", field: "Livestock and public health", glyph: "dr-model", title: "Coverage and outcome modelling", line: "Models could project coverage and outcomes under different plans, validated against what happened and published with their uncertainty." },
          ]} />
          <p className="pf-next-note">{NEXT_NOTE}</p>
        </Wrap>
      </FxSec>

      <FxDark name="Applications" eyebrow="Applications" title="What ships today, and what comes next."
        lede="Maps, counts and analytics run on real records now. Models will ship with their methods, validation and uncertainty."
        more={<Btn href="/research" night line>Research and datasets</Btn>}>
        <FxShipping pf="drishti" />
      </FxDark>

      <FxCta title="See what your records describe." lede="Start with one programme and the records it already makes.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/contact" line>Work with us</Btn>
      </FxCta>
    </FxPage>
  );
}

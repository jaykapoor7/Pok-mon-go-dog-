"use client";

import Link from "next/link";
import { STUDIES } from "@/research/studies";
import { LAB_HOME } from "../../nav";
import { Page } from "./ui";

export function Studies() {
  return (
    <Page title="Proposed studies" lead={<>Six studies this workspace could support with a research partner. None has been agreed, funded, given ethical approval or started. <Link href={`${LAB_HOME}/methods`}>What runs today</Link></>}>
      <div className="lb-studies">{STUDIES.map((s) => <details key={s.id} className="lb-card"><summary><span><h2>{s.name}</h2><small>{s.question}</small></span><em>Proposed</em></summary>
        <dl><div><dt>Data needed</dt><dd>{s.data}</dd></div><div><dt>Method</dt><dd>{s.method}</dd></div><div><dt>Would produce</dt><dd>{s.outputs}</dd></div><div><dt>Where it stands</dt><dd>{s.ready}</dd></div></dl></details>)}</div>
    </Page>
  );
}

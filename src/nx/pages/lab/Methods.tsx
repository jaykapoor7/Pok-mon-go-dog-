"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { ABSENT, CHECKED, FIELD, GROUPS, LEVELS, METHODS, type Method } from "@/research/methods";
import { LAB_HOME } from "../../nav";
import { Block, DataTable, More, Page, Views } from "./ui";

export function Methods() {
  const asked = useSearchParams().get("model"), absent = asked === "absent" || ABSENT.some((a) => a.id === asked), box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (asked) box.current?.querySelector(`[data-model="${absent ? "absent" : CSS.escape(asked)}"]`)?.scrollIntoView({ block: "start" }); }, [asked, absent]);
  return (
    <Page title="Models and methods" lead="Every calculation used here, and how far it has been checked.">
      <div ref={box}>
        <div data-model="absent" className="lb-absent"><p className="lb-strong">There is no rabies transmission model here, deterministic or agent-based.</p>
          <More title="What else does not exist yet"><p className="lb-note">{ABSENT[0].why.replace(/^[^.]*\. /, "")}</p><dl>{ABSENT.slice(1).map((a) => <div key={a.id}><dt>{a.name}</dt><dd>{a.why}</dd></div>)}</dl></More></div>
        <Views label="Models and methods" start={asked && !absent ? "each" : undefined} items={[
          { id: "trust", label: "How far to trust them", node: <Block id="validation" title="How far each method can be trusted" note={<b>No method here has been validated in the field.</b>}>
          <DataTable caption="Validation status of each method" rows={METHODS.filter((m) => m.group !== "simulation")} id={(m) => m.id} cap={12} columns={[
            { key: "m", label: "Method", cell: (m) => <Link href={`${LAB_HOME}/methods?model=${m.id}`} className="lb-method">{m.name}</Link> }, { key: "v", label: "Status", cell: (m) => <span className={`lb-level is-${m.verdict.level}`}>{LEVELS[m.verdict.level]}</span> },
            { key: "f", label: "What the check found", cell: (m) => <span className="lb-wide">{m.verdict.found}</span> }, { key: "u", label: "What to use it for", cell: (m) => <span className="lb-wide">{m.verdict.use}</span> },
          ]} />
          <More title="How they were checked"><p>{CHECKED}</p></More>
        </Block> },
          { id: "each", label: "How each one works", node: <>{GROUPS.map((g) => <Block key={g.id} title={g.name} note={g.means}>{METHODS.filter((m) => m.group === g.id).map((m) => <Card key={`${m.id}${asked === m.id}`} m={m} open={asked === m.id} />)}</Block>)}</> },
        ]} />
      </div>
    </Page>
  );
}
function Card({ m, open }: { m: Method; open: boolean }) {
  const list = (xs: string[]) => <ul>{xs.map((x) => <li key={x}>{x}</li>)}</ul>;
  return (
    <details className="lb-card" data-model={m.id} open={open}>
      <summary><span><strong>{m.name}</strong><small>{m.question}</small></span><em>{LEVELS[m.verdict.level]}<br />{FIELD}</em></summary>
      <dl>
        <div><dt>Input</dt><dd>{m.input}</dd></div>
        <div><dt>Method</dt><dd>{m.how}{m.reference ? <small>{m.reference}</small> : null}</dd></div>
        <div><dt>Settings</dt><dd><ul>{m.settings.map(([k, v]) => <li key={k}>{k}: {v}</li>)}</ul></dd></div>
        <div><dt>Assumes</dt><dd>{list(m.assumes)}</dd></div>
        <div><dt>Gives</dt><dd>{m.gives}</dd></div>
        <div><dt>Limits</dt><dd>{list(m.limits)}</dd></div>
        <div><dt>Use it for</dt><dd>{m.verdict.use}</dd></div>
        <div><dt>In this workspace</dt><dd>{m.verdict.found}</dd></div>
        <div><dt>On its own</dt><dd>{m.checked.how}{m.checked.metrics.length ? <ul>{m.checked.metrics.map((x) => <li key={x.name + x.on}>{x.name}: <b className="num">{x.value}{x.unit === "%" ? "%" : ""}</b>, {x.on}</li>)}</ul> : null}<small>{FIELD}.</small></dd></div>
        <div><dt>From</dt><dd>{m.from}</dd></div>
      </dl>
      <Link href={m.see.href} className="lb-method">See it under {m.see.label}</Link>
    </details>
  );
}

"use client";

import { pct } from "@/research/analysis";
import type { Proof as Shape } from "@/research/findings";
import { num } from "./data";
import { Tag } from "./ui";

/* The evidence for one finding, drawn small enough to read beside its sentence. Every value is also in words, for a reader
   who cannot see it. Unknown is hatched. */

const at = (v: number, max: number) => `${Math.max(0, Math.min(100, (v / max) * 100))}%`;

export function Proof({ p }: { p: Shape }) {
  return <figure className={`lb-proof is-${p.as}`}><figcaption><span>{p.label}</span><Tag kind={p.of} /></figcaption>{draw(p)}</figure>;
}
function draw(p: Shape) {
  switch (p.as) {
    case "strip": {
      const on = p.dots.filter((d) => d.on);
      return (
        <div className="lb-strip" role="img" aria-label={`${p.mark.label}. ${on.map((d) => `${d.label}: ${pct(d.at)}, between ${pct(d.low)} and ${pct(d.high)}`).join(". ")}. ${p.dots.length - on.length} other areas shown for comparison.`}>
          <div>
            <i className="is-mark" style={{ left: at(p.mark.at, 1) }}><b>{p.mark.label}</b></i>
            {p.dots.filter((d) => !d.on).map((d) => <i key={d.label} className="is-other" style={{ left: at(d.at, 1) }} />)}
            {on.map((d) => <span key={d.label}><i className="is-range" style={{ left: at(d.low, 1), width: at(d.high - d.low, 1) }} /><i className="is-on" style={{ left: at(d.at, 1) }}><b>{d.label} <span className="num">{pct(d.at)}</span></b></i></span>)}
          </div>
        </div>);
    }
    case "bars": return (
      <div className="lb-bars">
        <dl>{p.rows.map((r) => <div key={r.label}><dt>{r.label}</dt><dd><span aria-hidden><i className={`t-${r.tone}`} style={{ width: at(r.at, p.max) }} />{p.mark ? <u style={{ left: at(p.mark.at, p.max) }} /> : null}</span><b className="num">{r.text}</b></dd></div>)}</dl>
        {p.mark ? <p><u aria-hidden />{p.mark.label}</p> : null}
      </div>);
    case "parts": return (
      <div className="lb-parts">
        <div aria-hidden>{p.parts.filter((x) => x.n).map((x) => <i key={x.label} className={`t-${x.tone}`} style={{ flexGrow: x.n }} />)}</div>
        <dl>{p.parts.map((x) => <div key={x.label}><dt><i className={`t-${x.tone}`} aria-hidden />{x.label}</dt><dd className="num">{num(x.n)}</dd></div>)}</dl>
      </div>);
    case "tiles": return (
      <div className="lb-tiles">
        <ul>{p.key.map((k) => <li key={k.tone}><i className={`t-${k.tone}`} aria-hidden />{k.label}</li>)}</ul>
        <div role="img" aria-label={p.key.map((k) => `${k.label}: ${p.tiles.filter((t) => t.tone === k.tone).map((t) => t.label).join(", ")}`).join(". ")}>{p.tiles.map((t) => <i key={t.label} className={`t-${t.tone}`}><b>{t.label}</b></i>)}</div>
      </div>);
  }
}

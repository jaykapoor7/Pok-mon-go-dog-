/* The same four platforms, in the order a livestock programme would meet them. Each
   step carries its platform's accent and leads to that platform's page. */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "../fx/Reveal";
import { Glyph } from "../PlatformBits";
import { platform, type PlatformId } from "../platforms";

export type LvStep = { pf: PlatformId; does: string; line: string; out: string };

export function LvStrip({ steps }: { steps: LvStep[] }) {
  return (
    <Reveal className="lv-strip">
      <ol>
        {steps.map((s, k) => { const p = platform(s.pf); return (
          <li key={s.pf} data-pf={s.pf} style={{ ["--i" as string]: k }}>
            <span className="lv-strip-node" aria-hidden><Glyph id={s.pf} size={26} /></span>
            <p className="lv-strip-n">Step {k + 1}</p>
            <h3>{s.does}</h3>
            <p className="lv-strip-l">{s.line}</p>
            <p className="lv-strip-out"><span>Output</span>{s.out}</p>
            <Link href={p.href} aria-label={`${p.name}: ${p.verb}`}>{p.name}<ArrowRight size={15} aria-hidden /></Link>
          </li>
        ); })}
      </ol>
    </Reveal>
  );
}

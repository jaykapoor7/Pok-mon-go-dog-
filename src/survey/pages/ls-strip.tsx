/* The same four platforms, in the order a study would meet them. Each
   step carries its platform's accent and leads to that platform's page. */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "../fx/Reveal";
import { Glyph } from "../PlatformBits";
import { platform, type PlatformId } from "../platforms";

export type LsStep = { pf: PlatformId; does: string; line: string; out: string };

export function LsStrip({ steps }: { steps: LsStep[] }) {
  return (
    <Reveal className="ls-strip">
      <ol>
        {steps.map((s, k) => { const p = platform(s.pf); return (
          <li key={s.pf} data-pf={s.pf} style={{ ["--i" as string]: k }}>
            <span className="ls-strip-node" aria-hidden><Glyph id={s.pf} size={26} /></span>
            <p className="ls-strip-n">Step {k + 1}</p>
            <h3>{s.does}</h3>
            <p className="ls-strip-l">{s.line}</p>
            <p className="ls-strip-out"><span>Output</span>{s.out}</p>
            <Link href={p.href} aria-label={`${p.name}: ${p.verb}`}>{p.name}<ArrowRight size={15} aria-hidden /></Link>
          </li>
        ); })}
      </ol>
    </Reveal>
  );
}

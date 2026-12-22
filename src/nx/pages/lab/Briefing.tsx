"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, Map as MapIcon } from "lucide-react";
import type { Finding } from "@/research/findings";
import { LAB_HOME } from "../../nav";
import { LabMap } from "./LabMap";
import { Proof } from "./Proof";
import { Block } from "./ui";
import { useLab } from "./data";

/* The findings beside the map. Opening one takes the map to the areas it is about, shades them by what it measures and turns
   on the records behind it, so the claim and its evidence are seen together. */

const SECTION = { vaccination: "Vaccination", surveillance: "Surveillance" } as const;

export function Briefing({ items }: { items: Finding[] }) {
  const l = useLab(), id = useId();
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null), [chosen, setChosen] = useState(false);
  const now = items.find((f) => f.id === open) ?? null;
  const pick = (f: Finding) => {
    const next = f.id === open ? null : f.id; setOpen(next); setChosen(true);
    if (next && f.look) { l.setArea(null); l.show(f.look.records); }
  };
  return (
    <Block title="What this shows" note={l.area ? "Findings compare areas, so they always read all of them." : "Open a finding to see it on the map."}>
      <div className="lb-brief">
        <ol>{items.map((f) => { const on = f.id === open; return (
          <li key={f.id} className={on ? "is-open" : undefined}>
            <h3><button type="button" aria-expanded={on} aria-controls={`${id}${f.id}`} onClick={() => pick(f)}>{f.say}<ChevronDown size={16} aria-hidden /></button></h3>
            <div id={`${id}${f.id}`} hidden={!on}>
              <Proof p={f.proof} />
              <p>{f.why}</p>
              <dl><div><dt>How sure</dt><dd>{f.sure}</dd></div><div><dt>What to do</dt><dd>{f.act}</dd></div></dl>
              {f.look ? <a href="#map" className="lb-method lb-map-go"><MapIcon size={14} aria-hidden />See it on the map</a> : null}
              {f.look ? <Link href={`${LAB_HOME}/${f.look.see}`} className="lb-method">More in {SECTION[f.look.see]}<ArrowRight size={14} aria-hidden /></Link> : null}
            </div>
          </li>); })}</ol>
        <LabMap look={now?.look ?? null} travel={chosen} />
      </div>
    </Block>
  );
}

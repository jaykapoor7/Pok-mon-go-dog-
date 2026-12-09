"use client";

/* How Kaju works, as a diagram that runs.

   Five stations, left to right: the question, Kaju, the tools it calls,
   the records those tools may read, and the draft a person confirms.
   The wires draw in order when the diagram arrives, then carry a slow
   pulse. Each station opens on hover, focus or tap to say what happens
   there, and lights its line in the run underneath. */

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Database, MessageSquareText, UserCheck, Wrench } from "lucide-react";
import { KajuFace } from "@/kaju/Kaju";
import { Reveal } from "../fx/Reveal";
import { useSteps } from "./ck-steps";

type Node = { key: string; label: string; title: string; icon: ReactNode; detail: string; log: [string, ReactNode] };
const NODES: Node[] = [
  { key: "ask", label: "You", title: "Your question", icon: <MessageSquareText size={24} strokeWidth={1.5} />, detail: "Ask in plain language, from the workspace or from inside a record, a map or a claim.", log: ["ask", "Which September claims are missing evidence?"] },
  { key: "kaju", label: "Kaju", title: "Plans the job", icon: <KajuFace size={34} />, detail: "Kaju turns the request into steps and chooses a tool for each. Every step is listed with the answer.", log: ["plan", "read the package, then check each claim's evidence"] },
  { key: "tools", label: "Tools", title: "The tools it calls", icon: <Wrench size={24} strokeWidth={1.5} />, detail: "Record search, map queries and claim checks: the same checked tools people use. Kaju cannot reach around them.", log: ["call", <>check_package <i>&middot;</i> find_missing_evidence <i>&middot;</i> search_records</>] },
  { key: "records", label: "Records", title: "Your records, your permissions", icon: <Database size={24} strokeWidth={1.5} />, detail: "Tools read with the session of the person asking. What that person may not open, Kaju cannot read.", log: ["read", "12 claims, as a coordinator at the animal birth control centre"] },
  { key: "draft", label: "A person", title: "A draft you confirm", icon: <UserCheck size={24} strokeWidth={1.5} />, detail: "The answer cites its records. Any change is a preview, and nothing is saved until a person confirms it.", log: ["draft", "1 exception, note to the operator. Waiting for a person."] },
];
const iv = (n: number) => ({ ["--i" as string]: n }) as CSSProperties;

export function KjFlow() {
  const ref = useRef<HTMLDivElement>(null);
  const [mine, setHot] = useState<number | null>(null);
  const { step } = useSteps(ref, NODES.length, 2400, { loop: false, first: 1500 });
  const hot = mine ?? step;
  return (
    <Reveal className="kj-flow kj-rv">
      <div ref={ref} className="kj-flow-in">
      <ol className="kj-nodes">
        {NODES.map((n, i) => (
          <li key={n.key} className={`${hot === i ? "is-hot" : ""}${i === NODES.length - 1 ? " is-end" : ""}`} style={iv(i)} onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(null)}>
            <button type="button" aria-expanded={hot === i} onFocus={() => setHot(i)} onBlur={() => setHot(null)} onClick={() => setHot(i)}>
              <span className="kj-node-i" aria-hidden>{n.icon}</span>
              <span className="kj-node-l">{n.label}</span>
              <span className="kj-node-t">{n.title}</span>
            </button>
            <div className="kj-node-d"><p>{n.detail}</p></div>
            {i < NODES.length - 1 ? <i className="kj-wire" aria-hidden /> : null}
          </li>
        ))}
      </ol>
      <div className="kj-log" aria-label="An example run">
        {NODES.map((n, i) => <p key={n.key} className={hot === i ? "is-hot" : undefined} style={iv(i)}><b>{n.log[0]}</b><span>{n.log[1]}</span></p>)}
      </div>
      </div>
    </Reveal>
  );
}

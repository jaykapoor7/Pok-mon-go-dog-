"use client";

/* Open dose courses, as a nurse would want them: every course on one
   scale of days, with what was given, what is due today and what was
   missed. Rows are anonymous (a hospital's register number stays in the
   hospital). The counts at the top are buttons that pick out their rows;
   a row, hovered or focused, reads its own course out underneath. */

import { useRef, useState } from "react";
import { useInView } from "../fx/useInView";

const DAYS = [0, 3, 7, 14, 28];
type Course = { id: string; day: number; given: number[]; animal: string };
const COURSES: Course[] = [
  { id: "01", day: 0, given: [0], animal: "Animal not yet found" },
  { id: "02", day: 3, given: [0], animal: "Animal linked, under observation" },
  { id: "03", day: 4, given: [0, 3], animal: "Animal linked, vaccinated 2 Sep" },
  { id: "04", day: 7, given: [0, 3], animal: "Animal linked, under observation" },
  { id: "05", day: 9, given: [0, 3], animal: "Animal not yet found" },
  { id: "06", day: 14, given: [0, 3, 7, 14], animal: "Animal linked, vaccinated" },
  { id: "07", day: 21, given: [0, 3, 7, 14], animal: "Animal not yet found" },
  { id: "08", day: 28, given: [0, 3, 7, 14, 28], animal: "Animal linked, vaccinated" },
];

type State = "done" | "today" | "late" | "next";
const dose = (c: Course, d: number): State => (c.given.includes(d) ? "done" : d === c.day ? "today" : d < c.day ? "late" : "next");
type Status = "today" | "late" | "complete" | "track";
function status(c: Course): Status {
  if (DAYS.every((d) => c.given.includes(d))) return "complete";
  if (DAYS.some((d) => dose(c, d) === "late")) return "late";
  if (DAYS.some((d) => dose(c, d) === "today")) return "today";
  return "track";
}
const LABEL: Record<Status, string> = { today: "Due today", late: "Overdue", complete: "Complete", track: "On schedule" };
function line(c: Course) {
  const st = status(c), next = DAYS.find((d) => !c.given.includes(d));
  const given = c.given.length === 1 ? `Given on day ${c.given[0]}.` : `Given on days ${c.given.slice(0, -1).join(", ")} and ${c.given[c.given.length - 1]}.`;
  if (st === "complete") return `${given} The course is complete.`;
  if (st === "late") return `${given} The day ${next} dose is ${c.day - (next ?? 0)} days overdue.`;
  if (st === "today") return `${given} The day ${next} dose is due today.`;
  return `${given} Next dose on day ${next}, in ${(next ?? 0) - c.day} days.`;
}

const X0 = 14, X1 = 346, W = 360;
const x = (d: number) => Math.round((X0 + (d / 28) * (X1 - X0)) * 10) / 10;
const COUNT = (s: Status) => COURSES.filter((c) => status(c) === s).length;

export function PhDoses() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, "0px 0px -25% 0px");
  const [pick, setPick] = useState<Status | null>(null);
  const [row, setRow] = useState(2);
  const c = COURSES[row];

  return (
    <div ref={root} className={`ph-doses${seen ? " is-in" : ""}`}>
      <div className="ph-doses-counts" role="group" aria-label="Pick out courses by status">
        {(["today", "late", "complete"] as Status[]).map((s) => (
          <button key={s} type="button" className={`is-${s}`} aria-pressed={pick === s} onClick={() => setPick(pick === s ? null : s)}>
            <b>{COUNT(s)}</b><span>{s === "today" ? "due today" : s === "late" ? "overdue" : "complete"}</span>
          </button>
        ))}
        <p><b>{COURSES.length}</b> open courses, 25 Sep</p>
      </div>

      <div className="ph-doses-chart">
        <div className="ph-doses-axis" aria-hidden>
          <span>Course</span>
          <svg viewBox={`0 0 ${W} 22`} preserveAspectRatio="none">{DAYS.map((d) => <line key={d} x1={x(d)} x2={x(d)} y1="16" y2="22" />)}</svg>
          <div>{DAYS.map((d) => <em key={d} style={{ left: `${(x(d) / W) * 100}%` }}>{d === 0 ? "Day 0" : d}</em>)}</div>
        </div>
        <ul>
          {COURSES.map((k, i) => {
            const st = status(k);
            return (
              <li key={k.id} className={`${row === i ? "is-on" : ""}${pick && pick !== st ? " is-dim" : ""}`} style={{ ["--i" as string]: i }}>
                <button type="button" aria-pressed={row === i} aria-label={`Course ${k.id}, day ${k.day}. ${LABEL[st]}. ${line(k)}`} onMouseEnter={() => setRow(i)} onFocus={() => setRow(i)} onClick={() => setRow(i)}>
                  <span className="ph-doses-id">{k.id}</span>
                  <svg viewBox={`0 0 ${W} 28`} aria-hidden focusable="false">
                    <line className="ph-d-base" x1={x(0)} x2={x(28)} y1="14" y2="14" />
                    <line className="ph-d-run" x1={x(0)} x2={x(k.day)} y1="14" y2="14" pathLength={1} />
                    {DAYS.map((d, j) => { const s = dose(k, d); return <circle key={d} className={`ph-d-dose is-${s}`} style={{ ["--j" as string]: j }} cx={x(d)} cy="14" r={s === "next" ? 4.5 : 6} />; })}
                    {st !== "complete" ? <path className="ph-d-now" d={`M${x(k.day)} 3 v22`} /> : null}
                  </svg>
                  <em className={`ph-chip is-${st}`}>{LABEL[st]}</em>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="ph-doses-read" aria-live="polite">
          <p><b>Course {c.id}, day {c.day}.</b> {line(c)}</p>
          <p className="ph-doses-animal">{c.animal}</p>
        </div>
        <p className="ph-doses-key" aria-hidden><i className="is-done" />Given<i className="is-today" />Due today<i className="is-late" />Missed<i className="is-next" />To come</p>
      </div>
    </div>
  );
}

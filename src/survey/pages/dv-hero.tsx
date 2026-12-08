"use client";

/* /developers, the opening picture: a request types itself, a response
   returns line by line, and each line fills a row of the record card
   beside it. The request is the shape of the governed API that is in
   development, and the window says so; no such endpoint is public yet.
   Rendered complete first, so without script or with reduced motion the
   whole exchange is simply there. */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { FxWindow } from "../fx/parts";
import { useInView } from "../fx/useInView";
import { DOG } from "../story";

const REQ = `GET /v1/animals/${DOG.id}?include=procedures,vaccinations`;
const K = ({ children }: { children: string }) => <span className="dv-k">&quot;{children}&quot;</span>;
const S = ({ children }: { children: string }) => <span className="dv-s">&quot;{children}&quot;</span>;
const LINES: ReactNode[] = [
  <><span className="dv-ok">200 OK</span> <span className="dv-c">read as: coordinator, operator</span></>,
  "{",
  <>  <K>type</K>: <S>animal</S>, <K>id</K>: <S>{DOG.id}</S>,</>,
  <>  <K>species</K>: <S>dog</S>, <K>sex</K>: <S>female</S>,</>,
  <>  <K>area</K>: <S>The banyan, market street</S>,</>,
  <>  <K>sterilisation</K>: {"{ "}<K>status</K>: <S>sterilised</S>, <K>date</K>: <S>2026-09-02</S>,</>,
  <>      <K>source</K>: <S>surgery register</S>{" },"}</>,
  <>  <K>vaccination</K>: {"{ "}<K>status</K>: <S>vaccinated</S>, <K>next_due</K>: <S>2027-09</S>{" },"}</>,
  <>  <K>release_photo</K>: <span className="dv-n">&quot;not_recorded&quot;</span>,</>,
  <>  <K>links</K>: [<S>events</S>, <S>procedures</S>, <S>evidence</S>, <S>programme</S>]</>,
  "}",
];
/* which response line fills which row of the card */
const ROWS: [number, string, string, string?][] = [
  [3, "Animal", DOG.what],
  [4, "Area", DOG.place],
  [6, "Sterilised", `${DOG.sterilised}, surgery register`, "ok"],
  [7, "Rabies vaccine", `Next due ${DOG.due}`, "ok"],
  [8, "Release photo", "Not recorded", "none"],
];

export function DvHero() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, "0px");
  const [t, setT] = useState(REQ.length);
  const [n, setN] = useState(LINES.length);
  const [live, setLive] = useState(false);
  useEffect(() => { if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setT(0); setN(0); setLive(true); } }, []);
  useEffect(() => {
    if (!live || !seen) return;
    let a = 0, b = 0; const timers: number[] = [];
    const type = window.setInterval(() => {
      a += 2; setT(Math.min(REQ.length, a));
      if (a >= REQ.length) { window.clearInterval(type); timers.push(window.setTimeout(() => { const ln = window.setInterval(() => { b += 1; setN(b); if (b >= LINES.length) window.clearInterval(ln); }, 210); timers.push(ln); }, 520)); }
    }, 38);
    return () => { window.clearInterval(type); timers.forEach((x) => { window.clearTimeout(x); window.clearInterval(x); }); };
  }, [live, seen]);
  const done = n >= LINES.length;
  return (
    <div ref={root} className="dv-hero">
      <FxWindow dark title="Junewell API" tag="Design preview" className="dv-hero-win">
        <div className="dv-code" role="img" aria-label={`A request for animal ${DOG.id} and the response it returns: the animal's species, area, sterilisation with its source, vaccination, a release photo marked not recorded, and its links.`}>
          <p className="dv-req"><span className="dv-pr" aria-hidden>$</span>{REQ.slice(0, t)}<i className={`dv-caret${t >= REQ.length ? " is-rest" : ""}`} aria-hidden /></p>
          <pre aria-hidden>{LINES.map((l, i) => <span key={i} className={`dv-ln${i < n ? " is-on" : ""}`}>{l}{"\n"}</span>)}</pre>
        </div>
      </FxWindow>
      <div className={`sy-card dv-hero-card${done ? " is-done" : ""}`}>
        <header><b className="sy-code">{DOG.id}</b><span className="dv-from">{done ? "From the response" : "Waiting"}</span></header>
        <dl>{ROWS.map(([at, k, v, tone]) => <div key={k} className={n > at ? "is-on" : undefined}><dt>{k}</dt><dd className={tone ? `is-${tone}` : undefined}>{v}</dd></div>)}</dl>
      </div>
    </div>
  );
}

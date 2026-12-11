"use client";

/* The Data Gallery: every piece is a live figure. Chips filter by kind
   and by field; a filter change is animated with a view transition where
   the browser has one and the reader has not asked for reduced motion. */

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { ArrowRight } from "lucide-react";
import { LazyMount } from "./fig";
import { DOMAINS, KINDS, KIND_WORD, PIECES, type Kind, type Piece } from "./pieces";

const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function PieceLinks({ piece }: { piece: Piece }) {
  return (
    <p className="gl-links">
      <Link className="sy-link" href={`/studio?sample=${piece.sample}`}>Open in Try Junewell<ArrowRight size={15} aria-hidden /></Link>
      {piece.model ? <Link className="sy-link" href={`/capabilities/applied-models/${piece.model}`}>About the model<ArrowRight size={15} aria-hidden /></Link> : null}
    </p>
  );
}

function PieceView({ piece, n }: { piece: Piece; n: number }) {
  const ref = useRef<HTMLElement | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: "0px 0px -18% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <article ref={ref} id={piece.id} className={`gl-piece is-${piece.layout} on-${piece.surface}${seen ? " is-in" : ""}`} data-kind={piece.kind} aria-labelledby={`${piece.id}-h`}
      style={{ "--gl-accent": piece.accent, viewTransitionName: `gl-${piece.id}` } as CSSProperties}>
      <div className="sy-wrap gl-piece-in">
        <header className="gl-head">
          <p className="gl-meta"><span className="gl-no">{String(n).padStart(2, "0")}</span><span>{KIND_WORD[piece.kind]}</span><span>{piece.domain}</span><span className="gl-sample">Sample data</span></p>
          <h2 id={`${piece.id}-h`}>{piece.title}</h2>
        </header>
        <div className="gl-figure">
          <LazyMount>{piece.figure()}</LazyMount>
        </div>
        <div className="gl-words">
          <p>{piece.words}</p>
          <PieceLinks piece={piece} />
        </div>
      </div>
    </article>
  );
}

export function Gallery() {
  const [kind, setKind] = useState<Kind | "all">("all");
  const [domain, setDomain] = useState<string>("all");
  const shown = PIECES.filter((p) => (kind === "all" || p.kind === kind) && (domain === "all" || p.domain === domain));
  const change = (fn: () => void) => {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (doc.startViewTransition && !still()) doc.startViewTransition(() => flushSync(fn));
    else fn();
  };
  const count = (k: Kind | "all", d: string) => PIECES.filter((p) => (k === "all" || p.kind === k) && (d === "all" || p.domain === d)).length;

  return (
    <div className="gl">
      <header className="gl-top">
        <div className="sy-wrap gl-top-in">
          <h1 className="fx-h1">Data gallery</h1>
          <div className="gl-top-words">
            <p className="fx-lede">{PIECES.length} working pieces built on the same infrastructure: datasets, maps, scientific analyses and models from {DOMAINS.length} fields. Each one is computed in this page and opens in Try Junewell.</p>
            <p className="gl-origin">The gallery runs on generated sample data.</p>
          </div>
        </div>
        <p className="gl-sr" role="status">Showing {shown.length} of {PIECES.length} pieces.</p>
      </header>
      <div className="gl-filters">
        <div className="sy-wrap gl-filters-in">
          <div className="gl-chips" role="group" aria-label="Filter by kind">
            <button type="button" aria-pressed={kind === "all"} onClick={() => change(() => setKind("all"))}>All kinds</button>
            {KINDS.map(([k, word]) => <button key={k} type="button" aria-pressed={kind === k} disabled={!count(k, domain)} onClick={() => change(() => setKind(kind === k ? "all" : k))}>{word}<i>{count(k, domain)}</i></button>)}
          </div>
          <div className="gl-chips" role="group" aria-label="Filter by field">
            <button type="button" aria-pressed={domain === "all"} onClick={() => change(() => setDomain("all"))}>All fields</button>
            {DOMAINS.map((d) => <button key={d} type="button" aria-pressed={domain === d} disabled={!count(kind, d)} onClick={() => change(() => setDomain(domain === d ? "all" : d))}>{d}<i>{count(kind, d)}</i></button>)}
          </div>
        </div>
      </div>
      <div className="gl-list">
        {shown.map((p) => <PieceView key={p.id} piece={p} n={PIECES.indexOf(p) + 1} />)}
      </div>
    </div>
  );
}

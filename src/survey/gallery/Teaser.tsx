"use client";

/* Three gallery pieces, compact, for use outside the gallery. Each is the
   same live figure the gallery shows and links to its place there. */

import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { LazyMount } from "./fig";
import { KIND_WORD, PIECES } from "./pieces";
import "./gallery.css";

const PICK = ["cold-chain-excursions", "herd-vaccination-coverage", "air-quality-by-site", "lab-turnaround"];

export function GalleryTeaser({ ids = PICK, className = "" }: { ids?: string[]; className?: string }) {
  const pieces = ids.map((id) => PIECES.find((p) => p.id === id)).filter((p) => p != null).slice(0, 3);
  return (
    <div className={`gl gl-teaser ${className}`}>
      <ul>
        {pieces.map((p) => (
          <li key={p.id} className={`on-${p.surface}`} style={{ "--gl-accent": p.accent } as CSSProperties}>
            <div className="gl-figure"><LazyMount>{p.figure()}</LazyMount></div>
            <p className="gl-meta"><span>{KIND_WORD[p.kind]}</span><span>{p.domain}</span><span className="gl-sample">Sample data</span></p>
            <h3><Link href={`/gallery#${p.id}`}>{p.title}<ArrowRight size={15} aria-hidden /></Link></h3>
          </li>
        ))}
      </ul>
    </div>
  );
}

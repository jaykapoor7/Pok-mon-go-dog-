"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { useInView } from "./useInView";

/** A block that gains `is-in` when it scrolls into view. Everything that arrives animates from that one class, in CSS. */
export function Reveal({ className = "", children, style, state }: { className?: string; children: ReactNode; style?: CSSProperties; state?: string | number }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref);
  return <div ref={ref} className={`${className}${seen ? " is-in" : ""}`} style={style} data-state={state}>{children}</div>;
}

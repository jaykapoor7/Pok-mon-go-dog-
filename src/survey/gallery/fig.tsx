"use client";

/* Shared parts of the gallery's figures: measuring, mounting on scroll,
   the tooltip, and a pointer and keyboard scrubber for charts. */

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent, type ReactNode } from "react";

export function useSize<T extends HTMLElement>(w0 = 900, h0 = 420) {
  const ref = useRef<T | null>(null);
  const [size, setSize] = useState({ w: w0, h: h0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => { const r = el.getBoundingClientRect(); if (r.width > 0 && r.height > 0) setSize((s) => (Math.abs(s.w - r.width) < 0.5 && Math.abs(s.h - r.height) < 0.5 ? s : { w: r.width, h: r.height })); };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

/** True while the element is within `margin` of the viewport. With `once`, stays true after the first time. */
export function useInView<T extends HTMLElement>(margin = "300px", once = true) {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); if (once) io.disconnect(); } else if (!once) setSeen(false); }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin, once]);
  return [ref, seen] as const;
}

/** Mounts its children when they come near the viewport, and holds their place until then. */
export function LazyMount({ children, className = "" }: { children: ReactNode; className?: string }) {
  const [ref, seen] = useInView<HTMLDivElement>("500px");
  return <div ref={ref} className={`gl-lazy ${className}`}>{seen ? children : <div className="gl-hold" aria-hidden />}</div>;
}

export type TipState = { x: number; y: number; title: ReactNode; lines: ReactNode[] } | null;
export function Tip({ tip, w }: { tip: TipState; w: number }) {
  if (!tip) return null;
  const right = tip.x > w * 0.6;
  return (
    <div className={`gl-tip${right ? " is-left" : ""}`} style={{ left: tip.x, top: tip.y }} role="presentation">
      <b>{tip.title}</b>
      {tip.lines.map((l, i) => <span key={i}>{l}</span>)}
    </div>
  );
}

/** An index along a chart's x axis, set by the pointer or the arrow keys. */
export function useScrub(n: number, at: (clientX: number, rect: DOMRect) => number) {
  const [i, setI] = useState<number | null>(null);
  const onPointerMove = useCallback((e: RPointerEvent<HTMLElement>) => { const v = at(e.clientX, e.currentTarget.getBoundingClientRect()); setI(Math.max(0, Math.min(n - 1, v))); }, [at, n]);
  const onPointerLeave = useCallback((e: RPointerEvent<HTMLElement>) => { if (e.pointerType === "mouse") setI(null); }, []);
  const onKeyDown = useCallback((e: KeyboardEvent<HTMLElement>) => {
    const step = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : e.key === "PageUp" ? -10 : e.key === "PageDown" ? 10 : 0;
    if (e.key === "Home") { e.preventDefault(); setI(0); return; }
    if (e.key === "End") { e.preventDefault(); setI(n - 1); return; }
    if (e.key === "Escape") { setI(null); return; }
    if (!step) return;
    e.preventDefault();
    setI((v) => Math.max(0, Math.min(n - 1, (v ?? (step > 0 ? -1 : n)) + step)));
  }, [n]);
  const onFocus = useCallback(() => setI((v) => v ?? Math.floor(n / 2)), [n]);
  const onBlur = useCallback(() => setI(null), []);
  return { i, setI, bind: { onPointerMove, onPointerDown: onPointerMove, onPointerLeave, onKeyDown, onFocus, onBlur } };
}

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-03-04" or "2026-03-04T14:00" as "4 Mar" or "4 Mar, 14:00". */
export function when(iso: string, time = false) {
  const [d, t] = iso.split("T");
  const [, m, dd] = d.split("-").map(Number);
  return `${dd} ${MON[m - 1]}${time && t ? `, ${t}` : ""}`;
}
export const int = (v: number) => Math.round(v).toLocaleString("en-GB");
export const one = (v: number) => v.toLocaleString("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const pct = (v: number, d = 0) => `${(v * 100).toFixed(d)}%`;

export const line = (pts: [number, number][]) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("");
export const band = (xs: number[], lo: number[], hi: number[]) => `${xs.map((x, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${hi[i].toFixed(1)}`).join("")}${xs.map((_, k) => { const i = xs.length - 1 - k; return `L${xs[i].toFixed(1)} ${lo[i].toFixed(1)}`; }).join("")}Z`;

/** A segmented control: one choice of a few, as real buttons. */
export function Seg<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="gl-seg" role="group" aria-label={label}>
      {options.map(([v, text]) => <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>{text}</button>)}
    </div>
  );
}

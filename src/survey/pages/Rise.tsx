"use client";

import { useEffect, useRef, type ReactNode } from "react";

/* A panel's contents arrive once, as the panel comes on screen: rows in
   order, meters filling to their value. Everything is drawn finished by
   default; the wait state is set only by script, only for a panel still
   below the screen, and never under reduced motion. So without script,
   or with motion reduced, the page shows the finished picture. */
export function Rise({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    el.dataset.rise = "wait";
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.rise = "in"; io.disconnect(); } }, { rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    return () => { io.disconnect(); delete el.dataset.rise; };
  }, []);
  return <div ref={ref} className={`sy-pg-rise ${className}`}>{children}</div>;
}

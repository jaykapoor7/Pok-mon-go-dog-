"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/* Lets each framed painting colour itself in when it comes into view: a
   pencil drawing, then watercolour spreading from three places (fx.css).
   One observer for the page. Skipped entirely for reduced motion. */
export function PaintIn() {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const crops = [...document.querySelectorAll<HTMLElement>(".fx-crop:not(.is-done)")];
    if (!crops.length) return;
    document.documentElement.classList.add("sy-paint");
    const done = (e: AnimationEvent) => { if (e.animationName === "fx-bloom") (e.currentTarget as HTMLElement).classList.add("is-done"); };
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    }, { threshold: 0.3 });
    for (const c of crops) { c.addEventListener("animationend", done); io.observe(c); }
    return () => { io.disconnect(); for (const c of crops) c.removeEventListener("animationend", done); };
  }, [path]);
  return null;
}

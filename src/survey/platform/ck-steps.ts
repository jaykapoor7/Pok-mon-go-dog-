"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

/* A small player for pictures that tell a short story in steps.

   The picture is rendered complete (its last step) on the server and
   with reduced motion, so it never depends on a timer to be legible.
   Where motion is welcome and the picture is on screen, it holds the
   finished state for a moment, then plays round from the first step.
   It waits while the visitor hovers or has focus inside it. */
export function useSteps(ref: RefObject<HTMLElement | null>, count: number, ms: number | number[], { loop = true, first }: { loop?: boolean; first?: number } = {}) {
  const [step, setStep] = useState(count - 1);
  const [held, setHeld] = useState(false);
  const [live, setLive] = useState(false);
  const [stopped, setStopped] = useState(false);
  const turns = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);

  useEffect(() => {
    if (!live || held || stopped) return;
    const last = step === count - 1;
    if (last && !loop && turns.current > 0) return;
    const wait = last && turns.current === 0 && first !== undefined ? first : Array.isArray(ms) ? ms[step] ?? 1200 : ms;
    const t = window.setTimeout(() => { if (last) turns.current++; setStep((s) => (s + 1) % count); }, wait);
    return () => window.clearTimeout(t);
  }, [live, held, stopped, step, count, ms, loop, first]);

  /** Go to a step by hand. `play` keeps the story running from there; otherwise it stays put. */
  const go = useCallback((s: number, play = false) => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStep(s); setStopped(still || !play);
  }, []);
  const hold = { onMouseEnter: () => setHeld(true), onMouseLeave: () => setHeld(false), onFocus: () => setHeld(true), onBlur: () => setHeld(false) };
  return { step, go, hold, held, live };
}

/** Text that types itself out while `on`; whole otherwise. */
export function useTyped(text: string, on: boolean, ms = 26) {
  const [n, setN] = useState(text.length);
  useEffect(() => {
    if (!on) { setN(text.length); return; }
    setN(0);
    let i = 0;
    const t = window.setInterval(() => { i += 1; setN(i); if (i >= text.length) window.clearInterval(t); }, ms);
    return () => window.clearInterval(t);
  }, [text, on, ms]);
  return text.slice(0, n);
}

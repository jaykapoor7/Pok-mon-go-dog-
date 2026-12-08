"use client";

import { useEffect, type RefObject } from "react";

/* Scroll, handed to CSS as one number.

   While the element is near the screen, `--p` on it runs from 0 to 1 as
   the page moves through it: 0 when its top reaches `lead` (a fraction of
   the screen's height below the top), 1 when its bottom reaches the
   screen's bottom. Everything that moves is then plain CSS reading
   `--p`, so there is no animation library and nothing to fall out of
   step. `onStep` reports which of `steps` equal parts the page is in.

   With reduced motion the number is never written: the stylesheet's own
   value stands, which is the finished picture. */
export function useProgress(ref: RefObject<HTMLElement | null>, { lead = 0, steps = 0, onStep }: { lead?: number; steps?: number; onStep?: (i: number) => void } = {}) {
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, live = false, last = -1, step = -1;
    const read = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      const span = r.height - vh * (1 - lead);
      const p = span <= 0 ? (r.top < vh * lead ? 1 : 0) : Math.min(1, Math.max(0, (vh * lead - r.top) / span));
      if (Math.abs(p - last) > 0.0004) { last = p; el.style.setProperty("--p", p.toFixed(4)); }
      if (steps && onStep) { const s = Math.min(steps - 1, Math.floor(p * steps)); if (s !== step) { step = s; onStep(s); } }
    };
    const on = () => { if (live && !raf) raf = window.requestAnimationFrame(read); };
    const io = new IntersectionObserver(([e]) => { live = e.isIntersecting; on(); }, { rootMargin: "20% 0px 20% 0px" });
    io.observe(el);
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    read();
    return () => { io.disconnect(); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); if (raf) window.cancelAnimationFrame(raf); el.style.removeProperty("--p"); };
    // onStep is expected to be stable (a state setter)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, lead, steps]);
}

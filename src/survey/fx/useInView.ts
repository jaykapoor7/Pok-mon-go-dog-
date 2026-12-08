"use client";

import { useEffect, useState, type RefObject } from "react";

/** True once the element has come into the window (and stays true). With reduced motion it is true from the start. */
export function useInView(ref: RefObject<HTMLElement | null>, margin = "0px 0px -18% 0px") {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return seen;
}

/** Whether motion is welcome. False on the server and until the browser has been asked. */
export function useMotion() {
  const [ok, setOk] = useState(false);
  useEffect(() => { setOk(!window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  return ok;
}

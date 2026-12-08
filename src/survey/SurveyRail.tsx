"use client";

/* ════════════════════════════════════════════════════════════════════
   The sheet's margin, across the top of every public page.

   A survey sheet says three things in its margin: which sheet this is,
   at what scale it is drawn, and what it does not claim. So does this
   one. The sheet number and name follow the section in the middle of
   the screen. The scale bar is true: it measures the painting that is
   on screen, at the size it is being shown, and changes when the window
   or the picture does. The note says the ward is a picture, not a place.
   ════════════════════════════════════════════════════════════════════ */

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const STEPS = [2, 5, 10, 20, 25, 50, 100, 200, 500];
const two = (n: number) => String(n).padStart(2, "0");

export function SurveyRail() {
  const path = usePathname() ?? "/";
  const [where, setWhere] = useState<{ n: number; of: number; name: string } | null>(null);
  const [page, setPage] = useState("");
  const [scale, setScale] = useState<{ m: number; px: number } | null>(null);
  const [time, setTime] = useState("");

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });
    const tick = () => setTime(fmt.format(new Date()));
    tick(); const t = window.setInterval(tick, 15000);
    return () => window.clearInterval(t);
  }, []);

  /* which sheet is under the middle of the window */
  useEffect(() => {
    setWhere(null);
    setPage(document.title.split(/[,·|]/)[0].trim());
    const secs = [...document.querySelectorAll<HTMLElement>("[data-sy-sheet]")];
    if (!secs.length) return;
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) { const el = e.target as HTMLElement; setWhere({ n: Number(el.dataset.sySheet), of: secs.length, name: el.dataset.syName ?? "" }); }
    }, { rootMargin: "-46% 0px -53% 0px" });
    secs.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [path]);

  /* the scale of whichever painting fills most of the window */
  useEffect(() => {
    setScale(null);
    const els = [...document.querySelectorAll<HTMLElement>("[data-sy-ppm]")];
    if (!els.length) return;
    const seen = new Map<HTMLElement, number>();
    const pick = () => {
      let best: HTMLElement | null = null, most = 0;
      for (const [el, a] of seen) if (a > most) { most = a; best = el; }
      if (!best) { setScale(null); return; }
      const ppm = Number(best.dataset.syPpm) * (best.getBoundingClientRect().width / Number(best.dataset.syNw));
      if (!Number.isFinite(ppm) || ppm <= 0) return;
      let m = STEPS[0];
      for (const s of STEPS) if (s * ppm <= 112) m = s;
      setScale({ m, px: Math.max(18, Math.round(m * ppm)) });
    };
    const io = new IntersectionObserver((es) => {
      for (const e of es) seen.set(e.target as HTMLElement, e.isIntersecting ? e.intersectionRect.width * e.intersectionRect.height : 0);
      pick();
    }, { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] });
    els.forEach((el) => io.observe(el));
    window.addEventListener("resize", pick);
    return () => { io.disconnect(); window.removeEventListener("resize", pick); };
  }, [path]);

  return (
    <div className="sy-rail">
      <div className="sy-wrap sy-rail-in">
        <p className="sy-rail-where" style={{ margin: 0 }}>
          <span className="sy-rail-dot" aria-hidden />
          {where ? <><b>Sheet {two(where.n)}/{two(where.of)}</b><span>{where.name}</span></> : <><b>Junewell</b><span>{page}</span></>}
        </p>
        {scale ? (
          <>
            <p className="sy-rail-scale" style={{ margin: 0 }} role="img" aria-label={`Scale of the picture on screen: this bar is ${scale.m} metres`}>
              <span aria-hidden>0</span><span className="sy-rail-bar" style={{ width: scale.px }} aria-hidden /><span aria-hidden>{scale.m} m</span>
            </p>
            <span className="sy-rail-sep" aria-hidden />
          </>
        ) : <span style={{ marginLeft: "auto" }} />}
        <span className="sy-rail-note">Product views are illustrative, not customer data</span>
        <span className="sy-rail-sep" aria-hidden />
        <span className="sy-rail-time" suppressHydrationWarning>{time ? `${time} IST` : ""}</span>
      </div>
    </div>
  );
}

"use client";

/* Chapters 01 to 06 on one sticky stage. The words scroll over it and stay in
   the page for readers and search engines; the stage reads the scroll
   position and never takes the scroll over. Without WebGL, rendered stills
   of the same stage stand in. */

import { useEffect, useRef, useState, type CSSProperties, type FocusEvent } from "react";
import Link from "next/link";
import { CHAPTERS, LEGEND, PLACE, PLATES } from "./copy";
import { T, clamp } from "./timeline";
import type { SceneHandle } from "./scene";

const NARROW = "(max-width: 759px), (orientation: portrait) and (max-width: 1099px)";
const at = (v: number) => ({ ["--at" as string]: v }) as CSSProperties;
const STEPS = ["hero", "apart", "register", "history", "pattern", "plan"] as const;

export function Story() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const scene = useRef<SceneHandle | null>(null);
  const [live, setLive] = useState(false);
  const [failed, setFailed] = useState(false);

  // Scroll position to u, eased per frame; long jumps cut.
  useEffect(() => {
    const el = root.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0, cur = -1;
    const frame = () => {
      raf = 0;
      const narrow = window.matchMedia(NARROW).matches;
      const unit = window.innerHeight * (narrow ? 0.82 : 0.86);
      const target = Math.max(0, -el.getBoundingClientRect().top / unit);
      if (cur < 0 || reduce.matches || Math.abs(target - cur) > 2.5) cur = target;
      else cur += (target - cur) * 0.12;
      el.style.setProperty("--u", cur.toFixed(4));
      scene.current?.setU(cur);
      let step: (typeof STEPS)[number] = "hero";
      for (const s of STEPS) if (cur >= T[s] - 0.5) step = s;
      if (el.dataset.step !== step) el.dataset.step = step;
      if (Math.abs(target - cur) > 0.0005) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    kick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", kick); window.removeEventListener("resize", kick); };
  }, []);

  // The stage loads after first paint.
  useEffect(() => {
    let dead = false;
    const go = async () => {
      const probe = document.createElement("canvas");
      if (!probe.getContext("webgl2")) { setFailed(true); return; }
      try {
        const { startScene } = await import("./scene");
        const s = await startScene({
          canvas: canvas.current!, layer: layer.current!,
          narrow: window.matchMedia(NARROW).matches,
          reduce: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onFirstFrame: () => setLive(true),
        });
        if (dead) { s.dispose(); return; }
        scene.current = s;
        s.setU(parseFloat(getComputedStyle(root.current!).getPropertyValue("--u")) || 0);
      } catch (err) {
        console.error(err);
        setFailed(true);
      }
    };
    const idle = (window as unknown as { requestIdleCallback?: (f: () => void, o?: object) => number }).requestIdleCallback;
    const h = idle ? idle(() => void go(), { timeout: 900 }) : window.setTimeout(() => void go(), 200);
    const onResize = () => scene.current?.resize();
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      scene.current?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      dead = true;
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      if (!idle) window.clearTimeout(h);
      scene.current?.dispose(); scene.current = null;
    };
  }, []);

  const unitPx = () => window.innerHeight * (window.matchMedia(NARROW).matches ? 0.82 : 0.86);
  const goTo = (u: number) => {
    const el = root.current!;
    const y = el.getBoundingClientRect().top + window.scrollY + u * unitPx();
    window.scrollTo({ top: y, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  // Keyboard focus brings its words on screen.
  const reveal = (e: FocusEvent) => {
    const block = (e.target as HTMLElement).closest<HTMLElement>("[data-at]");
    if (!block) return;
    const el = root.current!;
    const y = el.getBoundingClientRect().top + window.scrollY + parseFloat(block.dataset.at!) * unitPx();
    if (Math.abs(window.scrollY - y) > unitPx() * 0.4) window.scrollTo({ top: y, behavior: "instant" });
  };

  return (
    <section ref={root} onFocus={reveal} className={`ex-story${live ? " is-live" : ""}${failed ? " is-static" : ""}`} data-step="hero" style={{ ["--end" as string]: T.end }} aria-label="How Junewell works">
      <div className="ex-stage">
        <picture className="ex-poster">
          <source media={NARROW} srcSet="/exhibit/hero-phone.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/exhibit/hero-desktop.webp" alt="" fetchPriority="high" decoding="async" />
        </picture>
        {failed && STEPS.slice(1).map((st) => (
          <picture key={st} className="ex-still" data-for={st}>
            <source media={NARROW} srcSet={`/exhibit/still-${st}-phone.webp`} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/exhibit/still-${st}-desktop.webp`} alt="" loading="lazy" decoding="async" />
          </picture>
        ))}
        <canvas ref={canvas} aria-hidden="true" />
        <div className="ex-layer" ref={layer} aria-hidden="true">
          <svg className="ex-lines" data-tag-lines="" />
          {PLATES.map((p) => (
            <span key={p.key} className={`ex-tag${p.real ? "" : " is-ill"}`} data-plate={p.key}><b>{p.name}</b><small>{p.how}</small></span>
          ))}
          <svg className="ex-lines is-herd" data-herd-lines="" />
          <span className="ex-herd" data-herd="" data-one="0">
            <b className="is-three">One herd, three records</b>
            <b className="is-one">One herd, one history</b>
            <small className="is-three">A register number, an owner&apos;s name, a sample number</small>
            <small className="is-one">Linked by place, time and identity</small>
          </span>
          <span className="ex-axis" data-axis=""><b>100 days</b><small>Time runs upward</small></span>
        </div>
        <div className="ex-legend is-history" aria-hidden="true">
          {LEGEND.marks.map((m) => (<span key={m.kind} className={`is-${m.kind}`}><i />{m.label}</span>))}
        </div>
        <div className="ex-legend is-pattern" aria-hidden="true">
          <span className="ex-ramp"><i />{LEGEND.estimate}</span>
          <span className="ex-thin"><i />{LEGEND.thin}</span>
        </div>
        <div className="ex-legend is-plan" aria-hidden="true">
          <span className="ex-pri"><i />{LEGEND.priority}</span>
          <span className="ex-route"><i />{LEGEND.routes}</span>
        </div>
        <p className="ex-place">{PLACE.name}. {PLACE.size}.</p>
        <p className="ex-note">Real geography<span className="ex-note-src">: Copernicus Sentinel-2, OpenStreetMap</span>. Herds and records are illustrative.</p>
      </div>

      <header className="ex-hero" data-at="0" style={at(0)}>
        <h1>A better understanding of life.</h1>
        <p>Data and intelligence infrastructure for animal health, livestock and agriculture, animal welfare and public health.</p>
        <div className="ex-acts">
          <a className="ex-btn" href="#how" onClick={(e) => { e.preventDefault(); goTo(T.apart); }}>See how it works</a>
          <Link className="ex-btn is-quiet" href="/contact">Work with us</Link>
        </div>
      </header>

      <div id="how" className="ex-anchor" style={at(T.apart - 0.45)} />
      {CHAPTERS.map((ch) => {
        const u = T[ch.key];
        return (
          <article key={ch.key} className={`ex-step is-${ch.key}`} data-at={u} style={at(clamp(u - 0.05, 0, 99))} aria-labelledby={`ex-${ch.key}`}>
            <div className="ex-copy">
              <h2 id={`ex-${ch.key}`}>{ch.title}</h2>
              <p>{ch.text}</p>
            </div>
          </article>
        );
      })}
    </section>
  );
}

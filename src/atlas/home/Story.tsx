"use client";

/* The homepage story: one real landscape on one persistent WebGL stage,
   read chapter by chapter as the visitor scrolls (beats.ts). The words
   scroll over the stage; the stage only changes what it shows. Chapters 5
   to 7 open a console over the same ground: an illustrative outbreak, the
   choice of intervention and an agent working through it. */

import { useEffect, useMemo, useRef, useState, type FocusEvent } from "react";
import Link from "next/link";
import { BEATS, U, band, clamp, ease, ramp } from "./beats";
import { CONSOLE, HISTORY, LOOP, SLIPS, STEPS } from "./copy";
import type { Scenario, Strategy } from "../scenario";
import { STRATEGY_NAMES } from "../scenario";
import { Console, type ConsoleState } from "./Console";

type Engine = {
  setU(u: number): void;
  setConsole(s: ConsoleState): void;
  setLoop(i: number | null): void;
  dispose(): void;
  scenario: Scenario;
  km: [number, number];
};

const STACKED = "(max-width: 759px), (orientation: portrait) and (max-width: 1099px)";

export function Story() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const [live, setLive] = useState(false);
  const [failed, setFailed] = useState(false);
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [con, setCon] = useState<ConsoleState>({ step: null, day: 0, strat: "none", agent: 0, selected: null, dayLocked: false, stratLocked: false });
  const [loopFocus, setLoopFocus] = useState<number | null>(null);
  useEffect(() => { engine.current?.setLoop(loopFocus); }, [loopFocus]);
  const conRef = useRef(con);
  conRef.current = con;

  // Scroll position in story units, and the console state that follows from it.
  useEffect(() => {
    const el = root.current!;
    let raf = 0, cur = -1, target = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const unit = () => window.innerHeight * (window.matchMedia(STACKED).matches ? 0.82 : 0.86);
    const measure = () => { target = clamp(-el.getBoundingClientRect().top / unit(), 0, U.end); };
    const frame = () => {
      raf = 0;
      measure();
      // Long jumps (a link or keyboard focus) cut rather than fly through the story.
      if (cur < 0 || reduce.matches || Math.abs(target - cur) > 3) cur = target;
      else cur += (target - cur) * 0.14;
      el.style.setProperty("--u", cur.toFixed(4));
      engine.current?.setU(cur);
      // Discrete console state.
      const c = conRef.current;
      const step = cur >= U.ask - 0.45 ? "ask" : cur >= U.act - 0.45 ? "act" : cur >= U.see - 0.55 ? "see" : null;
      let day = c.day, strat = c.strat, agent = c.agent;
      if (step === "see" && !c.dayLocked) day = Math.round(99 * ramp(cur, U.see - 0.15, U.act - 0.55));
      if (step === "act") { day = 70; if (!c.stratLocked) strat = cur < U.act + 0.25 ? "none" : cur < U.act + 0.55 ? "ring" : "guided"; }
      if (step === "ask") { day = 30; strat = "guided"; agent = Math.min(6, Math.floor(ramp(cur, U.ask - 0.2, U.end - 0.35) * 7)); }
      if (step !== c.step || day !== c.day || strat !== c.strat || agent !== c.agent) {
        const dayLocked = step === c.step ? c.dayLocked : false, stratLocked = step === c.step ? c.stratLocked : false;
        setCon({ ...c, step, day, strat, agent, dayLocked, stratLocked, selected: step ? c.selected : null });
      }
      if (Math.abs(target - cur) > 0.0005) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    kick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", kick); window.removeEventListener("resize", kick); };
  }, []);

  useEffect(() => { engine.current?.setConsole(con); }, [con]);

  // The engine loads after first paint; until then, and without WebGL, the poster stands in.
  useEffect(() => {
    let dead = false;
    const go = async () => {
      const probe = document.createElement("canvas");
      if (!probe.getContext("webgl2")) { setFailed(true); return; }
      try {
        const { startEngine } = await import("./engine");
        const narrow = window.matchMedia(STACKED).matches;
        const e = await startEngine({ canvas: canvas.current!, layer: layer.current!, narrow, beats: BEATS, onPick: (i) => setCon((c) => ({ ...c, selected: c.selected === i ? null : i })) });
        if (dead) { e.dispose(); return; }
        engine.current = e;
        setScenario(e.scenario);
        e.setConsole(conRef.current);
        e.setU(parseFloat(getComputedStyle(root.current!).getPropertyValue("--u")) || 0);
        requestAnimationFrame(() => setLive(true));
      } catch (err) {
        console.error(err);
        setFailed(true);
      }
    };
    const idle = (window as unknown as { requestIdleCallback?: (f: () => void, o?: object) => number }).requestIdleCallback;
    const h = idle ? idle(() => void go(), { timeout: 1200 }) : window.setTimeout(() => void go(), 300);
    return () => { dead = true; if (!idle) window.clearTimeout(h); engine.current?.dispose(); engine.current = null; };
  }, []);

  const slips = useMemo(() => SLIPS, []);

  // Keyboard focus brings its chapter on screen: the words fade with scroll, so a
  // control scrolled only just into view would still be invisible.
  const reveal = (e: FocusEvent) => {
    const el = root.current, t = e.target as HTMLElement;
    if (!el) return;
    const step = t.closest<HTMLElement>(".at-step");
    const at = t.closest(".at-sky-side") ? 0
      : step ? parseFloat(step.style.getPropertyValue("--at"))
      : t.closest(".at-console") && !conRef.current.step ? U.see : null;
    if (at === null || Number.isNaN(at)) return;
    const unit = window.innerHeight * (window.matchMedia(STACKED).matches ? 0.82 : 0.86);
    const y = el.getBoundingClientRect().top + window.scrollY + at * unit;
    if (Math.abs(window.scrollY - y) > unit * 0.3) window.scrollTo({ top: y, behavior: "instant" });
  };

  return (
    <section ref={root} onFocus={reveal} className={`at-story${live ? " is-live" : ""}${failed ? " is-static" : ""}${con.step ? " is-console" : ""}`} aria-label="A better understanding of life" style={{ ["--u-end" as string]: U.end }}>
      <div className="at-stage">
        {/* The opening words sit in the sky, behind the ridge. */}
        <div className="at-sky">
          <h1><span>A better understanding</span> <span>of life.</span></h1>
        </div>
        <div className="at-sky-side">
          <p>Data and intelligence infrastructure for animal health, agriculture and public health.</p>
          <div className="at-acts">
            <a className="at-btn" href="#technology">Explore the technology</a>
            <Link className="at-btn is-quiet" href="/contact">Work with us</Link>
          </div>
        </div>
        <picture className="at-poster">
          <source media={STACKED} srcSet="/atlas/hero/poster-phone.avif" type="image/avif" />
          <source srcSet="/atlas/hero/poster-desktop.avif" type="image/avif" />
          <img src="/atlas/hero/poster-desktop.webp" alt="" fetchPriority="high" decoding="async" />
        </picture>
        <canvas ref={canvas} className="at-canvas" aria-hidden="true" />
        <p className="at-credit">Nilgiris and the Bhavani plains, Tamil Nadu. Sentinel-2 image, 21 February 2025.</p>
        <div ref={layer} className="at-labels" aria-hidden="true">
          {slips.map((s) => (
            <div key={s.id} className="at-slip" data-slip={s.id}>
              <b>{s.src}</b>
              <dl>
                {s.rows.map(([k, v]) => {
                  const fixed = s.fix.find(([fk]) => fk === k);
                  return (
                    <div key={k} className={fixed ? "is-fix" : undefined}>
                      <dt>{k}</dt>
                      <dd><span className="raw">{v}</span>{fixed && <span className="std">{fixed[1]}</span>}</dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          ))}
        </div>
        <ol className="at-history" aria-label="One herd's history, once the records are joined">
          {HISTORY.map(([d, src, what]) => (
            <li key={d + src}><time>{d}</time><b>{src}</b><span>{what}</span></li>
          ))}
        </ol>
        <div className="at-scale" aria-hidden="true"><span className="at-scale-bar" /> 10 km <span className="at-scale-sep" /> Height ×2.2</div>
      </div>

      {/* The words. Each block is placed at its beat and scrolls over the stage. */}
      {STEPS.map((s) => (
        <div key={s.id} className={`at-step is-${s.kind} at-${s.place ?? "left"}`} style={{ ["--at" as string]: s.u }}>
          <div className="at-card">
            {s.kind === "chapter" ? <h2>{s.title}</h2> : <h3>{s.title}</h3>}
            {s.body && <p>{s.body}</p>}
            {s.note && <small>{s.note}</small>}
          </div>
        </div>
      ))}
      <div id="technology" className="at-step is-chapter at-loop" style={{ ["--at" as string]: LOOP.u }}>
        <div className="at-card is-wide">
          <h2>{LOOP.title}</h2>
          <p>{LOOP.body}</p>
          <ol className="at-loop-steps" onMouseLeave={() => setLoopFocus(null)}>
            {LOOP.steps.map(([t, d], i) => (
              <li key={t}>
                <button type="button" aria-pressed={loopFocus === i} onMouseEnter={() => setLoopFocus(i)} onFocus={() => setLoopFocus(i)} onClick={() => setLoopFocus(loopFocus === i ? null : i)}>
                  <b>{t}</b><span>{d}</span>
                </button>
              </li>
            ))}
          </ol>
          <Link className="at-link" href="/technology">How the system is built</Link>
        </div>
      </div>
      {/* The console follows the loop in reading order, so the keyboard reaches it
          after the six steps; it shares the stage's place on screen. */}
      <div className="at-con-dock">
        {scenario && <Console scenario={scenario} state={con} setState={setCon} km={engine.current?.km ?? [52.38, 47.55]} />}
      </div>
      {(["see", "act", "ask"] as const).map((k) => (
        <div key={k} id={{ see: "outbreak", act: "action", ask: "agent" }[k]} className="at-step is-chapter at-console-copy" style={{ ["--at" as string]: CONSOLE[k].u }}>
          <div className="at-card">
            <h2>{CONSOLE[k].title}</h2>
            <p>{CONSOLE[k].body}</p>
          </div>
        </div>
      ))}
      <noscript><p className="at-noscript">The interactive landscape needs JavaScript. Every chapter&apos;s words are above.</p></noscript>
    </section>
  );
}

export type { Strategy };
export { STRATEGY_NAMES, band, ease };

"use client";

/* Chapters 01 to 03 on one sticky stage: the collection (company), one
   animal followed from observation to action (technology), and the same
   infrastructure applied to six kinds of animal (applications). The words
   scroll over the stage; the stage reads the scroll position and never
   takes over the scroll. */

import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type PointerEvent } from "react";
import Link from "next/link";
import { APPS, RECORD, STEPS } from "./copy";
import { T, band, clamp, ease, ramp } from "./timeline";
import { Rise } from "./Rise";
import type { World } from "./world";

const NARROW = "(max-width: 759px), (orientation: portrait) and (max-width: 1099px)";

/* Where "Next scene" goes, and what the caption under the stage says there. */
const STOPS: [number, string][] = [
  [T.observe, "Observe"], [T.structure, "Structure"], [T.connect, "Connect"], [T.analyse, "Analyse"], [T.act, "Act"],
  ...APPS.map((a, i) => [T.apps + i, a.name] as [number, string]),
];
const CAPTION: Record<string, string> = {
  hero: "",
  observe: "Example animal: a cow, 4 years, Farm C",
  structure: "Example record, six sources",
  connect: "Example network: three farms, a clinic, a laboratory and a collection centre",
  analyse: "Illustrative data and forecast",
  act: "Illustrative plan",
  apps: "Illustrative scene",
};
const at = (v: number) => ({ ["--at" as string]: v }) as CSSProperties;

/* Illustrative weekly cases at Farm C with an 80% interval, for the analyse step. */
const WEEKS = [1, 0, 2, 1, 3, 2, 4, 6, 9];
const FCAST: [number, number, number][] = [[9, 9, 9], [12, 9, 16], [15, 10, 22], [17, 10, 27]];

function Chart() {
  const W = 300, H = 120, x = (i: number) => 8 + (i / (WEEKS.length + FCAST.length - 2)) * (W - 16), y = (v: number) => H - 14 - (v / 28) * (H - 26);
  const obs = WEEKS.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const off = WEEKS.length - 1;
  const band = FCAST.map(([, lo], i) => `${x(off + i)},${y(lo)}`).join(" ") + " " + FCAST.slice().reverse().map(([, , hi], i) => `${x(off + FCAST.length - 1 - i)},${y(hi)}`).join(" ");
  const mid = FCAST.map(([m], i) => `${x(off + i)},${y(m)}`).join(" ");
  return (
    <svg className="sx-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Weekly cases at Farm C rising over nine weeks, with a forecast that keeps rising and widens.">
      <line x1="8" x2={W - 8} y1={H - 14} y2={H - 14} className="ax" />
      <polygon points={band} className="band" />
      <polyline points={obs} className="obs" />
      <polyline points={mid} className="fc" />
      <line x1={x(off)} x2={x(off)} y1="8" y2={H - 14} className="now" />
      <text x={x(off) - 4} y="14" textAnchor="end">Today</text>
      <text x={W - 8} y={H - 2} textAnchor="end">Forecast, 80% interval</text>
    </svg>
  );
}

export function Collection() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const world = useRef<World | null>(null);
  const [live, setLive] = useState(false);
  const [failed, setFailed] = useState(false);
  const [app, setApp] = useState(0);
  const [step, setStep] = useState("hero");
  const [next, setNext] = useState(0);
  const [prog, setProg] = useState(0);

  // Scroll position to u, eased; long jumps cut.
  useEffect(() => {
    const el = root.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0, cur = -1;
    const rows = () => Array.from(el.querySelectorAll<HTMLElement>(".sx-rec [data-k]"));
    const calls = () => Array.from(el.querySelectorAll<HTMLElement>(".sx-call"));
    const frame = () => {
      raf = 0;
      const narrow = window.matchMedia(NARROW).matches;
      const unit = window.innerHeight * (narrow ? 0.82 : 0.86);
      const target = Math.max(0, -el.getBoundingClientRect().top / unit);
      if (cur < 0 || reduce.matches || Math.abs(target - cur) > 3) cur = target;
      else cur += (target - cur) * 0.14;
      el.style.setProperty("--u", cur.toFixed(4));
      el.style.setProperty("--prog", clamp(cur / (T.apps + APPS.length - 1)).toFixed(4));
      const nx = STOPS.findIndex(([at]) => at > Math.max(cur, target) + 0.12);
      setNext((p) => (p === nx ? p : nx));
      world.current?.setU(cur);
      // Observations leave the animal for the record card.
      const k = narrow ? 1 : ease(ramp(cur, T.structure - 0.5, T.structure - 0.08));
      el.style.setProperty("--k", k.toFixed(3));
      el.style.setProperty("--obs", band(cur, T.observe - 0.75, T.observe - 0.35, narrow ? T.structure - 0.6 : T.structure - 0.14, narrow ? T.structure - 0.4 : T.structure - 0.04).toFixed(3));
      if (k > 0 && k < 1) {
        const box = el.querySelector(".sx-stage")!.getBoundingClientRect();
        const rs = rows();
        for (const c of calls()) {
          const r = rs.find((x) => x.dataset.k === c.dataset.k);
          if (!r) continue;
          const b = r.getBoundingClientRect();
          c.style.setProperty("--rx", `${b.left - box.left}px`);
          c.style.setProperty("--ry", `${b.top - box.top + b.height / 2}px`);
        }
      }
      const step = cur < T.observe - 0.5 ? "hero" : cur < T.structure - 0.45 ? "observe" : cur < T.connect - 0.5 ? "structure" : cur < T.analyse - 0.5 ? "connect" : cur < T.act - 0.5 ? "analyse" : cur < T.apps - 0.6 ? "act" : "apps";
      if (el.dataset.step !== step) { el.dataset.step = step; setStep(step); }
      const i = clamp(Math.round(cur - T.apps), 0, APPS.length - 1);
      setApp((p) => (p === i ? p : i));
      if (Math.abs(target - cur) > 0.0005) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    kick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", kick); window.removeEventListener("resize", kick); };
  }, []);

  // The world loads after first paint; without WebGL the stills stand in.
  useEffect(() => {
    let dead = false;
    const go = async () => {
      const probe = document.createElement("canvas");
      if (!probe.getContext("webgl2")) { setFailed(true); return; }
      try {
        const { startWorld } = await import("./world");
        const w = await startWorld({
          canvas: canvas.current!, layer: layer.current!,
          narrow: window.matchMedia(NARROW).matches,
          reduce: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onFirstFrame: () => setLive(true),
          onProgress: (p) => setProg(p),
        });
        if (dead) { w.dispose(); return; }
        world.current = w;
        w.setU(parseFloat(getComputedStyle(root.current!).getPropertyValue("--u")) || 0);
        await w.ready;
      } catch (err) {
        console.error(err);
        setFailed(true);
      }
    };
    const idle = (window as unknown as { requestIdleCallback?: (f: () => void, o?: object) => number }).requestIdleCallback;
    const h = idle ? idle(() => void go(), { timeout: 900 }) : window.setTimeout(() => void go(), 200);
    const onResize = () => world.current?.resize();
    window.addEventListener("resize", onResize);
    return () => { dead = true; window.removeEventListener("resize", onResize); if (!idle) window.clearTimeout(h); world.current?.dispose(); world.current = null; };
  }, []);

  const unitPx = () => window.innerHeight * (window.matchMedia(NARROW).matches ? 0.82 : 0.86);
  const goTo = (u: number) => {
    const el = root.current!;
    const y = el.getBoundingClientRect().top + window.scrollY + u * unitPx();
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: y, behavior: smooth ? "smooth" : "instant" });
  };

  // Next scene: the following stop, or on to the product after the last one.
  const goNext = () => {
    if (next >= 0) { goTo(STOPS[next][0]); return; }
    document.getElementById("product")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };

  // The pointer parts the grass in the opening (fine pointers only).
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !world.current) return;
    const r = canvas.current!.getBoundingClientRect();
    world.current.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  };

  // Keyboard focus brings its words on screen.
  const reveal = (e: FocusEvent) => {
    const t = e.target as HTMLElement, el = root.current!;
    const block = t.closest<HTMLElement>("[data-at]");
    if (!block) return;
    const u = parseFloat(block.dataset.at!);
    const y = el.getBoundingClientRect().top + window.scrollY + u * unitPx();
    if (Math.abs(window.scrollY - y) > unitPx() * 0.4) window.scrollTo({ top: y, behavior: "instant" });
  };

  const cur = APPS[app];

  return (
    <section ref={root} onFocus={reveal} onPointerMove={onPointer} onPointerLeave={() => world.current?.setPointer(null)} className={`sx-world${live ? " is-live" : ""}${failed ? " is-static" : ""}`} data-step="hero" style={{ ["--end" as string]: T.end }} aria-label="Junewell">
      <div className="sx-stage">
        <picture className="sx-poster">
          <source media="(max-width: 759px), (orientation: portrait) and (max-width: 1099px)" srcSet="/specimen/poster-phone.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/specimen/poster-desktop.webp" alt="" fetchPriority="high" decoding="async" />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="sx-layer" ref={layer} aria-hidden="true">
          {RECORD.obs.map((o) => (
            <div key={o.key} className="sx-call" data-a={`obs-${o.key}`} data-k={o.key}>
              <i /><span><b>{o.label}</b><small>{o.source}</small></span>
            </div>
          ))}
          <div className="sx-node is-cow" data-a="n-cow"><b>{RECORD.id}</b></div>
          <div className="sx-node" data-a="n-clinic"><b>Veterinary clinic</b></div>
          <div className="sx-node" data-a="n-lab"><b>Laboratory</b></div>
          <div className="sx-node" data-a="n-centre"><b>Milk collection centre</b></div>
          <div className="sx-node is-farm" data-a="n-farmA"><b>Farm A</b><small>14 cattle</small></div>
          <div className="sx-node is-farm" data-a="n-farmB"><b>Farm B</b><small>13 cattle</small></div>
          <div className="sx-node is-farm" data-a="n-farmC"><b>Farm C</b><small>17 cattle</small></div>
          <div className="sx-node is-risk" data-a="n-risk"><b>Rising risk</b><small>Farm C, spreading toward B</small></div>
        </div>
        <p className="sx-note" aria-hidden="true">{CAPTION[step]}</p>
        {!live && !failed && (
          <div className="sx-load" role="progressbar" aria-label="Loading the 3D field" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(prog * 100)}>
            <i style={{ ["--p" as string]: prog } as CSSProperties} />
            <span>{Math.round(prog * 100)}%</span>
          </div>
        )}
        <button type="button" className={`sx-next${step === "hero" ? " is-off" : ""}`} onClick={goNext} aria-label={next >= 0 ? `Next scene: ${STOPS[next][1]}` : "Next: the product"} tabIndex={step === "hero" ? -1 : 0}>
          <svg viewBox="0 0 56 56" aria-hidden="true">
            <circle className="tr" cx="28" cy="28" r="26.5" pathLength={1} />
            <circle className="pr" cx="28" cy="28" r="26.5" pathLength={1} />
            <path d="M28 20v15M22 29l6 6 6-6" />
          </svg>
          <span className="lb" aria-hidden="true">{next >= 0 ? STOPS[next][1] : "The product"}</span>
        </button>
      </div>

      {/* 01 Company */}
      <header className="sx-hero" data-at="0" style={at(0)}>
        <h1>A better understanding of life.</h1>
        <p>Data and intelligence infrastructure for animal health, agriculture and public health.</p>
        <div className="sx-acts">
          <a className="sx-btn" href="#how" onClick={(e) => { e.preventDefault(); goTo(T.observe); }}>See how it works</a>
          <Link className="sx-btn is-quiet" href="/contact">Work with us</Link>
        </div>
      </header>

      {/* 02 Technology */}
      <div id="how" className="sx-anchor" style={at(T.observe - 0.5)} />
      {STEPS.map((s, i) => {
        const u = T[s.at as keyof typeof T] as number;
        return (
          <article key={s.key} className={`sx-step is-${s.key}`} data-at={u} style={at(u)} aria-labelledby={`sx-${s.key}`}>
            <div className="sx-copy">
              {i === 0 && <h2 className="sx-ch">How it works</h2>}
              <Rise as="h3" id={`sx-${s.key}`} lead={<span className="sx-n">{i + 1}</span>} text={s.title} />
              <p className="sx-fade">{s.text}</p>
            </div>
            {s.key === "structure" && (
              <div className="sx-card sx-rec">
                <p className="sx-card-h"><b>{RECORD.id}</b><span>{RECORD.title}</span></p>
                <dl>
                  {RECORD.obs.map((o) => (
                    <div key={o.key} data-k={o.key}><dt>{o.label}</dt><dd>{o.value}</dd><dd className="src">{o.source}</dd></div>
                  ))}
                </dl>
                <p className="sx-card-f">Example record</p>
              </div>
            )}
            {s.key === "analyse" && (
              <div className="sx-card">
                <p className="sx-card-h"><b>Farm C</b><span>Cases per week</span></p>
                <Chart />
                <p className="sx-card-f">Illustrative data. A forecast is a range, not a number.</p>
              </div>
            )}
            {s.key === "act" && (
              <div className="sx-card sx-plan">
                <p className="sx-card-h"><b>Vaccination plan</b><span>Prepared from the finding</span></p>
                <ol>
                  <li><b>Farm C</b><span>Ring vaccination, 17 cattle</span></li>
                  <li><b>Farm B</b><span>13 cattle, within 3 days</span></li>
                  <li><b>2 field teams</b><span>From the veterinary clinic</span></li>
                </ol>
                <p className="sx-await">Awaiting approval by the district veterinary officer</p>
                <p className="sx-card-f">Each vaccination is recorded, and becomes the next observation.</p>
              </div>
            )}
          </article>
        );
      })}

      {/* 03 Applications */}
      <div className="sx-apps-run" style={at(T.apps - 0.25)}>
        <div className="sx-apps" data-at={T.apps}>
          <div className="sx-apps-l">
            <Rise as="h2" id="sx-apps-h" text="One infrastructure." after="Many applications." />
            <ul className="sx-tabs" aria-labelledby="sx-apps-h">
              {APPS.map((a, i) => (
                <li key={a.name}>
                  <button type="button" aria-pressed={i === app} onClick={() => goTo(T.apps + i)}>
                    {a.name}<span className={a.status === "In use" ? "is-live" : ""}>{a.status}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="sx-apps-r" aria-live="polite">
            <p className="sx-status"><span className={cur.status === "In use" ? "is-live" : ""}>{cur.status}</span></p>
            <h3>{cur.name}</h3>
            <p className="sx-problem">{cur.problem}</p>
            <p className="sx-enables">{cur.enables}</p>
            {cur.species === "dog" && <Link className="sx-link" href="/our-work">Our work in canine health</Link>}
          </div>
        </div>
      </div>
    </section>
  );
}

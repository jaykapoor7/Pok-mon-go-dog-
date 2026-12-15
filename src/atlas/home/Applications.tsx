"use client";

/* One infrastructure, many applications: the same records, models and
   workflows over different animals and landscapes. Each application is
   shown on a real landscape where that kind of animal health matters. Only
   canine health is in use today; the others are marked as potential. */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type App = {
  id: string; name: string; place: string; region: string; ex: number; az: number;
  status: "In use" | "Potential application";
  line: string; joins: string[]; link?: { href: string; label: string };
};

const APPS: App[] = [
  { id: "canine", name: "Canine health", place: "Coimbatore, Tamil Nadu", region: "canine", ex: 5, az: 0.5, status: "In use",
    line: "Vaccination, sterilisation, bites and rescues, recorded animal by animal for animal welfare organisations and city programmes.",
    joins: ["Individual dogs and their histories", "Ward programmes and field teams", "Bite cases and follow-up"], link: { href: "#evidence", label: "Read the case study" } },
  { id: "bovine", name: "Dairy cattle", place: "Anand, Gujarat", region: "bovine", ex: 14, az: 0.7, status: "Potential application",
    line: "Herd health, breeding and milk records from village cooperatives, joined with veterinary visits and disease reports.",
    joins: ["Animals, herds and villages", "Milk yield and health events", "Vaccination and disease reports"] },
  { id: "poultry", name: "Poultry", place: "Namakkal, Tamil Nadu", region: "poultry", ex: 4, az: 0.4, status: "Potential application",
    line: "Flock health and biosecurity across dense layer farms, with early warning for avian influenza.",
    joins: ["Farms, sheds and flocks", "Mortality and production", "Laboratory results and movements"] },
  { id: "aquatic", name: "Aquaculture", place: "Kolleru, Andhra Pradesh", region: "aquatic", ex: 10, az: 0.9, status: "Potential application",
    line: "Water quality, disease events and harvests across fish and shrimp ponds around a protected wetland.",
    joins: ["Ponds and farms", "Water quality readings", "Disease events and harvests"] },
  { id: "ruminant", name: "Sheep and goats", place: "Jaisalmer, Rajasthan", region: "ruminant", ex: 6, az: 0.3, status: "Potential application",
    line: "Flocks that move with the seasons: grazing, water and vaccination against peste des petits ruminants.",
    joins: ["Flocks and their routes", "Water and grazing", "Vaccination campaigns"] },
  { id: "wildlife", name: "Wildlife and ecology", place: "Kaziranga, Assam", region: "wildlife", ex: 3, az: 1.1, status: "Potential application",
    line: "Wildlife, livestock and people at the forest edge: habitat, floods and disease spillover.",
    joins: ["Species and habitats", "Livestock in fringe villages", "Floods and seasonal movement"] },
];

type Engine = { show(a: { region: string; ex: number; az: number }): Promise<void>; prefetch(id: string): void; dispose(): void };

export function Applications() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const engine = useRef<Engine | null>(null);
  const [sel, setSel] = useState(0);
  const [meta, setMeta] = useState<{ captured: string; ex: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const a = APPS[sel];

  // Start the stage when the section comes near, not before.
  useEffect(() => {
    let dead = false;
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting || engine.current) return;
      io.disconnect();
      if (!document.createElement("canvas").getContext("webgl2")) { setFailed(true); return; }
      try {
        const { startApps } = await import("./apps");
        const eng = await startApps({ canvas: canvas.current!, layer: layer.current!, onReady: setMeta });
        if (dead) { eng.dispose(); return; }
        engine.current = eng;
        void eng.show(APPS[0]);
      } catch (err) { console.error(err); setFailed(true); }
    }, { rootMargin: "600px 0px" });
    io.observe(root.current!);
    return () => { dead = true; io.disconnect(); engine.current?.dispose(); engine.current = null; };
  }, []);

  const pick = (i: number) => { setSel(i); void engine.current?.show(APPS[i]); };

  return (
    <section ref={root} className="at-apps" aria-labelledby="at-apps-h">
      <div className="at-apps-head">
        <h2 id="at-apps-h">One infrastructure. Many applications.</h2>
        <p>The same records, models and workflows, applied to different animals and landscapes.</p>
      </div>
      <div className="at-apps-grid">
        <ul className="at-apps-list" role="list">
          {APPS.map((x, i) => (
            <li key={x.id}>
              <button type="button" aria-pressed={i === sel} onClick={() => pick(i)} onMouseEnter={() => engine.current?.prefetch(x.region)} onFocus={() => engine.current?.prefetch(x.region)}>
                <span className="at-apps-name">{x.name}</span>
                <span className={`at-apps-status${x.status === "In use" ? " is-live" : ""}`}>{x.status}</span>
              </button>
            </li>
          ))}
        </ul>
        <figure className={`at-apps-stage${failed ? " is-static" : ""}`}>
          <canvas ref={canvas} aria-hidden="true" />
          <div ref={layer} className="at-labels" aria-hidden="true" />
          <figcaption>
            <span>{a.place}</span>
            <span>{meta ? `Sentinel-2, ${new Date(meta.captured).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}. OpenStreetMap. Height ×${meta.ex}.` : "Loading the landscape"}</span>
          </figcaption>
        </figure>
        <div className="at-apps-text" aria-live="polite">
          <h3>{a.name}</h3>
          <p>{a.line}</p>
          <ul className="at-apps-joins">{a.joins.map((j) => <li key={j}>{j}</li>)}</ul>
          {a.link && <Link className="at-link" href={a.link.href}>{a.link.label}</Link>}
        </div>
      </div>
    </section>
  );
}

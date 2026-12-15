"use client";
import { useEffect, useRef, useState } from "react";

export function Lab() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [msg, setMsg] = useState("loading");
  useEffect(() => {
    let dead = false;
    (async () => {
      const q = new URLSearchParams(location.search);
      const [{ Stage }, { buildSpecimen }, { loadRegion }] = await Promise.all([import("@/atlas/engine/stage"), import("@/atlas/engine/specimen"), import("@/atlas/engine/region")]);
      const r = await loadRegion(q.get("r") ?? "hero", 2048);
      if (dead) return;
      const st = new Stage(ref.current!);
      const sp = buildSpecimen(r, { seg: +(q.get("seg") ?? 320), overlay: 2048 });
      st.scene.add(sp.group);
      const u = sp.surface.uniforms;
      for (const k of ["uPhysical", "uContour", "uNdvi", "uTemp", "uWater", "uRoads", "uParks", "uDim", "uFront"]) if (q.has(k)) u[k].value = +q.get(k)!;
      st.shiftX = +(q.get("sx") ?? 0); st.shiftY = +(q.get("sy") ?? 0);
      st.setPose({ target: [+(q.get("tx") ?? 0), +(q.get("ty") ?? 0), +(q.get("tz") ?? 0)], dist: +(q.get("d") ?? 120), az: (+(q.get("az") ?? 20) * Math.PI) / 180, el: (+(q.get("el") ?? 32) * Math.PI) / 180, fov: +(q.get("fov") ?? 30) });
      st.render();
      (window as unknown as { __ready: boolean }).__ready = true;
      setMsg(`${r.label} ${r.widthKm}x${r.depthKm} km`);
    })().catch((e) => setMsg(String(e)));
    return () => { dead = true; };
  }, []);
  return (
    <div style={{ position: "fixed", inset: 0, background: "linear-gradient(#e9ebe6, #d9dcd5)" }}>
      <canvas ref={ref} style={{ width: "100%", height: "100%", display: "block" }} />
      <p style={{ position: "absolute", left: 12, bottom: 8, font: "12px monospace", color: "#555" }}>{msg}</p>
    </div>
  );
}

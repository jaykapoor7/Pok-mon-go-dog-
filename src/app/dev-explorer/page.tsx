import { SV_FONTS } from "@/survey/fonts";
import "@/survey/survey.css";
import { Explorer } from "@/survey/explorer/Explorer";

export default function Page() {
  return (
    <div className={`sy fx ${SV_FONTS}`} style={{ background: "#f4f1e8", minHeight: "100vh", padding: "40px clamp(12px, 4vw, 60px)" }}>
      <main style={{ maxWidth: 1320, margin: "0 auto", display: "grid", gap: 48 }}>
        <h1 style={{ font: "600 1.4rem var(--sy-sans)" }}>Explorer (temporary dev route)</h1>
        <Explorer />
        <div style={{ maxWidth: 620 }}><Explorer compact initial="coldchain" /></div>
        <div style={{ maxWidth: 1000 }}><Explorer compact initial="livestock" label="Data explorer preview, wide" /></div>
      </main>
    </div>
  );
}

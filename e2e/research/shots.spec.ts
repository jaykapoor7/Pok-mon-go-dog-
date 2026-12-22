import { test } from "@playwright/test";
import { issue, LAB, PAGES, ready, signIn } from "./stack";
test.skip(!ready, "needs the local stack");
test.setTimeout(150_000);
for (const theme of ["light", "dark"] as const) test(`screens ${theme}`, async ({ page }, info) => {
  const errors: string[] = []; page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); }); page.on("pageerror", (e) => errors.push(`PAGE ${e.message.slice(0, 300)}`));
  await page.addInitScript((t) => localStorage.setItem("nx.theme", t), theme);
  await signIn(page, await issue("Screens"));
  for (const p of PAGES) {
    await page.goto(`${LAB}/${p}`); await page.getByRole("heading", { level: 1 }).waitFor(); await page.waitForTimeout(p ? 400 : 3500);
    const h = await page.evaluate(() => { const m = document.querySelector<HTMLElement>("#nx-main")!; return { full: m.scrollHeight, over: m.scrollWidth - m.clientWidth }; });
    if (h.over > 1) console.log(`OVERFLOW ${info.project.name} ${p} ${h.over}`);
    const v = page.viewportSize()!; await page.setViewportSize({ width: v.width, height: Math.min(h.full + 160, 9000) }); await page.waitForTimeout(p ? 200 : 1500);
    await page.screenshot({ path: `${process.env.SHOTS}/${info.project.name}-${theme}-${p || "overview"}.png` }); await page.setViewportSize(v);
  }
  console.log(info.project.name, theme, [...new Set(errors)].join("\n"));
});

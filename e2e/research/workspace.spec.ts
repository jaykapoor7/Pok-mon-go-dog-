/* Every section, filter, layer, link and control, on a phone and a desktop, light and dark. */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { QUESTIONS } from "../../src/research/questions";
import { issue, LAB, PAGES, ready, signIn } from "./stack";
test.skip(!ready, "needs the local stack: RESEARCH_API and RESEARCH_SERVICE_KEY");
test.setTimeout(120_000);

const open = async (page: Page, p: string) => { await page.goto(`${LAB}/${p}`); await page.locator("#nx-main .lb-head h1").waitFor({ timeout: 20_000 }); };
/** Every view of a page, opened in turn. A page without views is one view. */
async function eachView(page: Page, p: string, run: (at: string) => Promise<void>) {
  const tabs = page.locator("#nx-main").getByRole("tab"), n = await tabs.count(); if (!n) return run(p || "overview");
  for (let i = 0; i < n; i++) { const t = tabs.nth(i); await t.click(); await expect(t).toHaveAttribute("aria-selected", "true"); await expect(page.locator("#nx-main").getByRole("tabpanel")).toHaveCount(1); await page.waitForTimeout(280); await run(`${p || "overview"}: ${await t.textContent()}`); }
}
const areaOf = (page: Page) => page.getByRole("group", { name: "Filters" }).getByRole("combobox");
/** Script faults, and requests this app made that failed. */
function faults(page: Page) {
  const out: string[] = [];
  page.on("pageerror", (e) => out.push(e.message));
  page.on("response", (r) => { const u = new URL(r.url()); if (r.status() >= 400 && u.hostname === "127.0.0.1" && !u.pathname.startsWith("/_vercel")) out.push(`${r.status()} ${u.pathname}`); });
  return out;
}
test.beforeEach(async ({ page }) => { await signIn(page, await issue("Tester")); });

for (const theme of ["light", "dark"] as const) test(`every section is accessible, fits and says the data is simulated: ${theme}`, async ({ page }) => {
  const bad = faults(page); await page.evaluate((t) => localStorage.setItem("nx.theme", t), theme);
  for (const p of PAGES) {
    await open(page, p);
    await expect(page.locator(`.nx[data-theme="${theme}"]`).first()).toBeVisible();
    await expect(page.locator("#nx-main .lb-head").getByText("Simulated data")).toBeVisible();
    await eachView(page, p, async (at) => {
    expect(await page.evaluate(() => { const m = document.querySelector("#nx-main")!; return m.scrollWidth - m.clientWidth; }), `${at} scrolls sideways`).toBeLessThanOrEqual(1);
    await page.evaluate(() => document.querySelectorAll<HTMLDetailsElement>("#nx-main details").forEach((x) => { x.open = !x.matches(".lb-kinds-k"); })); await page.waitForTimeout(240);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(r.violations.map((v) => `${at}: ${v.id} ${v.nodes.slice(0, 3).map((n) => `${n.target} ${n.any[0]?.message ?? ""}`).join(" | ")}`)).toEqual([]);
    });
  }
  expect([...new Set(bad)]).toEqual([]);
});

test("filters narrow every figure, carry across sections and clear", async ({ page, isMobile }) => {
  const est = page.locator(".lb-figs dd b").first(); await expect(est).toHaveText("2,563");
  await areaOf(page).selectOption("D04"); await expect(est).toHaveText("422");
  await areaOf(page).selectOption("D05"); await expect(est).toHaveText("Not known");
  await expect(page.getByText("No valid denominator without a survey.")).toBeVisible();
  await areaOf(page).selectOption("D04"); if (isMobile) await page.getByRole("button", { name: "Dates" }).click();
  const bites = page.locator(".lb-figs dd b").nth(2), whole = await bites.textContent();
  await page.getByRole("textbox", { name: "From" }).fill("2026-06-01"); await expect(bites).not.toHaveText(whole!);
  await (isMobile ? page.locator(".nx-phone-bar, nav").filter({ has: page.getByRole("link", { name: "Population" }) }).last().getByRole("link", { name: "Population" }) : page.locator(".nx-side").getByRole("link", { name: "Population" })).click();
  await expect(page.getByRole("heading", { level: 1, name: "Population" })).toBeVisible();
  await expect(areaOf(page)).toHaveValue("D04"); if (isMobile) await page.getByRole("button", { name: "Dates" }).click(); await expect(page.getByRole("textbox", { name: "From" })).toHaveValue("2026-06-01");
  await page.getByRole("button", { name: "Clear filters" }).click(); await expect(page.locator(".lb-figs dd b").first()).toHaveText("1,335"); await expect(page.getByRole("textbox", { name: "From" })).toHaveValue("2025-01-01");
});

test("the map draws, shades by each measure, shows each record type and picks an area", async ({ page }) => {
  const map = page.locator(".lb-map"); await expect(map).toHaveAttribute("data-state", "ready", { timeout: 30_000 }); await page.waitForTimeout(1500);
  await expect(page.locator(".lb-map-sim")).toBeVisible();
  const seen = new Set<string>(), snap = async () => (await map.screenshot()).toString("base64");
  for (const m of ["Coverage", "Dogs per km²", "Bites", "Register"]) { await page.getByRole("group", { name: "Shade areas by" }).getByRole("button", { name: m }).click(); await page.waitForTimeout(500); seen.add(await snap()); }
  expect(seen.size).toBe(4);
  for (const k of ["Registered animals", "Vaccinations", "Sterilisations", "Bites", "Suspect animals"]) {
    const b = page.getByRole("group", { name: "Records on the map" }).getByRole("button", { name: k }), was = await b.getAttribute("aria-pressed"), before = await snap();
    await b.click(); await expect(b).not.toHaveAttribute("aria-pressed", was!); await page.waitForTimeout(500); expect(await snap(), k).not.toBe(before);
  }
  const box = (await map.boundingBox())!; await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(areaOf(page)).not.toHaveValue(""); await expect(page.getByRole("button", { name: "Clear filters" })).toBeVisible();
});

test("opening a finding takes the map to its evidence, and an area picked on top of it stays picked", async ({ page }) => {
  const map = page.locator(".lb-map"); await expect(map).toHaveAttribute("data-state", "ready", { timeout: 30_000 }); await page.waitForTimeout(1500);
  const box = page.getByRole("region", { name: "What this shows" }), kind = (k: string) => page.getByRole("group", { name: "Records on the map" }).getByRole("button", { name: k }), shade = (k: string) => page.getByRole("group", { name: "Shade areas by" }).getByRole("button", { name: k });
  const snap = async () => (await map.screenshot()).toString("base64"), before = await snap();
  await expect(box.locator(".lb-proof:visible")).toHaveCount(1); await expect(box.locator(".lb-proof:visible")).toContainText("D20 47%");
  await box.getByRole("button", { name: /D13 looks quiet/ }).click(); await page.waitForTimeout(1200);
  await expect(box.locator('h3 button[aria-expanded="true"]')).toHaveCount(1); await expect(shade("Bites")).toHaveAttribute("aria-pressed", "true"); await expect(kind("Bites")).toHaveAttribute("aria-pressed", "true"); await expect(kind("Suspect animals")).toHaveAttribute("aria-pressed", "false"); expect(await snap()).not.toBe(before);
  await shade("Register").click(); await areaOf(page).selectOption("D04"); await expect(shade("Register")).toHaveAttribute("aria-pressed", "true"); // choosing an area does not undo the shading
  await box.getByRole("button", { name: /Round 2 missed/ }).click(); await expect(areaOf(page)).toHaveValue(""); await expect(shade("Coverage")).toHaveAttribute("aria-pressed", "true");
  await box.getByRole("button", { name: /Round 2 missed/ }).click(); await expect(box.locator(".lb-proof:visible")).toHaveCount(0);
});

test("views: one at a time, by keyboard, kept in the address, and old links still land", async ({ page }) => {
  await open(page, "population"); const tabs = page.locator("#nx-main").getByRole("tab"), panel = page.locator("#nx-main").getByRole("tabpanel");
  await tabs.first().focus(); await page.keyboard.press("ArrowRight"); await expect(page.getByRole("tab", { name: "By area" })).toBeFocused(); await expect(panel).toHaveAttribute("data-view", "areas"); expect(page.url()).toContain("view=areas");
  await page.keyboard.press("End"); await expect(panel).toHaveAttribute("data-view", "published"); await page.reload(); await expect(panel).toHaveAttribute("data-view", "published");
  await page.goto("about:blank"); await page.goto(`${LAB}/population#identity`); await expect(panel).toHaveAttribute("data-view", "identity");
  await page.getByText("Simulated data", { exact: false }).first().click(); await expect(page.locator(".lb-kinds-k dl")).toBeVisible(); await page.keyboard.press("Escape"); await expect(page.locator(".lb-kinds-k dl")).toBeHidden();
  await page.emulateMedia({ reducedMotion: "reduce" }); expect(await panel.evaluate((e) => getComputedStyle(e).animationName)).toBe("none");
});

test("no control is dead: each one changes the page, moves, or downloads", async ({ page }) => {
  for (const p of PAGES) {
    await open(page, p); await eachView(page, p, async (view) => { if (view === "overview: Map") await page.waitForTimeout(2500);
    const buttons = page.locator("#nx-main .lb").locator("button:not([role=tab]):visible, summary:visible"), n = await buttons.count(), dead: string[] = [];
    for (let i = 0; i < n; i++) {
      const b = buttons.nth(i); if (!(await b.count()) || !(await b.isVisible()) || await b.isDisabled()) continue;
      const name = ((await b.getAttribute("aria-label")) ?? (await b.textContent()) ?? "").slice(0, 60);
      if (/Choose a CSV/.test(name) || await b.evaluate((e) => !!e.closest(".maplibregl-map") || (e.matches(".lb-row, .lb-pick") && [...document.querySelectorAll(e.matches(".lb-row") ? ".lb-row" : ".lb-pick")].indexOf(e) > 2)).catch(() => false)) continue;
      const pressed = await b.evaluate((e) => !!e.closest(".lb-choice") && e.getAttribute("aria-pressed") === "true" || !!e.closest(".lb-strats") && e.getAttribute("aria-pressed") === "true");
      if (pressed) continue; // the chosen one of a set stays chosen
      await page.evaluate(() => { const w = window as unknown as { __n: number; __o?: MutationObserver }; w.__o?.disconnect(); w.__n = 0; w.__o = new MutationObserver((m) => { w.__n += m.length; }); w.__o.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true }); });
      let got = false; const dl = () => { got = true; }; page.on("download", dl);
      await b.click({ timeout: 5000 }).catch((e: Error) => dead.push(`${name}: ${e.message.split("\n")[0]}`)); await page.waitForTimeout(60);
      if (!got && !(await page.evaluate(() => (window as unknown as { __n: number }).__n))) { await page.waitForTimeout(400); if (!got) dead.push(name); }
      page.off("download", dl);
      const close = page.getByRole("button", { name: "Close Kaju" }); if (await close.isVisible()) { await close.click(); await close.waitFor({ state: "hidden" }); }
      await page.keyboard.press("Escape"); // the labels, if they were opened, lie over what is below them
      const clear = page.getByRole("button", { name: "Clear filters" }); if (await clear.isVisible()) await clear.click();
    }
    expect(dead, view).toEqual([]); });
  }
});

test("every link inside the workspace opens something, and each method link opens its method", async ({ page }) => {
  const seen = new Set<string>();
  for (const p of PAGES) { await open(page, p); await eachView(page, p, async () => { for (const h of await page.locator("#nx-main a[href^='/']").evaluateAll((a) => a.map((x) => x.getAttribute("href")!))) seen.add(h); }); }
  expect(seen.size).toBeGreaterThan(12);
  for (const h of seen) {
    await page.goto(h); await page.locator("#nx-main .lb-head h1").waitFor({ timeout: 20_000 });
    const model = new URL(h, "http://x").searchParams.get("model"), view = new URL(h, "http://x").searchParams.get("view");
    if (model) { const card = page.locator(`[data-model="${model}"]`); await expect(card, h).toHaveCount(1); if (model !== "absent") await expect(card).toHaveAttribute("open", ""); await expect(card).toBeInViewport(); }
    if (view) await expect(page.locator(`[data-view="${view}"]`), h).toBeVisible();
  }
});

test("duplicates: a decision reveals the answer, can be undone and stays in the tab", async ({ page }) => {
  await open(page, "population?view=identity"); const box = page.locator("#identity");
  await box.getByRole("button", { name: "Same dog" }).click(); await expect(box.getByRole("status")).toContainText("In the simulation these are");
  await box.getByRole("button", { name: "Next" }).click(); await expect(box.getByText(/Pair 2 of 119/)).toBeVisible(); await expect(box.getByRole("status")).toContainText("Decide first");
  await box.getByRole("button", { name: "Previous" }).click(); await expect(box.getByRole("button", { name: "Same dog" })).toHaveAttribute("aria-pressed", "true");
});

test("scenarios recompute, refuse impossible numbers in words, and reset", async ({ page }) => {
  await open(page, "scenarios"); const first = page.locator(".lb-strats button b").first(); await expect(first).toHaveText("10 of 11");
  await page.getByRole("spinbutton", { name: "Days" }).fill("3"); await expect(first).toHaveText("8 of 11");
  await page.getByRole("spinbutton", { name: "Teams" }).fill("0"); await expect(page.getByText("A whole number from 1 to 50")).toBeVisible(); await expect(page.getByText("Correct the numbers above")).toBeVisible();
  await page.getByRole("button", { name: "Start again" }).click(); await expect(first).toHaveText("10 of 11");
  await expect(page.getByText("no transmission model exists here")).toBeVisible();
});

test("import: a chosen file is mapped, checked and exported in the browser only", async ({ page }) => {
  await open(page, "data?view=in"); await expect(page.getByText("Demonstration, not a live integration.")).toBeVisible();
  const sent: string[] = []; page.on("request", (r) => { if (r.method() !== "GET" && (r.postData() ?? "").includes("SECRETROW")) sent.push(r.url()); });
  const input = page.locator("#nx-main input[type=file]");
  await input.setInputFiles({ name: "mine.csv", mimeType: "text/csv", buffer: Buffer.from("SECRETROW,When,Y,X,Sex\nA1,05/11/2026,11.01,76.95,F\nA2,,11.01,76.95,M\nA3,2026-11-06,11.0101,76.9501,=1+1\n") });
  await expect(page.getByText("mine.csv: 3 rows and 5 columns.")).toBeVisible();
  for (const [label, col] of [["Record id", "SECRETROW"], ["Date, needed", "When"], ["Latitude, needed", "Y"], ["Longitude, needed", "X"]]) await page.getByLabel(label).selectOption({ label: col });
  await expect(page.getByText("1 rows cannot be used")).toBeVisible();
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Clean rows, CSV" }).click()]);
  expect(file.suggestedFilename()).toBe("mine-clean.csv"); const text = readFileSync((await file.path())!, "utf8"); expect(text).toContain("2026-11-05"); expect(text).not.toMatch(/(^|,)=1\+1/m);
  expect(sent).toEqual([]);
  await input.setInputFiles({ name: "bad.csv", mimeType: "text/csv", buffer: Buffer.from("nothing") }); await expect(page.getByText("That file has no table that can be read.")).toBeVisible();
  await page.getByRole("button", { name: "Use the example" }).click(); await expect(page.getByText("example-field-export.csv: 247 rows")).toBeVisible();
  await page.getByRole("tab", { name: "Take data out" }).click();
  for (const [name, starts] of [["Areas, CSV", "area,"], ["Areas, GeoJSON", "{"], ["Sighting surveys, CSV", "simulated,"]]) { const [d] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name }).click()]); const t = readFileSync((await d.path())!, "utf8"); expect(t.replace(/^\uFEFF/, "").startsWith(starts), name).toBe(true); expect(t).toMatch(/simulated/); }
  await page.getByRole("button", { name: "Try it" }).click(); await expect(page.getByText(/^200\. 20 areas/)).toBeVisible();
});

test("Kaju answers every suggested question from the data, and says no language model is used", async ({ page }) => {
  await page.getByRole("tab", { name: "Ask" }).click(); await page.getByRole("button", { name: QUESTIONS[0] }).click(); const dock = page.getByRole("dialog", { name: "Kaju" }); await expect(dock).toBeVisible();
  await expect(dock.getByText("D20").first()).toBeVisible({ timeout: 20_000 });
  const box = dock.getByRole("textbox");
  for (const q of [...QUESTIONS.slice(1), "Is there a transmission model?"]) {
    await box.fill(q); await box.press("Enter"); const asked = dock.getByRole("listitem").filter({ hasText: q }).filter({ hasNot: page.getByRole("button") }).last(); await expect(asked, q).toBeVisible();
    const answer = dock.getByRole("listitem").last(); await expect(answer.getByText("no language model was used"), q).toBeVisible({ timeout: 20_000 }); await expect(dock.getByRole("alert"), q).toHaveCount(0);
  }
  await expect(dock.getByRole("listitem").last()).toContainText(/No transmission model exists/i);
});

test("every number is labelled, and every section says what it shows, how sure it is and what to do", async ({ page }) => {
  for (const [p, first] of [["", "D20 is where the evidence points the same way."], ["population", "The register does not show where the dogs are."], ["vaccination", "No area is shown to have reached 70%."], ["surveillance", "Between 22 and 68 of 87 suspect animals were rabid."], ["scenarios", "Team-days limit this plan"]] as const) {
    await open(page, p); const box = page.getByRole("region", { name: "What this shows" }).first(); await expect(box).toContainText(first);
    const cards = box.locator("ol > li"), k = await cards.count(); expect(k).toBeGreaterThanOrEqual(2); await expect(box.getByText("How sure", { exact: true })).toHaveCount(k); await expect(box.getByText("What to do", { exact: true })).toHaveCount(k);
    expect(await page.locator(".lb-figs > div").count()).toBe(await page.locator(".lb-figs > div .lb-tag").count());
    /* Every block or fold holding a chart, a table or a map says what kind of number it holds. */
    await eachView(page, p, async (at) => { expect(await page.locator("#nx-main :is(.lb-block, .lb-view > .lb-details)").evaluateAll((bs) => bs.filter((b) => b.querySelector("table, .lb-fig, .lb-meters") && !b.querySelector(".lb-tag")).map((b) => b.querySelector("h2, summary")?.textContent)), at).toEqual([]); });
  }
  await open(page, "population?view=published"); await expect(page.locator("#published .lb-block-h")).toContainText("Real, published");
  await open(page, "methods"); const t = page.getByRole("region", { name: "Validation status of each method" }); await expect(t.getByRole("row")).toHaveCount(12); await expect(t.getByRole("row", { name: /Holt|forecast/i })).toContainText("Do not rely on it"); await expect(page.getByText("No method here has been validated in the field.").first()).toBeVisible();
  const cell = await t.getByRole("row").nth(1).getByRole("cell").last().boundingBox(); expect(cell!.x + cell!.width).toBeLessThanOrEqual(page.viewportSize()!.width); // the advice is on screen on a phone too
});

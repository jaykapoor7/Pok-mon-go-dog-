/* Who gets in, what opens, and when it closes, through the real sign-in page and a real Auth server. */
import { expect, test, type Page } from "@playwright/test";
import { API, clearLimits, codeRow, enter, expire, issue, KEY, LAB, otherWorkspace, ready, revoke, signIn, type Person } from "./stack";
test.skip(!ready, "needs the local stack: RESEARCH_API and RESEARCH_SERVICE_KEY");
test.describe.configure({ mode: "serial" }); // the join limit is per address, so attempts are kept in order

const token = (page: Page) => page.evaluate(() => { for (const k of Object.keys(localStorage)) { const v = localStorage.getItem(k) ?? ""; if (v.includes("access_token")) return (JSON.parse(v) as { access_token: string }).access_token; } return null; });
const areas = async (page: Page, t: string | null, q = "") => { const r = await page.request.get(`/api/research/areas${q}`, { headers: t ? { Authorization: `Bearer ${t}` } : {} }); return { status: r.status(), body: await r.text() }; };
const ended = (page: Page) => expect(page.getByRole("heading", { name: "Your access to this workspace has ended" })).toBeVisible({ timeout: 20_000 });
let a: Person, b: Person;
test.beforeAll(async () => { a = await issue("First Researcher"); b = await issue("Second Researcher"); });

for (const who of ["first", "second"] as const) test(`the ${who} person signs in with their own code and lands in the workspace`, async ({ page }) => {
  const p = who === "first" ? a : b;
  await signIn(page, p);
  expect(new URL(page.url()).pathname).toBe(LAB);
  expect(page.url()).not.toContain(p.code);
  const row = await codeRow(p); expect(row.uses).toBe(1); expect(row.claimed_by).toBeTruthy();
  /* Refreshing, and other ways in, stay in the workspace. */
  await page.reload(); await expect(page.getByRole("heading", { level: 1, name: "Overview" })).toBeVisible();
  for (const other of ["/home", "/research/studies", "/kaju"]) { await page.goto(other); await page.waitForURL(`**${LAB}`, { timeout: 20_000 }); }
});
test("the same code signs the same person in again", async ({ page }) => { await signIn(page, a); expect((await codeRow(a)).uses).toBe(2); });

test("a wrong code and another person's code are refused in the same words", async ({ page }) => {
  await enter(page, a.email, "ZZZZZZ"); await expect(page.getByText("That email and code do not match")).toBeVisible();
  await enter(page, a.email, b.code); await expect(page.getByText("That email and code do not match")).toBeVisible();
  expect(await token(page)).toBeNull();
});
test("the public forms neither email, change nor revive an invited address", async ({ page }) => {
  const before = await codeRow(a);
  for (const path of ["/api/access/start", "/api/access/request"]) { const r = await page.request.post(path, { data: { email: a.email, name: "Someone Else", role: "individual", kind: "individual" } }); expect(await r.text()).not.toContain(a.code); }
  expect(await codeRow(a)).toEqual(before);
});
test("signed out, nothing opens and the page says how to get in", async ({ page }) => {
  await page.goto(`${LAB}/population`);
  await expect(page.getByRole("heading", { name: "Sign in to open the research workspace" })).toBeVisible({ timeout: 20_000 });
  await page.getByRole("link", { name: "Sign in with a code" }).click(); await expect(page).toHaveURL(/\/sign-in\?code=1/);
  expect((await areas(page, null)).status).toBe(401); expect((await areas(page, "not-a-token")).status).toBe(401);
});
test("the API gives the same table in three formats, and the database refuses writes", async ({ page }) => {
  await signIn(page, b); const t = await token(page);
  const json = await areas(page, t); expect(json.status).toBe(200); expect((JSON.parse(json.body) as { areas: unknown[] }).areas).toHaveLength(20);
  const csv = await areas(page, t, "?format=csv"); expect(csv.body.trim().split(/\r?\n/)).toHaveLength(21); expect(csv.body).toContain("simulated");
  expect((JSON.parse((await areas(page, t, "?format=geojson")).body) as { features: unknown[] }).features).toHaveLength(20);
  const h = { apikey: t!, Authorization: `Bearer ${t}`, "Content-Type": "application/json" };
  for (const [method, path, body] of [["DELETE", "research_datasets?slug=eq.field-demo"], ["PATCH", "research_datasets?slug=eq.field-demo", { title: "Changed" }], ["POST", "research_datasets", { slug: "x-y", title: "Mine", kind: "simulated", payload: {} }], ["POST", "rpc/research_access_issue", { p_org: null, p_email: "x@example.invalid", p_name: "X", p_code: "ABC234", p_days: 30 }]] as const) {
    const r = await fetch(`${API}/rest/v1/${path}`, { method, headers: h, body: body ? JSON.stringify(body) : undefined }); expect(r.status, `${method} ${path}`).toBeGreaterThanOrEqual(401);
  }
});
test("expiry closes an open page, the API and the code; a new code opens it again", async ({ page }) => {
  await signIn(page, a); const t = await token(page);
  await expire(a);
  await page.evaluate(() => window.dispatchEvent(new Event("focus"))); await ended(page);
  expect((await areas(page, t)).status).toBe(403);
  await page.reload(); await ended(page);
  await page.goto("/home"); await ended(page);
  /* The page itself offers the way back in: it signs the old session out and asks for the new code. */
  await page.getByRole("link", { name: "I have a new code" }).click();
  await page.getByLabel("Email", { exact: true }).fill(a.email); await page.keyboard.press("Enter"); await page.getByLabel("Six-character code").fill(a.code); await expect(page.getByText("That code has expired")).toBeVisible();
  a = await issue(a.name, 30, a.email); await signIn(page, a);
});
test("revoking closes one person's open session at once and leaves the other", async ({ page, browser }) => {
  await signIn(page, a); const other = await (await browser.newContext()).newPage(); await signIn(other, b); const t = await token(page), t2 = await token(other);
  await revoke(a);
  expect((await areas(page, t)).status).toBe(403); expect((await areas(other, t2)).status).toBe(200);
  await page.evaluate(() => window.dispatchEvent(new Event("focus"))); await ended(page);
  await page.getByRole("link", { name: "I have a new code" }).click();
  await page.getByLabel("Email", { exact: true }).fill(a.email); await page.keyboard.press("Enter"); await page.getByLabel("Six-character code").fill(a.code);
  await expect(page.getByText("That email and code do not match")).toBeVisible();
  expect((await codeRow(a)).active).toBe(false);
});
test("an ordinary account still signs in and sees no research workspace", async ({ page }) => {
  const email = `resident-${Date.now()}@example.invalid`, code = `R${String(Date.now()).slice(-5).replace(/[01]/g, "7")}`;
  const r = await fetch(`${API}/rest/v1/personal_access_codes`, { method: "POST", headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ email, name: "Resident", role: "individual", code }) }); expect(r.ok).toBe(true);
  await enter(page, email, code); await page.waitForURL((u) => !u.pathname.startsWith("/sign-in"), { timeout: 20_000 });
  expect(new URL(page.url()).pathname.startsWith("/research")).toBe(false);
  await page.goto(LAB); await expect(page.getByRole("heading", { name: "This workspace is open by invitation" })).toBeVisible({ timeout: 20_000 });
});

test("guessing is stopped: from one address, and against one person from many addresses", async ({ request }) => {
  const guess = (email: string, i: number, ip: string) => request.post("/api/join", { data: { email, code: `GUE${String(i).padStart(3, "2").replace(/[01]/g, "7")}` }, headers: { "CF-Connecting-IP": ip } }).then((r) => r.status());
  await clearLimits(); const one: number[] = []; for (let i = 0; i < 16; i++) one.push(await guess(`nobody-${i}@example.invalid`, i, "192.0.2.1"));
  expect(one.slice(0, 12).every((s) => s === 404)).toBe(true); expect(one.slice(12).every((s) => s === 429)).toBe(true);
  /* Anyone who reaches the server without passing Cloudflare can write that header, so the person is protected as well as the address. */
  await clearLimits(); const many: number[] = []; for (let i = 0; i < 34; i++) many.push(await guess(b.email, i, `198.51.100.${i}`));
  expect(many.filter((s) => s === 404)).toHaveLength(30); expect(many.slice(30).every((s) => s === 429)).toBe(true);
  /* Once stopped, even the right code waits; the other person is not affected. */
  expect((await request.post("/api/join", { data: { email: b.email, code: b.code }, headers: { "CF-Connecting-IP": "203.0.113.9" } })).status()).toBe(429);
  const c = await issue("Unaffected Researcher"); expect((await request.post("/api/join", { data: { email: c.email, code: c.code }, headers: { "CF-Connecting-IP": "203.0.113.10" } })).status()).toBe(200);
  await clearLimits();
});
test("the data API stops at twenty requests in ten minutes", async ({ page }) => {
  await signIn(page, b); const t = await token(page), got: number[] = []; for (let i = 0; i < 22; i++) got.push((await areas(page, t)).status);
  expect(got.filter((s) => s === 200)).toHaveLength(20); expect(got.slice(20)).toEqual([429, 429]); await clearLimits();
});
test("each organisation sees only its own data, and no one can read or change an access code", async ({ page, browser }) => {
  const org = await otherWorkspace(), c = await issue("Other Researcher", 30, undefined, org);
  const read = async (t: string, path: string, init: RequestInit = {}) => { const r = await fetch(`${API}/rest/v1/${path}`, { ...init, headers: { apikey: t, Authorization: `Bearer ${t}`, "Content-Type": "application/json" } }); return { status: r.status, body: await r.text() }; };
  await signIn(page, b); const mine = (await token(page))!;
  const ctx = await browser.newContext(), other = await ctx.newPage(); await enter(other, c.email, c.code); await other.waitForURL(`**${LAB}`, { timeout: 20_000 }); await expect.poll(() => token(other)).toBeTruthy(); const theirs = (await token(other))!;
  await expect.poll(async () => (await read(theirs, "research_datasets?select=slug")).body).toBe('[{"slug":"private-field"}]');
  const own = await read(mine, "research_datasets?select=slug,payload"); expect(own.body).toContain("field-demo"); expect(own.body).not.toContain("OTHER-ORG");
  expect((await read(mine, `research_datasets?organisation_id=eq.${org}&select=slug`)).body).toBe("[]");
  expect((await areas(other, theirs)).status).toBe(403);
  for (const t of [mine, theirs]) {
    const codes = await read(t, "personal_access_codes?select=email,code"); expect(codes.status >= 400 || codes.body === "[]", codes.body.slice(0, 80)).toBe(true); expect(codes.body).not.toContain(b.code);
    await read(t, `personal_access_codes?code=eq.${b.code}`, { method: "PATCH", body: JSON.stringify({ expires_at: "2099-01-01T00:00:00Z" }) });
    expect((await read(t, "rpc/research_access_revoke", { method: "POST", body: JSON.stringify({ p_email: b.email }) })).status).toBeGreaterThanOrEqual(401);
  }
  const members = await read(theirs, "oh_members?select=organisation_id"); expect(members.body).not.toContain("e7a10000-0000-4000-8000-000000000001");
  expect((await codeRow(b)).active).toBe(true); await ctx.close();
});

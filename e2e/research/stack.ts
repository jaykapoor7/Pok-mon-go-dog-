/* The research workspace is tested against a real local PostgreSQL, PostgREST and Supabase Auth, never a hosted project.
   RESEARCH_API is the local gateway and RESEARCH_SERVICE_KEY its server key; without them these tests are skipped. */
import { randomInt, randomUUID } from "node:crypto";
import { expect, type Page } from "@playwright/test";

export const API = process.env.RESEARCH_API ?? "", KEY = process.env.RESEARCH_SERVICE_KEY ?? "", ORG = "e7a10000-0000-4000-8000-000000000001";
export const LAB = "/research/workspace", ready = /^http:\/\/127\.0\.0\.1:\d+$/.test(API) && !!KEY;
export const PAGES = ["", "population", "vaccination", "surveillance", "scenarios", "methods", "data", "studies"] as const;

async function db(path: string, method: string, body?: object) {
  const r = await fetch(`${API}/rest/v1/${path}`, { method, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", Prefer: "return=representation" }, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${await r.text()}`);
  return r.status === 204 ? null : ((await r.json()) as unknown);
}
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export type Person = { email: string; name: string; code: string };
export async function issue(name: string, days = 30, email = `${name.toLowerCase().replace(/\W+/g, "-")}-${randomInt(1e9)}@example.invalid`, org = ORG): Promise<Person> {
  const code = Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  await db("rpc/research_access_issue", "POST", { p_org: org, p_email: email, p_name: name, p_code: code, p_days: days });
  return { email, name, code };
}
export const revoke = (p: Person) => db("rpc/research_access_revoke", "POST", { p_email: p.email });
export const expire = (p: Person) => db(`personal_access_codes?code=eq.${p.code}`, "PATCH", { expires_at: new Date(Date.now() - 1000).toISOString() });
export const codeRow = async (p: Person) => ((await db(`personal_access_codes?email=eq.${encodeURIComponent(p.email)}&select=uses,active,claimed_by`, "GET")) as { uses: number; active: boolean; claimed_by: string | null }[])[0];

export const clearLimits = () => db("rate_limits?id=gt.0", "DELETE");
/** A second research organisation with a dataset of its own, to show that neither side sees the other. */
export async function otherWorkspace() {
  const org = randomUUID();
  await db("oh_organisations", "POST", { id: org, kind: "research", name: "Another research group", short_name: "Another", illustrative: true, listed_publicly: false });
  await db("research_datasets", "POST", { organisation_id: org, slug: "private-field", title: "Another group's dataset", kind: "simulated", payload: { secret: "OTHER-ORG" } });
  return org;
}

/** Every test signs in from one address, so the sign-in limiter is cleared first. */
export async function enter(page: Page, email: string, code: string) {
  await clearLimits();
  await page.goto("/sign-in?code=1");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.keyboard.press("Enter");
  await page.getByLabel("Six-character code").fill(code);
}
export async function signIn(page: Page, p: Person) {
  await enter(page, p.email, p.code);
  await page.waitForURL(`**${LAB}`, { timeout: 20_000 });
  await expect(page.getByRole("heading", { level: 1, name: "Overview" })).toBeVisible({ timeout: 20_000 });
}

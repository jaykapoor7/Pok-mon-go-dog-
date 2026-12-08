import { expect, test } from "@playwright/test";

/* The four-platform frame of the signed-in app (src/nx/platforms.ts). It ships behind NEXT_PUBLIC_PLATFORMS, so on
   a build without it these tests skip and the frame is exactly as the other specs describe it. Signed out, the app
   shows sample workspaces; Sangam's explorer shows nothing rather than a sample table. */

async function open(page: import("@playwright/test").Page, path: string) {
  await page.goto(path);
  const rail = page.getByRole("group", { name: "Platforms" }).first();
  test.skip(!(await rail.count()), "the platform frame is not turned on for this build");
  return rail;
}

test.describe("platform frame", () => {
  test.skip(({ viewport }) => !!viewport && viewport.width < 700, "the rail is a desktop control; phones use the menu");

  test("the rail switches between the four platforms and the sidebar follows", async ({ page }) => {
    const rail = await open(page, "/ngo/today");
    await expect(rail.getByRole("link")).toHaveText(["Sangam", "Drishti", "Chakra", "Kaju"]);
    await expect(rail.getByRole("link", { name: "Chakra" })).toHaveAttribute("aria-current", "true");
    const side = page.locator("aside.nx-side");
    await expect(side.getByRole("link", { name: "Cases" })).toBeVisible();
    await expect(side.getByRole("link", { name: "Record Explorer" })).toHaveCount(0);

    await rail.getByRole("link", { name: "Sangam" }).click();
    await expect(page).toHaveURL(/\/sangam$/);
    await expect(rail.getByRole("link", { name: "Sangam" })).toHaveAttribute("aria-current", "true");
    await expect(side.getByRole("link", { name: "Record Explorer" })).toHaveAttribute("aria-current", "page");
    await expect(side.getByRole("link", { name: "Ontology" })).not.toHaveAttribute("aria-current", "page");
    await expect(side.getByRole("link", { name: "Cases" })).toHaveCount(0);

    await rail.getByRole("link", { name: "Drishti" }).click();
    await expect(page).toHaveURL(/\/drishti$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await rail.getByRole("link", { name: "Kaju" }).click();
    await expect(page).toHaveURL(/\/kaju$/);
    await expect(rail.getByRole("link", { name: "Kaju" })).toHaveAttribute("aria-current", "true");
  });

  test("existing pages keep their URLs and land in the right platform", async ({ page }) => {
    const rail = await open(page, "/gov/verification");
    await expect(rail.getByRole("link", { name: "Chakra" })).toHaveAttribute("aria-current", "true");
    await page.goto("/gov/surveillance");
    await expect(rail.getByRole("link", { name: "Drishti" })).toHaveAttribute("aria-current", "true");
    await page.goto("/research/datasets");
    await expect(rail.getByRole("link", { name: "Sangam" })).toHaveAttribute("aria-current", "true");
  });

  test("signed out, the Record Explorer shows no records and no sample table", async ({ page }) => {
    await open(page, "/sangam");
    await expect(page.getByRole("heading", { level: 1, name: "Record Explorer" })).toBeVisible();
    await expect(page.getByText("It has no sample table")).toBeVisible();
    await expect(page.getByRole("link", { name: "Sign in" }).first()).toBeVisible();
    await expect(page.locator(".sg-table")).toHaveCount(0);
  });

  test("the ontology lists thirteen types and follows a link by keyboard", async ({ page }) => {
    await open(page, "/sangam/ontology");
    const nodes = page.locator(".sg-node");
    await expect(nodes).toHaveCount(13);
    await expect(page.locator(".sg-type h2")).toHaveText("Animal");
    await page.getByRole("button", { name: "Claim", exact: true }).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".sg-type h2")).toHaveText("Claim");
    await expect(page.locator(".sg-type")).toContainText("Junewell does not disburse money");
  });

  test("no page of the frame scrolls sideways", async ({ page }) => {
    await open(page, "/sangam");
    for (const path of ["/sangam", "/sangam/ontology", "/sangam/sources", "/drishti"]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), path).toBe(true);
    }
  });
});

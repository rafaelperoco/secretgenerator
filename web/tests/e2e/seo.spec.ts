import { expect, test } from "@playwright/test";

const PAGES = ["/", "/password/", "/passphrase/", "/secret/", "/api-key/", "/pin/"];

test.describe("metadata", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name === "mobile", "markup does not depend on the viewport"));

  for (const path of PAGES) {
    test(`${path} has a title, description, canonical and social card`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveTitle(/secretgenerator/);
      const meta = (sel: string) => page.locator(sel).getAttribute("content");

      const description = await meta('meta[name="description"]');
      expect(description?.length).toBeGreaterThan(50);
      expect(description!.length).toBeLessThanOrEqual(160);

      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical).toBe(new URL(path, "https://secretgenerator.org").href);
      expect(await meta('meta[property="og:image"]')).toMatch(/^https:\/\/.+\.png$/);
      await expect(page.locator("h1")).toHaveCount(1);
    });
  }

  test("JSON-LD on every page parses", async ({ page }) => {
    for (const path of PAGES) {
      await page.goto(path);
      for (const block of await page.locator('script[type="application/ld+json"]').all()) {
        const text = await block.textContent();
        expect(() => JSON.parse(text!), `${path}: ${text?.slice(0, 80)}`).not.toThrow();
      }
    }
  });
});

test.describe("links", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name === "mobile", "links do not depend on the viewport"));

  test("every same-site link on the home page resolves", async ({ page, request }) => {
    await page.goto("/");
    const hrefs = await page
      .locator("a[href^='/']")
      .evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")!.split("#")[0]))]);
    for (const href of hrefs.filter(Boolean)) {
      const res = await request.get(href);
      expect(res.status(), href).toBe(200);
    }
  });
});

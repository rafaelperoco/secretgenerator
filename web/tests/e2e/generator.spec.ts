import { expect, test, type Page } from "@playwright/test";

// The generator rotates every 4s (ROTATE_MS in Generator.tsx).
const ROTATE_MS = 4000;

const panel = (page: Page) => page.locator("#generate .sg-rotate").locator("..");
// The real value, rendered for assistive tech; the visible text may be
// mid-reveal.
const value = (page: Page) => page.locator("#generate .sr-only").first();
const toggle = (page: Page) => page.getByRole("button", { name: /automatic rotation/ });

async function ready(page: Page) {
  await page.goto("/");
  await expect(value(page)).not.toBeEmpty({ timeout: 15_000 });
}

test.describe("generator auto-rotation", () => {
  test("a new credential rotates in without clicking", async ({ page }) => {
    await ready(page);
    const first = await value(page).textContent();
    await expect(value(page)).not.toHaveText(first!, { timeout: ROTATE_MS + 3000 });
  });

  test("the panel keeps its height while rotating", async ({ page }) => {
    await ready(page);
    const heights = new Set<number>();
    const start = Date.now();
    while (Date.now() - start < ROTATE_MS + 1500) {
      heights.add(Math.round((await panel(page).boundingBox())!.height));
      await page.waitForTimeout(100);
    }
    expect([...heights]).toHaveLength(1);
  });

  test("pointing at the output holds the current value", async ({ page }, info) => {
    test.skip(info.project.name === "mobile", "hover is a mouse-only interaction");
    await ready(page);
    await panel(page).hover();
    const held = await value(page).textContent();
    await expect(toggle(page)).toContainText("held");
    await page.waitForTimeout(ROTATE_MS + 1000);
    await expect(value(page)).toHaveText(held!);

    await page.mouse.move(0, 0);
    await expect(value(page)).not.toHaveText(held!, { timeout: ROTATE_MS + 3000 });
  });

  test("the pause button stops and resumes rotation", async ({ page }) => {
    await ready(page);
    await expect(toggle(page)).toHaveAttribute("aria-pressed", "true");
    await toggle(page).click();
    await expect(toggle(page)).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("#generate .sg-rotate")).toHaveCount(0);

    // Move away so hover can't be what holds it.
    await page.mouse.move(0, 0);
    const held = await value(page).textContent();
    await page.waitForTimeout(ROTATE_MS + 1000);
    await expect(value(page)).toHaveText(held!);

    await toggle(page).click();
    await page.mouse.move(0, 0);
    await expect(value(page)).not.toHaveText(held!, { timeout: ROTATE_MS + 3000 });
  });

  test("copy gets the real value, never a mid-reveal frame", async ({ page }) => {
    await ready(page);
    await page.getByRole("button", { name: "copy generated credential" }).click();
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toBe(await value(page).textContent());
    expect(clip.length).toBeGreaterThanOrEqual(20);
  });

  test("rotation does not spam the screen reader live region", async ({ page }) => {
    await ready(page);
    const live = page.locator('#generate [aria-live="polite"]');
    const first = await value(page).textContent();
    await expect(value(page)).not.toHaveText(first!, { timeout: ROTATE_MS + 3000 });
    await expect(live).toBeEmpty();
  });
});

test.describe("generator with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("starts paused and never rotates on its own", async ({ page }) => {
    await ready(page);
    await expect(toggle(page)).toHaveAttribute("aria-pressed", "false");
    const held = await value(page).textContent();
    await page.waitForTimeout(ROTATE_MS + 1000);
    await expect(value(page)).toHaveText(held!);
  });
});

test.describe("generator keyboard focus", () => {
  test("tabbing onto copy holds the value; the toggle never holds itself", async ({ page }) => {
    await ready(page);
    const copy = page.getByRole("button", { name: "copy generated credential" });
    await toggle(page).focus();
    await page.keyboard.press("Tab");
    await expect(copy).toBeFocused();
    await expect(toggle(page)).toContainText("held");

    await page.keyboard.press("Shift+Tab");
    await expect(toggle(page)).toBeFocused();
    await expect(toggle(page)).not.toContainText("held");
  });
});

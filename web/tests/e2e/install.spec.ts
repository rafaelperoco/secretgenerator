import { expect, test } from "@playwright/test";

test.describe("install section", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("commands wrap inside their cards instead of scrolling sideways", async ({ page }) => {
    const pres = page.locator("#install pre");
    await expect(pres).toHaveCount(8);
    for (const pre of await pres.all()) {
      const [scroll, client] = await pre.evaluate((el) => [el.scrollWidth, el.clientWidth]);
      expect(scroll, await pre.innerText()).toBeLessThanOrEqual(client);
    }
    const pageOverflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(pageOverflows).toBe(false);
  });

  test("short flags never break on their hyphen", async ({ page }) => {
    const npm = page.locator("#install pre").first();
    await expect(npm.locator("span.whitespace-nowrap", { hasText: /^--json$/ })).toHaveCount(1);
  });

  test("the container tag matches ghcr.io, which has no v prefix", async ({ page }) => {
    const card = page.locator("#install > div > div").filter({ hasText: "container" });
    const cmd = await card.getByRole("button", { name: /copy/ }).getAttribute("data-copy");
    expect(cmd).toMatch(/^docker run --rm ghcr\.io\/rafaelperoco\/secretgenerator:\d+\.\d+\.\d+ --json$/);
  });

  test("every install card has a copy button", async ({ page }) => {
    await expect(page.locator("#install button[data-copy]")).toHaveCount(8);
  });

  test("copy puts the exact command on the clipboard, without the prompt", async ({ page }) => {
    const card = page.locator("#install > div > div").filter({ hasText: "homebrew" });
    const button = card.getByRole("button", { name: /copy/ });
    await button.click();

    await expect(button).toHaveText(/copied/);
    await expect(button).toHaveAttribute("data-copied", "");
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toBe("brew install rafaelperoco/tap/secretgenerator");

    // The label returns to its idle state on its own.
    await expect(button).toHaveText(/^\s*copy\s*$/, { timeout: 3000 });
  });

  test("the cosign verify block copies the full multi-line command", async ({ page }) => {
    await page.locator("#verify button[data-copy]").click();
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip.startsWith("cosign verify-blob \\\n")).toBe(true);
    expect(clip.trimEnd().endsWith("checksums.txt")).toBe(true);
    expect(clip).not.toContain("$");
  });

  test("jumping to #install lands below the sticky header", async ({ page }) => {
    await page.goto("/#install");
    const header = await page.locator("header").boundingBox();
    // Smooth scrolling may still be settling.
    await expect
      .poll(async () => (await page.locator("#install h2").boundingBox())?.y ?? -1)
      .toBeGreaterThanOrEqual(header!.height);
  });

  test("the audit doc link keeps its leading space", async ({ page }) => {
    await expect(page.locator("#install > p")).toContainText("procedure in docs/AUDIT.md");
  });
});

test.describe("subcommand page", () => {
  test("CLI examples and snippets can be copied", async ({ page }) => {
    await page.goto("/password/");
    const buttons = page.locator("button[data-copy]");
    expect(await buttons.count()).toBeGreaterThanOrEqual(4);

    const first = buttons.first();
    const expected = await first.getAttribute("data-copy");
    await first.click();
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toBe(expected);
    expect(clip.startsWith("secretgenerator ")).toBe(true);
  });
});

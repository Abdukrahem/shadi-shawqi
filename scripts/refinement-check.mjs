import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium, expect } from "@playwright/test";

const base = process.env.SITE_URL || "http://localhost:5173/";
const review = process.env.REVIEW_OUT || "/tmp/shadi-portfolio-review";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium" });
await mkdir(review, { recursive: true });
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.finderAnimations = 0;
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      if (this.classList.contains("finder-question")) window.finderAnimations++;
      return animate.apply(this, args);
    };
  });
  await page.goto(base);
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeAttached();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page.getByRole("button", { name: "Open navigation" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "About" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open navigation" })).toBeFocused();

  await page.locator("#finder").getByRole("button", { name: "Chicken", exact: true }).tap();
  await expect(page.getByRole("heading", { name: "How do you like it?" })).toBeFocused();
  await page.getByRole("button", { name: "Continue" }).tap();
  await expect(page.getByRole("heading", { name: "What’s your budget?" })).toBeFocused();
  assert.equal(await page.evaluate(() => window.finderAnimations), 0);
  await page.screenshot({ path: `${review}/mobile-finder-step.png` });

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.getByRole("button", { name: "Back", exact: true }).tap();
  await expect(page.getByRole("heading", { name: "How do you like it?" })).toBeFocused();
  assert.equal(await page.evaluate(() => window.finderAnimations), 1);
  await page.getByRole("button", { name: "Continue" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "What’s your budget?" })).toBeFocused();
  assert.equal(await page.evaluate(() => window.finderAnimations), 1);

  for (const [width, height] of [[320, 740], [568, 320], [667, 375]]) {
    await page.setViewportSize({ width, height });
    await page.goto(base + "#finder");
    await page.locator("#finder").getByRole("button", { name: "Chicken", exact: true }).tap();
    await page.getByRole("button", { name: "Continue" }).tap();
    await page.getByRole("button", { name: "Continue" }).tap();
    await page.getByRole("button", { name: "Show my matches" }).tap();
    await expect(page.locator(".dish-card")).toHaveCount(6);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  }
  await context.close();

  const axePath = process.env.AXE_PATH;
  if (axePath) {
    const audit = await browser.newPage({ reducedMotion: "reduce" });
    for (const width of [390, 768, 1440]) {
      await audit.setViewportSize({ width, height: 940 });
      for (const url of ["#home", "#locations", "#finder/start", "#menu/kaizu"]) {
        await audit.goto(base + url);
        if (url === "#locations") await audit.locator(".branch-pin-shell").last().waitFor();
        await audit.addScriptTag({ path: axePath });
        const violations = await audit.evaluate(async () => {
          const result = await window.axe.run({ runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] } });
          return result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }));
        });
        assert.deepEqual(violations, [], `${width}px ${url} WCAG violations`);
      }
    }
    await audit.close();
  }
  console.log(`PASS accessibility: keyboard focus, touch, reduced motion, 320px and landscape flows${axePath ? ", 12 axe WCAG audits" : ""}.`);
} finally {
  await browser.close();
}

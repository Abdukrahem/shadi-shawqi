import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";

const base = process.env.SITE_URL || "http://localhost:5173/";
const out = process.env.REVIEW_OUT || "/tmp/shadi-skill-review/checks";
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.setDefaultTimeout(15000);
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const measurements = [];

try {
  console.log(
    "Mobile navigation: current anchor, focus containment, Escape, and scroll restoration",
  );
  await page.goto(base);
  const toggle = page.getByRole("button", {
    name: "Toggle navigation",
    exact: true,
  });
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await toggle.click();
  await expect(
    nav.getByRole("link", { name: "Home", exact: true }),
  ).toBeFocused();
  await expect(page.locator("main")).toHaveAttribute("inert", "");
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press("Tab");
    assert.ok(
      await page
        .locator(".site-header")
        .evaluate((header) => header.contains(document.activeElement)),
    );
  }
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  assert.equal(await page.locator("main").getAttribute("inert"), null);
  await toggle.click();
  await nav.getByRole("link", { name: "Home", exact: true }).click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await page.locator(".site-header .wordmark").click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await nav
    .getByRole("button", { name: "SS Menu Finder", exact: true })
    .click();
  const finder = page.getByRole("dialog", {
    name: "SS Menu Finder",
    exact: true,
  });
  await expect(finder).toBeVisible();
  assert.equal(
    await page.locator("body").evaluate((e) => getComputedStyle(e).overflow),
    "hidden",
  );
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  assert.notEqual(
    await page.locator("body").evaluate((e) => getComputedStyle(e).overflow),
    "hidden",
  );

  console.log(
    "Immediate keyboard navigation and interruptible pointer step changes",
  );
  await page.goto(base + "#finder");
  const chicken = page.locator('.craving-feature [data-craving="Chicken"]');
  await chicken.focus();
  await page.keyboard.press("Enter");
  const question = finder.locator(".finder-content");
  assert.equal(
    await question.evaluate(
      (e) => e.getAnimations().filter((a) => a.playState === "running").length,
    ),
    0,
  );
  await finder.getByRole("button", { name: "Continue", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(
    finder.getByRole("heading", { name: "How do you like it?", exact: true }),
  ).toBeVisible();
  assert.equal(
    await question.evaluate(
      (e) => e.getAnimations().filter((a) => a.playState === "running").length,
    ),
    0,
  );
  await finder.getByRole("button", { name: "Continue", exact: true }).click();
  await finder.getByRole("button", { name: "Back", exact: true }).click();
  await finder.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(
    finder.getByRole("heading", { name: "What’s your budget?", exact: true }),
  ).toBeVisible();
  await expect(
    finder.getByRole("button", { name: "Any budget", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  assert.ok(
    (await question.evaluate(
      (e) => e.getAnimations().filter((a) => a.playState === "running").length,
    )) <= 1,
  );
  await page.keyboard.press("Escape");

  console.log(
    "Short screens: visible choices and reachable actions through the whole finder",
  );
  for (const [width, height] of [
    [667, 375],
    [568, 320],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(base + "#finder");
    await chicken.click();
    const content = await question.boundingBox();
    assert.ok(
      content.height >= 120,
      `Question viewport too short: ${width}x${height} ${content.height}`,
    );
    await expect(finder.locator(".finder-step-label")).toBeVisible();
    await expect(finder.locator(".progress")).toBeHidden();
    for (let step = 0; step < 3; step++) {
      const action = finder.getByRole("button", {
        name: "Continue",
        exact: true,
      });
      const box = await action.boundingBox();
      assert.ok(
        box.y >= 0 && box.y + box.height <= height,
        `Unreachable action at ${width}x${height}`,
      );
      await action.click();
    }
    await expect(
      finder.getByRole("button", { name: "Show my matches", exact: true }),
    ).toBeInViewport();
    await page.screenshot({
      path: `${out}/finder-${width}x${height}.png`,
      animations: "disabled",
    });
    await page.keyboard.press("Escape");
  }

  console.log(
    "Masthead, readable tracking, named heading hierarchy, and press feedback",
  );
  for (const width of [1440, 1024, 768, 720, 390, 320]) {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 900 });
    await page.goto(base);
    await page.evaluate(() => document.fonts.ready);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Horizontal overflow at ${width}px`,
    );
    const heading = await page
      .locator(".hero-name")
      .evaluate((e) => ({
        width: e.clientWidth,
        scroll: e.scrollWidth,
        size: parseFloat(getComputedStyle(e).fontSize),
        tracking: parseFloat(getComputedStyle(e).letterSpacing),
      }));
    assert.ok(
      heading.scroll <= heading.width + 1,
      `Clipped masthead at ${width}px`,
    );
    assert.ok(
      heading.tracking / heading.size >= -0.041,
      `Overtight tracking at ${width}px`,
    );
    if (width === 390) {
      await expect(
        page.getByRole("img", { name: "Shadi Shawqi", exact: true }),
      ).toBeInViewport();
      await expect(
        page
          .locator(".personal-hero-actions")
          .getByRole("link", { name: "Explore the restaurants", exact: true }),
      ).toBeInViewport();
    }
  }
  await page.goto(base + "#menu");
  await expect(page.locator(".dish-heading h2").first()).toBeVisible();
  assert.equal(await page.locator(".dish-heading h3").count(), 0);
  await page.goto(base);
  await page.evaluate(() => {
    window.pressEvents = [];
    new PerformanceObserver((list) =>
      window.pressEvents.push(
        ...list
          .getEntries()
          .map((e) => ({ name: e.name, duration: e.duration })),
      ),
    ).observe({ type: "event", buffered: true, durationThreshold: 16 });
  });
  const action = page.locator(".personal-hero-actions .primary");
  await action.scrollIntoViewIfNeeded();
  const box = await action.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect
    .poll(
      () =>
        action.evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).a),
      { timeout: 1000, intervals: [16, 16, 16] },
    )
    .toBeLessThan(0.999);
  await page.mouse.up();
  await page.evaluate(() => new Promise(requestAnimationFrame));
  const timing = await page.evaluate(() => window.pressEvents);
  measurements.push({ probe: "Event Timing, local Chromium", events: timing });
  assert.ok(
    timing.every((e) => e.duration < 100),
    `Slow measured press: ${JSON.stringify(timing)}`,
  );

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(base);
  assert.equal(
    await page
      .locator(".personal-hero-art")
      .evaluate((e) => getComputedStyle(e).animationName),
    "none",
  );
  assert.ok(
    await page
      .locator("[data-reveal]")
      .evaluateAll((items) =>
        items.every((e) => Number(getComputedStyle(e).opacity) === 1),
      ),
  );
  writeFileSync(
    `${out}/measurements.json`,
    JSON.stringify(measurements, null, 2),
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS: navigation focus and dismissal, keyboard/pointer motion, landscape finder, visible mobile portrait/actions, hierarchy, and measured press response.",
  );
} finally {
  await browser.close();
}

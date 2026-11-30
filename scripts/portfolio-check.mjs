import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import { restaurants, branches } from "../src/data.js";

const base = process.env.SITE_URL || "http://localhost:5173/";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.setDefaultTimeout(15000);
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const go = (hash) => page.goto(base + hash);
const finder = page.getByRole("dialog", { name: "SS Menu Finder" });
const ready = async () => {
  await page.evaluate(() => document.fonts.ready);
  await page
    .locator("img")
    .evaluateAll((images) =>
      images.forEach((image) => (image.loading = "eager")),
    );
};

try {
  console.log(
    "Full portfolio sequence, local typography, and persistent navigation",
  );
  await go("");
  await ready();
  assert.deepEqual(
    await page
      .locator("main > section")
      .evaluateAll((sections) => sections.map((s) => s.id)),
    ["home", "about", "restaurants", "explore", "finder", "locations"],
  );
  const colours = [
    "rgb(17, 17, 17)",
    "rgb(244, 239, 231)",
    "rgb(244, 239, 231)",
    "rgb(17, 17, 17)",
    "rgb(67, 31, 40)",
    "rgb(244, 239, 231)",
  ];
  assert.deepEqual(
    await page
      .locator("main > section")
      .evaluateAll((sections) =>
        sections.map((s) => getComputedStyle(s).backgroundColor),
      ),
    colours,
  );
  assert.ok(
    await page.evaluate(
      () =>
        document.fonts.check("800 40px Manrope") &&
        document.fonts.check('italic 500 40px "Cormorant Local"'),
    ),
  );
  await page
    .locator("header nav")
    .getByRole("link", { name: "About", exact: true })
    .click();
  await expect(
    page
      .locator("header nav")
      .getByRole("link", { name: "About", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await expect
    .poll(() =>
      page
        .locator("#about")
        .evaluate((e) => Math.round(e.getBoundingClientRect().top)),
    )
    .toBeLessThan(140);
  assert.equal(
    await page
      .locator(".site-header")
      .evaluate((e) => Math.round(e.getBoundingClientRect().top)),
    0,
  );

  console.log(
    "Every editorial project opens its actual menu; branch links stay exact",
  );
  for (const restaurant of restaurants) {
    await go("#restaurants");
    const project = page.locator(`[data-brand="${restaurant.id}"]`);
    await expect(
      project.getByRole("heading", { name: restaurant.name, exact: true }),
    ).toBeVisible();
    const branch = branches.find((b) => b.restaurantId === restaurant.id);
    await expect(
      project.getByRole("link", { name: "Get directions", exact: true }),
    ).toHaveAttribute("href", branch.directions);
    await project
      .getByRole("button", { name: "View menu", exact: true })
      .click();
    await expect(page).toHaveURL(/#menu$/);
    await expect(page.getByRole("combobox", { name: "Restaurant", exact: true })).toHaveValue(
      restaurant.id,
    );
    assert.ok(
      (await page.locator(".dish-restaurant>span").allTextContents()).every(
        (name) => name === restaurant.name,
      ),
    );
  }
  await go("#restaurants");
  await page
    .getByLabel("Gallery FruitMania directions branch")
    .selectOption("fruitmania-al-ain");
  await expect(
    page
      .locator(".project-fruitmania")
      .getByText(
        "Menu shown is from Abu Dhabi. Al Ain availability is unconfirmed.",
      ),
  ).toBeVisible();

  console.log(
    "Accordion keyboard activation, collapse, preview updates, and hidden focus targets",
  );
  const kyoko = page.locator("#brand-control-kyoko");
  await kyoko.focus();
  await page.keyboard.press("Enter");
  await expect(kyoko).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#brand-content-kaizu")).toHaveAttribute(
    "inert",
    "",
  );
  const preview = page
    .locator("#brand-content-kyoko .accordion-previews button")
    .nth(1);
  await preview.click();
  await expect(preview).toHaveAttribute("aria-pressed", "true");
  const selectedName = (await preview.getAttribute("aria-label")).replace(
    "Preview ",
    "",
  );
  await expect(page.locator(".accordion-desktop-photo>span")).toContainText(
    selectedName,
  );
  await kyoko.focus();
  await page.keyboard.press("End");
  await expect(page.locator("#brand-control-sakai")).toBeFocused();
  await page.keyboard.press("Home");
  await expect(page.locator("#brand-control-kaizu")).toBeFocused();
  await kyoko.click();
  await expect(kyoko).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#brand-content-kyoko")).toHaveAttribute(
    "aria-hidden",
    "true",
  );

  console.log(
    "All six visual entries seed the working finder and restore keyboard focus",
  );
  for (const craving of [
    "Sushi",
    "Ramen",
    "Chicken",
    "Desserts",
    "Juices",
    "surprise",
  ]) {
    const trigger = page.locator(
      `.craving-feature [data-craving="${craving}"]`,
    );
    await trigger.click();
    await expect(finder).toBeVisible();
    if (craving === "surprise")
      await expect(finder.locator(".surprise-choice")).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    else
      await expect(
        finder
          .locator(".cravings")
          .getByRole("button", { name: craving, exact: true }),
      ).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }

  console.log(
    "Responsive gallery, mobile accordion, images, and reduced-motion visibility",
  );
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await go("#explore");
    await ready();
    const firstBrand = page.locator("#brand-control-kaizu");
    if ((await firstBrand.getAttribute("aria-expanded")) !== "true") {
      await firstBrand.click();
    }
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Overflow at ${width}px`,
    );
    const columns = await page
      .locator(".portfolio-gallery")
      .evaluate(
        (e) => getComputedStyle(e).gridTemplateColumns.split(" ").length,
      );
    assert.equal(columns, width <= 800 ? 1 : 2);
    if (width <= 800) {
      await expect(page.locator(".accordion-feature")).toBeHidden();
      await expect(
        page.locator("#brand-content-kaizu .accordion-mobile-photo"),
      ).toBeVisible();
      const controlBox = await page
        .locator("#brand-control-kaizu")
        .boundingBox();
      const imageBox = await page
        .locator("#brand-content-kaizu .accordion-mobile-photo")
        .boundingBox();
      assert.ok(imageBox.y >= controlBox.y + controlBox.height - 2);
    }
    if (width === 390 || width === 1440) {
      await page
        .locator("#explore")
        .evaluate((e) =>
          e.scrollIntoView({ behavior: "instant", block: "start" }),
        );
      await page.screenshot({
        path: `/tmp/expressive-${width}-accordion.png`,
        animations: "disabled",
      });
    }
  }
  const images = await page.locator("img").evaluateAll((items) =>
    Promise.all(
      items.map(async (image) => {
        try {
          await image.decode();
          return image.naturalWidth > 0;
        } catch {
          return false;
        }
      }),
    ),
  );
  assert.ok(images.every(Boolean), "All local portfolio images must decode");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await go("");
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
        items.every((e) => Number(getComputedStyle(e).opacity) > 0),
      ),
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS: complete editorial portfolio, exact menus/directions, keyboard accordion, all craving entries, local fonts/images, responsive layout, reduced motion.",
  );
} finally {
  await browser.close();
}

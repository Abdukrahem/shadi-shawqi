import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium, expect } from "@playwright/test";
import { branches, restaurants } from "../src/data.js";

const base = process.env.SITE_URL || "http://localhost:5173/";
const review = process.env.REVIEW_OUT || "/tmp/shadi-portfolio-review";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium" });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("console", (event) => { if (event.type() === "error") errors.push(event.text()); });

try {
  await page.goto(base);
  await expect(page.getByRole("heading", { name: "Shadi Shawqi", level: 1 })).toBeVisible();
  assert.deepEqual(await page.locator("main > section").evaluateAll((sections) => sections.map((section) => section.id)), [
    "home", "about", "restaurants", "finder", "locations",
  ]);
  await expect(page.locator(".footer-personal a")).toHaveAttribute("href", "https://www.instagram.com/the.ss/");
  await expect(page.locator("#home .hero-portrait")).toHaveAttribute("src", "./assets/shadi-portrait.jpg");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await page.getByRole("link", { name: "View SAKAI menu" }).click();
  await expect(page.getByRole("heading", { name: "SAKAI menu", level: 1 })).toBeVisible();

  const navigation = page.getByRole("navigation", { name: "Main navigation" });
  for (const [name, hash] of [["About", "about"], ["Restaurants", "restaurants"], ["Locations", "locations"]]) {
    await navigation.getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`#${hash}$`));
    await expect(page.locator(`#${hash} h2`)).toBeFocused();
  }
  await page.locator(".nav-finder").click();
  await expect(page).toHaveURL(/#finder$/);
  await expect(page.getByRole("heading", { name: "What are you craving?" })).toBeFocused();
  await page.locator(".wordmark").click();
  await page.getByRole("link", { name: "Explore the restaurants" }).click();
  await expect(page).toHaveURL(/#restaurants$/);
  await expect(page.locator(".brand-accordion-control")).toHaveCount(6);

  for (const restaurant of restaurants) {
    const control = page.locator(`#brand-control-${restaurant.id}`);
    const panel = page.locator(".brand-panel");
    if (await control.isEnabled()) await control.click();
    await expect(control).toHaveAttribute("aria-expanded", "true");
    await expect(panel).toHaveCount(1);
    await expect(panel).toHaveAttribute("id", `brand-content-${restaurant.id}`);
    await expect(panel.getByText(restaurant.description)).toBeVisible();
    await expect(panel.locator(".brand-previews button")).toHaveCount(3);
    await expect(page.locator(".brand-accordion")).toHaveCSS("--brand-accent", restaurant.color);
    if (restaurant.id === "jaj-makeena") {
      await expect(panel.locator(".brand-photo .intentional-placeholder .logo")).toHaveAttribute("src", "./assets/jaj-makeena-logo.jpg");
    } else {
      await expect(panel.locator(".brand-photo > img")).toHaveAttribute("src", new RegExp(`assets/${restaurant.id}-`));
    }
    const preview = panel.locator(".brand-previews button").last();
    await preview.click();
    await expect(preview).toHaveAttribute("aria-pressed", "true");
    const title = (await preview.getAttribute("aria-label")).replace("Preview ", "");
    await expect(panel.locator(".brand-photo figcaption")).toContainText(title);
    const location = branches.find((branch) => branch.restaurantId === restaurant.id);
    await expect(panel.getByRole("link", { name: "Get directions" })).toHaveAttribute("href", location.directions);

    if (restaurant.id === "fruitmania") {
      await panel.getByRole("combobox", { name: "Choose FruitMania branch" }).selectOption("fruitmania-al-ain");
      await expect(panel.getByRole("link", { name: "Get directions" })).toHaveAttribute("href", branches.find((b) => b.id === "fruitmania-al-ain").directions);
      await expect(panel.locator(".branch-note")).toContainText("Al Ain availability is unconfirmed");
    }

    await panel.getByRole("link", { name: "View menu" }).click();
    await expect(page.getByRole("heading", { name: `${restaurant.name} menu`, level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: "View source menu" })).toHaveAttribute("href", restaurant.menu);
    assert.ok((await page.locator(".dish-card").evaluateAll((cards) => cards.map((card) => card.dataset.dishId))).every((id) => id.startsWith(restaurant.id + "-")));
    await page.getByRole("link", { name: "All restaurants" }).click();
  }

  await page.getByRole("link", { name: "Explore KYOKO" }).click();
  await expect(page.locator("#brand-control-kyoko")).toHaveAttribute("aria-expanded", "true");
  await page.locator("#brand-control-kyoko").focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#brand-control-nashmeyyeh")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#brand-control-nashmeyyeh")).toHaveAttribute("aria-expanded", "true");

  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await phone.goto(base + "#restaurants");
  const row = phone.getByRole("button", { name: "KYOKO", exact: true });
  await expect(row).toHaveAttribute("aria-expanded", "false");
  await expect(phone.locator(".brand-panel")).toHaveCount(0);
  await row.tap();
  await expect(row).toHaveAttribute("aria-expanded", "true");
  await expect(phone.locator("#brand-content-kyoko")).toBeVisible();
  await row.tap();
  await expect(row).toHaveAttribute("aria-expanded", "false");
  await expect(phone.locator(".brand-panel")).toHaveCount(0);
  await row.tap();
  await expect(row).toHaveAttribute("aria-expanded", "true");
  await phone.close();

  await mkdir(review, { recursive: true });
  for (const [width, height, label] of [[1440, 940, "desktop"], [768, 900, "tablet"], [390, 844, "mobile"]]) {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(base);
    await page.locator(".branch-pin-shell").last().waitFor();
    const brokenImages = await page.evaluate(async () => {
      await document.fonts.ready;
      return (await Promise.all([...document.images].map(async (img) => {
        img.loading = "eager";
        return img.decode().then(() => null, () => img.getAttribute("src"));
      }))).filter(Boolean);
    });
    assert.deepEqual(brokenImages, []);
    assert.ok(await page.evaluate(() => document.fonts.check("800 20px Manrope")));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `${width}px overflow`);
    if (width <= 700) {
      await page.locator("#brand-control-kaizu").click();
      await expect(page.locator(".brand-panel")).toHaveCount(1);
    }
    const [controlBox, panelBox] = await Promise.all([
      page.locator("#brand-control-kaizu").boundingBox(),
      page.locator(".brand-panel").boundingBox(),
    ]);
    if (width <= 700) assert.ok(panelBox.y >= controlBox.y + controlBox.height - 1, "Mobile panel follows selected row");
    else assert.ok(panelBox.x > controlBox.x + controlBox.width, "Desktop photo shares the row layout");

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${review}/${label}.png` });
    await page.screenshot({ path: `${review}/${label}-full.png`, fullPage: true });
    for (const id of ["about", "restaurants", "finder", "locations"]) {
      await page.locator(`#${id}`).evaluate((section) => section.scrollIntoView({ block: "start" }));
      await page.screenshot({ path: `${review}/${label}-${id}.png` });
    }
  }
  assert.deepEqual(errors, []);
  console.log("PASS portfolio: 6 brand/menu paths, keyboard rows, directions, navigation and 390/768/1440px captures.");
} finally {
  await browser.close();
}

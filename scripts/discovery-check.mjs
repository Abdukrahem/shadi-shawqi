import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";
import { branches, byId } from "../src/data.js";

const base = process.env.SITE_URL || "http://localhost:5173/";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium" });
const context = await browser.newContext({
  viewport: { width: 1440, height: 940 },
  geolocation: { latitude: 24.459616367657265, longitude: 54.388346280394636 },
  permissions: ["geolocation"],
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const row = (id) => page.locator(`[data-branch="${id}"]`);
const pin = (branch, targetPage = page) => targetPage.getByRole("button", {
  name: `${byId[branch.restaurantId].name} · ${branch.area} map pin`, exact: true,
});
const reset = () => page.getByRole("button", { name: "Show all locations" }).click();

try {
  const clickedDirections = [];
  await context.route("https://maps.app.goo.gl/**", async (route) => {
    clickedDirections.push(route.request().url());
    await route.fulfill({ status: 200, body: "Directions link intercepted for verification" });
  });
  await page.goto(base + "#locations");
  await expect(page.locator(".regional-land[data-country='United Arab Emirates']")).toBeVisible();
  await expect(page.locator(".branch-pin-shell")).toHaveCount(7);
  await expect(page.locator(".branch")).toHaveCount(7);
  await expect(page.locator(".branch-distance")).toHaveCount(0);

  for (const branch of branches) {
    const directions = row(branch.id).getByRole("link", { name: "Get directions", exact: false });
    await expect(directions).toHaveAttribute("href", branch.directions);
    const [popup] = await Promise.all([page.waitForEvent("popup"), directions.click()]);
    await popup.waitForLoadState("domcontentloaded");
    await popup.close();
    await row(branch.id).locator(".branch-select").click();
    await expect(pin(branch)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".leaflet-popup-content")).toContainText(`${byId[branch.restaurantId].name} · ${branch.area}`);
  }
  assert.deepEqual(clickedDirections, branches.map((branch) => branch.directions));
  const sakai = branches.find((branch) => branch.restaurantId === "sakai");
  await page.locator(".leaflet-popup-close-button").click();
  await expect(page.locator(".leaflet-popup")).toHaveCount(0);
  await row(sakai.id).locator(".branch-select").click();
  await expect(page.locator(".leaflet-popup-content")).toContainText("SAKAI · Abu Dhabi");

  for (const branch of branches) {
    await reset();
    await pin(branch).click();
    await expect(row(branch.id)).toHaveClass(/selected/);
    await expect(row(branch.id)).toBeInViewport();
  }

  const kyoko = branches.find((branch) => branch.restaurantId === "kyoko");
  await reset();
  await row(kyoko.id).locator(".branch-select").focus();
  await page.keyboard.press("Enter");
  await expect(pin(kyoko)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(row(kyoko.id).locator(".branch-select")).toBeFocused();
  await page.getByRole("combobox", { name: "City" }).selectOption("Al Ain");
  await expect(page.locator(".branch")).toHaveCount(1);
  await expect(page.locator(".branch-pin-shell")).toHaveCount(1);
  await reset();

  await page.getByRole("button", { name: "Find restaurants near me" }).click();
  await expect(page.locator(".location-status")).toContainText("Distances are approximate and straight-line");
  await expect(page.locator(".branch").first()).toHaveAttribute("data-branch", kyoko.id);
  await expect(row(kyoko.id).locator(".branch-distance")).toHaveText("Approx. 0.0 km straight-line");

  for (const [code, message] of [[1, "denied"], [2, "unavailable"], [3, "timed out"], [0, "unavailable"]]) {
    const privateContext = await browser.newContext();
    await privateContext.addInitScript((errorCode) => {
      window.locationRequests = 0;
      Object.defineProperty(navigator, "geolocation", {
        configurable: true,
        value: errorCode ? {
          getCurrentPosition: (_success, fail) => { window.locationRequests++; fail({ code: errorCode }); },
        } : undefined,
      });
    }, code);
    const privatePage = await privateContext.newPage();
    await privatePage.goto(base + "#locations");
    await expect(privatePage.locator(".branch-pin-shell")).toHaveCount(7);
    assert.equal(await privatePage.evaluate(() => window.locationRequests), 0);
    await privatePage.getByRole("button", { name: "Find restaurants near me" }).click();
    await expect(privatePage.locator(".location-status")).toContainText(message);
    await privatePage.locator(".branch-select").last().click();
    await expect(privatePage.locator(".branch.selected")).toHaveCount(1);

    if (code === 1) {
      await privatePage.goto(base + "#finder");
      await privatePage.locator("#finder").getByRole("button", { name: "Juices", exact: true }).click();
      await privatePage.getByRole("button", { name: "Continue" }).click();
      await privatePage.getByRole("button", { name: "Near me", exact: true }).click();
      await expect(privatePage.locator(".finder-geo-status")).toContainText("denied");
      await privatePage.getByRole("button", { name: "Show matches in all locations" }).click();
      await expect(privatePage.locator(".dish-card")).toHaveCount(6);
    }
    await privateContext.close();
  }

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const touch = await mobile.newPage();
  await touch.goto(base + "#locations");
  const alAin = branches.find((branch) => branch.id === "fruitmania-al-ain");
  await pin(alAin, touch).tap();
  await expect(touch.locator(`[data-branch="${alAin.id}"]`)).toHaveClass(/selected/);
  await expect(touch.locator(`[data-branch="${alAin.id}"]`)).toBeInViewport();
  await touch.locator(`[data-branch="${alAin.id}"] .branch-select`).tap();
  await expect(pin(alAin, touch)).toHaveAttribute("aria-pressed", "true");
  await expect(touch.locator(".leaflet-popup-content")).toContainText("FruitMania · Al Ain");
  await mobile.close();

  for (const pattern of ["https://basemaps.cartocdn.com/**", "https://tile.openstreetmap.org/**"]) {
    await page.route(pattern, (route) => route.abort());
  }
  await page.getByRole("button", { name: "Street detail" }).click();
  await expect(page.locator(".map-layer-status")).toContainText("Street tiles could not load", { timeout: 15_000 });
  await expect(page.locator(".branch-pin-shell")).toHaveCount(7);
  await expect(page.locator(".regional-land[data-country='United Arab Emirates']")).toBeVisible();

  await page.goto(base + "#discover");
  await page.getByRole("button", { name: "Chicken", exact: true }).click();
  await page.getByRole("button", { name: "AED 50", exact: true }).click();
  await page.getByRole("button", { name: "Show another dish" }).click();
  await page.getByRole("button", { name: "See my matches" }).click();
  await expect(page.locator(".dish-card")).toHaveCount(6);
  assert.deepEqual(errors, []);
  console.log("PASS locations: 7 direction actions and pins, two-way keyboard/touch selection, filters, granted/denied/unavailable/timeout, offline map fallback, existing discovery route.");
} finally {
  await browser.close();
}

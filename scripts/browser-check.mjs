import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium, expect } from "@playwright/test";
import { branches, cravings } from "../src/data.js";
import { cravingMedia } from "../src/cravingMedia.js";

const base = process.env.SITE_URL || "http://localhost:5173/";
const menu = JSON.parse(readFileSync(new URL("../src/dishes.json", import.meta.url)));
const dishes = Object.fromEntries(menu.map((dish) => [dish.id, dish]));
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium" });
const page = await browser.newPage({ viewport: { width: 1440, height: 940 } });
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("console", (event) => { if (event.type() === "error") errors.push(event.text()); });
const finder = page.locator(".finder-workspace");
const next = () => finder.getByRole("button", { name: "Continue", exact: true }).click();
const back = () => finder.getByRole("button", { name: "Back", exact: true }).click();
const heading = (name) => expect(finder.getByRole("heading", { name, exact: true })).toBeFocused();
const start = async (craving) => {
  await page.goto(base + "#finder");
  const chosen = page.locator("#finder").getByRole("button", { name: craving, exact: true });
  if (cravingMedia[craving]) {
    await expect(chosen.locator("img")).toHaveAttribute("src", `.${dishes[cravingMedia[craving].dishId].imagePath}`);
  }
  await chosen.click();
  await expect(finder).toBeVisible();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
};
const submit = () => finder.getByRole("button", { name: "Show my matches", exact: true }).click();

async function checkMatches(role, budget) {
  await expect(page.getByRole("heading", { name: "Your matches." })).toBeFocused();
  const cards = page.locator(".dish-card");
  await expect(cards).toHaveCount(6);
  for (const card of await cards.all()) {
    const dish = dishes[await card.getAttribute("data-dish-id")];
    assert.match(await card.getAttribute("data-role"), new RegExp(`^${role}$`));
    assert.ok(dish.originalPriceAED <= budget);
    assert.equal(Number((await card.locator(".price").textContent()).replace("AED ", "")), dish.originalPriceAED);
    await expect(card.locator(".match")).not.toBeEmpty();
    if (dish.imagePath) await expect(card.locator(".dish-photo > img")).toHaveAttribute("src", `.${dish.imagePath}`);
    else await expect(card.locator(".dish-photo .intentional-placeholder")).toBeVisible();
    await expect(card.getByRole("link", { name: "View menu", exact: true })).toBeVisible();
    await expect(card.getByRole("link", { name: "Get directions", exact: true })).toBeVisible();
  }
}

try {
  for (const craving of cravings) {
    await start(craving);
    await back();
    await heading("What are you craving?");
    await expect(finder.getByRole("button", { name: craving, exact: true })).toHaveAttribute("aria-pressed", "true");
  }

  await start("Sushi");
  await heading("How do you like it?");
  const cooked = finder.getByRole("button", { name: "Cooked", exact: true });
  await cooked.click();
  await back();
  await next();
  await expect(cooked).toHaveAttribute("aria-pressed", "true");
  await next();
  await heading("What’s your budget?");
  await finder.getByRole("button", { name: "Up to AED 50", exact: true }).click();
  await next();
  await back();
  await expect(finder.getByRole("button", { name: "Up to AED 50", exact: true })).toHaveAttribute("aria-pressed", "true");
  await next();
  await heading("Where would you like to eat?");
  await submit();
  await checkMatches("meal", 50);
  await expect(page.locator(".menu-heading")).toContainText("Original delivery-menu prices");
  await page.getByRole("button", { name: "See more matches" }).click();
  await expect(page.locator(".dish-card")).toHaveCount(12);

  await page.getByRole("button", { name: "Change craving", exact: true }).click();
  await finder.getByRole("button", { name: "Sushi", exact: true }).click();
  await finder.getByRole("button", { name: "Chicken", exact: true }).click();
  await expect(finder.locator(".finder-summary")).toContainText("Chicken · Up to AED 50");
  await next();
  await next();
  await finder.getByRole("spinbutton", { name: "Custom maximum price per dish" }).fill("0");
  await next();
  await submit();
  await expect(page.getByRole("heading", { name: "No matches for these answers." })).toBeVisible();
  await page.locator(".empty").getByRole("button", { name: "Adjust budget" }).click();
  await heading("What’s your budget?");
  await expect(finder.getByRole("spinbutton")).toHaveValue("0");
  await finder.getByRole("button", { name: "Up to AED 50" }).click();
  await next();
  await submit();
  await checkMatches("meal", 50);

  for (const [craving, role] of [["Desserts", "dessert"], ["Juices", "drink"]]) {
    await start(craving);
    await heading("What’s your budget?");
    await expect(finder.locator(".finder-progress")).toHaveAttribute("aria-label", "Step 2 of 3");
    await finder.getByRole("button", { name: "Up to AED 50" }).click();
    await next();
    if (craving === "Juices") {
      await finder.getByRole("button", { name: "Choose a branch" }).click();
      await expect(finder.getByRole("button", { name: "Show my matches" })).toBeDisabled();
      await finder.getByRole("combobox", { name: "Branch" }).selectOption("fruitmania-abu-dhabi");
    }
    await submit();
    await checkMatches(role, 50);
  }
  const abuDhabi = branches.find((branch) => branch.id === "fruitmania-abu-dhabi");
  for (const link of await page.locator(".dish-card").getByRole("link", { name: "Get directions" }).all()) {
    await expect(link).toHaveAttribute("href", abuDhabi.directions);
  }
  await page.getByRole("button", { name: "Change location", exact: true }).click();
  await finder.getByRole("combobox", { name: "Branch" }).selectOption("fruitmania-al-ain");
  await submit();
  await expect(page.locator(".empty")).toContainText("Al Ain menu availability is unconfirmed");
  await expect(page.locator(".dish-card")).toHaveCount(0);

  await page.getByRole("link", { name: "Browse all dishes" }).click();
  await expect(page.getByRole("heading", { name: "Browse the menus." })).toBeVisible();
  await page.getByRole("combobox", { name: "Restaurant", exact: true }).selectOption("sakai");
  await page.getByRole("searchbox", { name: "Search dishes" }).fill("Crispy Prawn Volcano");
  await expect(page.locator(".dish-card .price")).toHaveText("AED 53");
  await page.getByRole("spinbutton", { name: "Maximum AED per dish" }).fill("42.40");
  await expect(page.locator(".dish-card")).toHaveCount(0);
  await page.getByRole("spinbutton", { name: "Maximum AED per dish" }).fill("53");
  const dishPhoto = page.locator(".dish-photo");
  await dishPhoto.click();
  await expect(page.getByRole("dialog", { name: "Dish details" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dishPhoto).toBeFocused();
  await page.locator(".dish-card .select-dish").click();
  await page.getByRole("button", { name: "Compare 1 selected dishes" }).click();
  await expect(page.getByRole("dialog", { name: "Compare dishes" })).toBeVisible();
  await page.keyboard.press("Escape");

  await page.goto(base + "#menu/jaj-makeena");
  await expect(page.locator(".dish-photo .intentional-placeholder").first()).toBeVisible();
  assert.deepEqual(errors, []);
  console.log("PASS menus and finder: all craving photos, forward/back/edit, tight and zero budgets, meal/dessert/juice matches, unconfirmed branch, original price, details and comparison.");
} finally {
  await browser.close();
}

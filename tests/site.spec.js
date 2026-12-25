const { test, expect } = require("@playwright/test");

test("travel journal renders its core sections and loads itinerary data", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));

  await page.goto("/");
  await expect(page).toHaveTitle(/西湖慢慢游/);
  await expect(page.locator("h1")).toContainText("湖山之间");
  await expect(page.locator("#map")).toBeVisible();
  await expect(page.locator("#chapters .chapter")).toHaveCount(3);
  await expect(page.locator("#day-list .postcard")).toHaveCount(3);
  await expect(page.locator("#itinerary .itinerary-grid article")).toHaveCount(3);
  expect(pageErrors).toEqual([]);
});

test("map markers navigate to their matching story", async ({ page }) => {
  await page.goto("/");
  const marker = page.locator('[data-map-stop="1"]');
  await marker.click();
  await expect(page.locator('.chapter[data-chapter="1"]')).toBeVisible();
});

test("reduced-motion preference keeps postcard content visible without entrance animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const firstPostcard = page.locator("#day-list .postcard").first();
  await expect(firstPostcard).toBeVisible();
  await expect.poll(() => firstPostcard.evaluate(el => getComputedStyle(el).opacity)).toBe("1");
});

test("mobile layout keeps navigation and itinerary usable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator("#day-list .postcard")).toHaveCount(3);
  await expect(page.locator(".itinerary-grid")).toBeVisible();
});

const { test, expect } = require("@playwright/test");

test("cinematic story renders five scenes and original canvas artwork", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.goto("/");
  await expect(page).toHaveTitle(/西湖来信/);
  await expect(page.locator("#opening h1")).toContainText("慢下来");
  await expect(page.locator(".film-scene")).toHaveCount(5);
  await expect(page.locator(".scene-canvas")).toHaveCount(5);
  await expect(page.locator("#route-result .route-day")).toHaveCount(3);
  expect(pageErrors).toEqual([]);
});

test("visitor choices change the final route and story recap", async ({ page }) => {
  await page.goto("/");
  await page.locator('[data-choice="boat"]').click();
  await page.locator('[data-choice="teahouse"]').click();
  await page.locator('[data-choice="route"]').click();
  await expect(page.locator("#journey-recap")).toContainText("先坐船看湖面");
  await expect(page.locator("#journey-recap")).toContainText("找间茶室坐一会儿");
  await expect(page.locator("#route-result")).toContainText("从湖面认识西湖");
  await expect(page.locator("#route-result")).toContainText("在茶香里停一停");
  await expect(page.locator("#route-result")).toContainText("给自己一条湖上路线");
});

test("discovery cards reveal useful West Lake facts on demand", async ({ page }) => {
  await page.goto("/");
  const fact = page.locator("#reveal-pagoda");
  await expect(fact).toBeHidden();
  await page.locator('[data-reveal="pagoda"]').click();
  await expect(fact).toBeVisible();
  await expect(fact).toContainText("2002 年");
  await page.locator('[data-reveal="pagoda"]').click();
  await expect(fact).toBeHidden();
});

test("reduced-motion preference keeps all story controls usable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("#opening h1")).toBeVisible();
  await page.locator('[data-choice="boat"]').click();
  await expect(page.locator("#journey-recap")).toContainText("先坐船看湖面");
  await expect(page.locator("#route-result .route-day")).toHaveCount(3);
});

test("mobile layout keeps scene choices and route cards accessible", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("#opening h1")).toBeVisible();
  await expect(page.locator('[data-choice="walk"]')).toBeVisible();
  await page.locator('[data-choice="boat"]').click();
  await expect(page.locator("#journey-recap")).toContainText("先坐船看湖面");
  await expect(page.locator("#route-result .route-day")).toHaveCount(3);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBe(false);
});

test("the five chapters live inside one pinned cinema stage", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".cinema-stage .film-scene")).toHaveCount(5);
  await expect(page.locator(".film-runway .film-step")).toHaveCount(5);
  const stage = await page.locator(".cinema-stage").evaluate(el => getComputedStyle(el).position);
  expect(stage).toBe("sticky");
  const runwayHeight = await page.locator(".film-runway").evaluate(el => el.getBoundingClientRect().height);
  expect(runwayHeight).toBeGreaterThan(4 * 700);
});

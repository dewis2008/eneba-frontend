import { expect, test, type Page } from "@playwright/test";

async function expectNoHorizontalOverflow(page: Page) {
  await expect.poll(() =>
    page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBe(true);
}

test("searches the live catalog and follows a keyboard suggestion to seller offers", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Featured games" })).toBeVisible();

  const search = page.getByRole("combobox", { name: "Search games" });
  await search.fill("Hdaes");
  await expect(page.getByRole("option", { name: /Hades/ })).toBeVisible();
  await search.press("ArrowDown");
  await search.press("Enter");
  await expect(page).toHaveURL(/\/products\/hades$/);
  await expect(page.getByRole("heading", { name: "Hades", exact: true })).toBeVisible();

  await page.getByRole("link", { name: "Filter offers from Northstar Keys" }).click();
  await expect(page).toHaveURL(/seller=northstar-keys/);
  const offers = page.getByRole("region", { name: "Seller offers" });
  await expect(offers.getByText("1 offer found")).toBeVisible();
  await expect(offers.getByText("€14.74")).toBeVisible();
  await expect(page.getByRole("region", { name: "Hades" }).getByText("€12.99")).toBeVisible();
});

test("keeps catalog filters and pagination in the URL", async ({ page }) => {
  await page.goto("/catalog?per_page=2");
  const filters = page.getByRole("complementary", { name: "Catalog filters" });
  await filters.getByLabel("Platform").fill("Steam");
  await filters.getByLabel("Sort by").selectOption("price_asc");
  await filters.getByRole("button", { name: "Apply filters" }).click();

  const pagination = page.getByRole("navigation", { name: "Catalog pagination" });
  await expect(pagination.getByText("Page 1 of 3")).toBeVisible();
  await pagination.getByRole("link", { name: "Next" }).click();
  await expect(pagination.getByText("Page 2 of 3")).toBeVisible();
  await page.reload();
  await expect(filters.getByLabel("Platform")).toHaveValue("Steam");
  await expect(filters.getByLabel("Sort by")).toHaveValue("price_asc");
  await expect(pagination.getByText("Page 2 of 3")).toBeVisible();
  await page.goBack();
  await expect(pagination.getByText("Page 1 of 3")).toBeVisible();
});

test("reflows at catalog breakpoints and keeps keyboard focus in compact dialogs", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/catalog");
  const results = page.getByRole("region", { name: "All games" });
  await expect(results.getByRole("heading", { name: "Hades" })).toBeVisible();

  for (const width of [320, 390, 600, 601, 640, 768, 874, 875, 959, 960, 1023, 1024, 1440]) {
    await test.step(`Catalog layout at ${width}px`, async () => {
      await page.setViewportSize({ width, height: 900 });
      await expectNoHorizontalOverflow(page);
      const rail = page.getByRole("complementary", { name: "Catalog filters" });
      await expect(rail).toBeVisible({ visible: width >= 875 });
      const columns = width >= 1024 ? 4 : width >= 875 ? 3 : width >= 800 ? 4 : width >= 601 ? 3 : 1;
      await expect.poll(() => results.locator("ul").evaluate(
        (list) => getComputedStyle(list).gridTemplateColumns.split(" ").length,
      )).toBe(columns);
    });
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", { name: "Skip to content" });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toHaveCSS("outline-width", "2px");
  const contrast = await skipLink.evaluate((element) => {
    function luminance(color: string) {
      const weights = [0.2126, 0.7152, 0.0722];
      const channels = color.match(/\d+(?:\.\d+)?/g)?.slice(0, 3) ?? [];
      return channels.reduce((sum, channel, index) => {
        const value = Number(channel) / 255;
        const linear = value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        return sum + weights[index] * linear;
      }, 0);
    }
    function ratio(first: string, second: string) {
      const colors = [luminance(first), luminance(second)];
      return (Math.max(...colors) + 0.05) / (Math.min(...colors) + 0.05);
    }

    const body = getComputedStyle(document.body);
    const header = getComputedStyle(document.querySelector("header")!);
    const action = getComputedStyle(element);
    return {
      text: ratio(body.color, body.backgroundColor),
      action: ratio(action.color, action.backgroundColor),
      focus: ratio(action.outlineColor, header.backgroundColor),
    };
  });
  expect(contrast.text).toBeGreaterThanOrEqual(4.5);
  expect(contrast.action).toBeGreaterThanOrEqual(4.5);
  expect(contrast.focus).toBeGreaterThanOrEqual(3);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  const filterTrigger = page.getByRole("button", { name: "Sort and filter" });
  await filterTrigger.press("Enter");
  const filterDialog = page.getByRole("dialog", { name: "Sort and filter" });
  const closeFilters = filterDialog.getByRole("button", { name: "Close filters" });
  await expect(closeFilters).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(filterDialog.getByRole("link", { name: "Clear filters" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(filterTrigger).toBeFocused();

  const searchTrigger = page.getByRole("button", { name: "Open search" });
  await expect(searchTrigger).toHaveCSS("transition-property", "none");
  await searchTrigger.press("Enter");
  const searchDialog = page.getByRole("dialog", { name: "Search games" });
  await expect(searchDialog.getByRole("combobox", { name: "Search games" })).toBeFocused();
  await expectNoHorizontalOverflow(page);
  await page.keyboard.press("Escape");
  await expect(searchTrigger).toBeFocused();
});

test("keeps long product and seller names readable in a narrow layout", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  const missing = await page.goto("/products/not-a-demo-product");
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Product not found" })).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.goto("/products/hades");
  const product = page.getByRole("heading", { name: "Hades", exact: true });
  const seller = page.getByRole("link", { name: "Filter offers from Pixel Vault" });
  await expect(product).toBeVisible();
  await expect(seller).toBeVisible();
  // Stress the layout without editing the seeded catalog.
  await product.evaluate((element) => { element.textContent = "LongProductName".repeat(16); });
  await seller.evaluate((element) => { element.textContent = "LongSellerName".repeat(12); });
  await expectNoHorizontalOverflow(page);
  await expect(page.getByRole("button", { name: "Add to cart from Pixel Vault" })).toBeVisible();

  // 640 CSS pixels is the reflow width of a 1280px window at 200% zoom.
  await page.setViewportSize({ width: 640, height: 450 });
  await expectNoHorizontalOverflow(page);
});

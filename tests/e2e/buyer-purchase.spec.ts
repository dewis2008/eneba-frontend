import { randomUUID } from "node:crypto";
import { expect, test, type Page, type Request } from "@playwright/test";

function isApiRequest(request: Request, method: string, pathname: string): boolean {
  return request.method() === method && new URL(request.url()).pathname === pathname;
}

async function expectNoHorizontalOverflow(page: Page) {
  await expect.poll(() =>
    page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBe(true);
}

test("buys and reveals a demo key, recovering stale quotes and interrupted responses", async ({ page, context }) => {
  test.setTimeout(60_000);

  await page.goto("/products/hades");
  const addOffer = page.getByRole("button", { name: "Add to cart from Pixel Vault" });
  await addOffer.click();
  await expect(page).toHaveURL(/\/login\?next=/);
  await page.getByRole("link", { name: "Create an account" }).click();
  await page.getByLabel("Name", { exact: true }).fill("Checkout Test Buyer");
  await page.getByLabel("Email", { exact: true }).fill(`e2e-${randomUUID()}@example.test`);
  const password = `Test-${randomUUID()}`;
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Confirm password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Create an account" }).click();
  await expect(page).toHaveURL(/\/products\/hades#offer-\d+$/);

  const storefrontOrigin = new URL(page.url()).origin;
  await page.route("**/api/cart/items", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    await route.fulfill({
      status: 404,
      headers: {
        "Access-Control-Allow-Origin": storefrontOrigin,
        "Access-Control-Allow-Credentials": "true",
      },
      json: { message: "Offer unavailable" },
    });
  });
  await addOffer.click();
  await expect(page.getByRole("region", { name: "Seller offers" }).getByRole("alert"))
    .toContainText("This offer is no longer available.");
  await page.unroute("**/api/cart/items");
  await addOffer.click();
  await expect(page).toHaveURL(/\/cart$/);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("spinbutton", { name: /Quantity for Offer/ }).fill("2");
  await page.getByRole("button", { name: /Save quantity/ }).click();
  await expect(page.getByText("Quantity updated.")).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.getByRole("link", { name: "Continue to checkout" }).click();
  const total = page.getByRole("region", { name: "Order total" });
  await expect(total.getByText("€25.98")).toBeVisible();

  const cartTab = await context.newPage();
  await cartTab.goto("/cart");
  await cartTab.getByRole("spinbutton", { name: /Quantity for Offer/ }).fill("1");
  await cartTab.getByRole("button", { name: /Save quantity/ }).click();
  await expect(cartTab.getByText("Quantity updated.")).toBeVisible();
  await cartTab.close();

  const staleOrder = page.waitForResponse((response) =>
    isApiRequest(response.request(), "POST", "/api/orders") && response.status() === 409,
  );
  await total.getByRole("button", { name: "Place order" }).click();
  await staleOrder;
  await expect(page.getByText(/previous quote was rejected/i)).toBeVisible();
  await expect(total.getByText("€12.99")).toBeVisible();
  await expectNoHorizontalOverflow(page);

  let reservedOrderId: number | undefined;
  let sameOrderAttempt = false;
  let originalAttempt: { key: string | undefined; body: string | null } | undefined;

  await page.route("**/api/orders", async (route) => {
    const request = route.request();
    if (request.method() !== "POST") return route.continue();

    const response = await route.fetch();
    const attempt = { key: request.headers()["idempotency-key"], body: request.postData() };
    if (!originalAttempt && response.status() === 201) {
      originalAttempt = attempt;
      reservedOrderId = (await response.json()).data.id;
      await route.abort("failed");
      return;
    }

    sameOrderAttempt = Boolean(originalAttempt?.key && originalAttempt.key === attempt.key && originalAttempt.body === attempt.body);
    await route.fulfill({ response });
  });

  await total.getByRole("button", { name: "Place order" }).click();
  await expect(page.getByText(/couldn’t confirm whether the order was placed/i)).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Recover order" }).click();
  await expect(page).toHaveURL(new RegExp(`/checkout/${reservedOrderId}$`));
  expect(sameOrderAttempt).toBe(true);

  await page.reload();
  await expect(page.getByText(/Reservation expires/)).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.route("**/api/orders/*/payments", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    const response = await route.fetch();
    if (response.ok()) await route.abort("failed");
    else await route.fulfill({ response });
  });

  await page.getByRole("button", { name: "Simulate payment" }).click();
  await expect(page.getByRole("heading", { name: "Order confirmed" })).toBeVisible();
  await expect(page.getByText("Simulated payment complete. Your digital keys are ready.")).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.getByRole("link", { name: "View orders" }).click();
  await expect(page.getByRole("heading", { name: `Order #${reservedOrderId}` })).toBeVisible();

  const reveal = page.getByRole("button", { name: "Reveal key 1 for Hades" });
  const keyDialog = page.getByRole("dialog");
  await expect(page.locator("main code")).toHaveCount(0);
  const revealResponse = page.waitForResponse((response) => response.url().endsWith("/reveal") && response.status() === 200);
  await reveal.click();
  const response = await revealResponse;
  expect(response.headers()["cache-control"]).toContain("no-store");
  await expect(keyDialog.getByRole("button", { name: "Copy key" })).toBeVisible();
  expect(await keyDialog.locator("code").evaluate((code) => Boolean(code.textContent?.trim()))).toBe(true);
  await expectNoHorizontalOverflow(page);
  await page.keyboard.press("Escape");
  await expect(keyDialog).toHaveCount(0);
  await expect(reveal).toBeFocused();
  await page.reload();
  await expect(page.getByText(/First revealed/)).toBeVisible();
  await expect(page.locator("code")).toHaveCount(0);

  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login\?next=%2Forders$/);
  await expect(page.locator("code")).toHaveCount(0);
});

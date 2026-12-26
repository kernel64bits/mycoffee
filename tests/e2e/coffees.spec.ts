import { expect, test } from "@playwright/test";

const email = process.env.E2E_EMAIL ?? "e2e@example.test";
const password = process.env.E2E_PASSWORD ?? "";

test("add, edit and delete a coffee", async ({ page }) => {
  test.skip(!password, "E2E_PASSWORD is required");
  const name = `Sidamo ${Date.now()}`;
  await page.goto("/login");
  await page.getByLabel("Login").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();

  // Required fields are checked, and what was typed is kept.
  await page.getByRole("link", { name: "Add coffee" }).click();
  await page.getByLabel("Notes").fill("Floral\nLight roast");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Brand is required.")).toBeVisible();
  await expect(page.getByText("Name is required.")).toBeVisible();
  await expect(page.getByLabel("Notes")).toHaveValue("Floral\nLight roast");

  await page.getByLabel("Brand").fill("Test Roaster");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Country").fill("Ethiopia");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await expect(page.getByText("Light roast")).toBeVisible();

  await page.getByRole("link", { name: "Back" }).click();
  const row = page.getByRole("link", { name });
  await expect(row).toContainText("not dialed in");

  await row.click();
  await page.getByRole("link", { name: "Edit" }).click();
  await expect(page.getByLabel("Country")).toHaveValue("Ethiopia");
  await page.getByLabel("Name").fill(`${name} washed`);
  await page.getByLabel("Country").fill("");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("heading", { level: 1, name: `${name} washed` })).toBeVisible();
  await expect(page.getByText("Ethiopia")).toHaveCount(0);

  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByRole("button", { name: "Delete coffee" }).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: "Delete coffee" }).click();
  await page.getByRole("button", { name: "Confirm delete" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Coffees" })).toBeVisible();
  await expect(page.getByRole("link", { name })).toHaveCount(0);
});

test("an unknown coffee is not found", async ({ page }) => {
  test.skip(!password, "E2E_PASSWORD is required");
  await page.goto("/login");
  await page.getByLabel("Login").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Coffees" })).toBeVisible();
  expect((await page.goto("/coffees/not-an-id"))?.status()).toBe(404);
});

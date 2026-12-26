import { expect, test } from "@playwright/test";

const email = process.env.E2E_EMAIL ?? "e2e@example.test";
const password = process.env.E2E_PASSWORD ?? "";

test("add two shots, mark the best one, and see it on the list", async ({ page }) => {
  test.skip(!password, "E2E_PASSWORD is required");
  const name = `Kirinyaga ${Date.now()}`;
  await page.goto("/login");
  await page.getByLabel("Login").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("link", { name: "Add coffee" }).click();
  await page.getByLabel("Brand").fill("Test Roaster");
  await page.getByLabel("Name").fill(name);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

  // First shot: prefilled, time required, decimal comma, one click finer to try next.
  await page.getByRole("link", { name: "New shot" }).click();
  const clicks = page.getByLabel("Grinder clicks", { exact: true });
  await expect(clicks).toHaveValue("108");
  await expect(page.getByLabel("Dose in (g)")).toHaveValue("19");
  await page.getByText("Single", { exact: true }).click();
  await expect(page.getByLabel("Dose in (g)")).toHaveValue("9");
  await page.getByText("Double", { exact: true }).click();
  await page.getByText("Sour", { exact: true }).click();
  await page.getByRole("button", { name: "Save shot" }).click();
  await expect(page.getByText("Time is required")).toBeVisible();
  await expect(page.getByRole("radio", { name: "Sour" })).toBeChecked();
  await page.getByLabel("Time (s)").fill("18,5");
  await page.getByText("yield, try next, comment").click();
  await page.getByRole("button", { name: "Try next (clicks): one less" }).click();
  await expect(page.getByLabel("Try next (clicks)", { exact: true })).toHaveValue("107");
  await page.getByRole("button", { name: "Save shot" }).click();
  await expect(page.getByRole("group", { name: "Double setting" })).toContainText("Try next: 107 clicks");

  // Second shot starts from "try next".
  await page.getByRole("link", { name: "New shot" }).click();
  await expect(clicks).toHaveValue("107");
  await page.getByRole("button", { name: "Grinder clicks: one less" }).click();
  // The timer follows the clock, even when ticks are missed (locked screen).
  await page.clock.install();
  const time = page.getByLabel("Time (s)");
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByRole("button", { name: "Save shot" })).toBeDisabled();
  await page.clock.fastForward(27_000);
  await page.getByRole("button", { name: "Stop" }).click();
  await expect(time).toHaveValue(/^2[789]\.\d$/);
  await time.fill("27");
  await page.getByRole("button", { name: "Save shot" }).click();
  const setting = page.getByRole("group", { name: "Double setting" });
  await expect(setting).toContainText("Good: mark it as best if you like it");

  const rows = page.getByRole("listitem");
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toContainText("106 clicks");
  await expect(rows.last()).toContainText("18.5 s · Sour · 19 g in");

  // The mark moves from one shot to the other.
  const best = (row: number) => rows.nth(row).getByRole("button", { name: "Best" });
  await best(1).click();
  await expect(best(1)).toHaveAttribute("aria-pressed", "true");
  await best(0).click();
  await expect(best(0)).toHaveAttribute("aria-pressed", "true");
  await expect(best(1)).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("group", { name: "Double setting" })).toContainText("106 clicks");
  // The latest shot is the best one: no hint.
  await expect(setting).not.toContainText("Good:");

  await page.getByRole("link", { name: "Back" }).click();
  await expect(page.getByRole("link", { name })).toContainText("106 clicks");

  // An inconclusive shot cannot be best; editing the best one that way clears the mark.
  await page.getByRole("link", { name }).click();
  await rows.first().getByRole("link").click();
  await page.getByText("Inconclusive (channeling…)").click();
  await page.getByLabel("Comment").fill("channeling");
  await page.getByRole("button", { name: "Save shot" }).click();
  await expect(rows.first()).toContainText("Inconclusive");
  await expect(best(0)).toHaveCount(0);
  await expect(page.getByRole("group", { name: "Double setting" })).toContainText("No best shot yet.");

  // Swipe left, then delete.
  const box = (await rows.last().boundingBox())!;
  await page.mouse.move(box.x + 180, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + 60, box.y + 20, { steps: 8 });
  await page.mouse.up();
  await rows.last().getByRole("button", { name: "Delete shot" }).click();
  await expect(rows).toHaveCount(1);

  // Delete from the shot page.
  await rows.first().getByRole("link").click();
  await page.getByRole("button", { name: "Delete shot" }).click();
  await page.getByRole("button", { name: "Confirm delete" }).click();
  await expect(page.getByText("No shots yet.")).toBeVisible();

  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByRole("button", { name: "Delete coffee" }).click();
  await page.getByRole("button", { name: "Confirm delete" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Coffees" })).toBeVisible();
});

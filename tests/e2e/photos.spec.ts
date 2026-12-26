import { expect, test, type Page } from "@playwright/test";

const email = process.env.E2E_EMAIL ?? "e2e@example.test";
const password = process.env.E2E_PASSWORD ?? "";

// Draws a picture in the browser and returns it as an upload. With `orientation`, adds the EXIF tag
// a phone writes when it stores a portrait shot as landscape pixels.
async function picture(page: Page, width: number, height: number, { noise = false, orientation = 0 } = {}) {
  const base64 = await page.evaluate(
    ({ width, height, noise, type }) => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d")!;
      const pixels = context.createImageData(width, height);
      for (let i = 0; i < pixels.data.length; i++) {
        pixels.data[i] = i % 4 === 3 ? 255 : noise ? Math.random() * 256 : (i % 4) * 60 + 40;
      }
      context.putImageData(pixels, 0, 0);
      return canvas.toDataURL(type, 0.9).split(",")[1];
    },
    { width, height, noise, type: orientation ? "image/jpeg" : "image/png" },
  );
  let buffer = Buffer.from(base64, "base64");
  if (orientation) {
    // APP1 segment: "Exif", a TIFF header and one entry (tag 0x0112, orientation).
    const exif = Buffer.from(
      `ffe10022457869660000` + `4d4d002a00000008` + `0001011200030000000100${"0" + orientation}0000` + `00000000`,
      "hex",
    );
    buffer = Buffer.concat([buffer.subarray(0, 2), exif, buffer.subarray(2)]);
  }
  const extension = orientation ? "jpeg" : "png";
  return { name: `bag.${extension}`, mimeType: `image/${extension}`, buffer };
}

const size = (page: Page, name: string) =>
  page
    .getByRole("img", { name })
    .evaluate((img: HTMLImageElement) => img.decode().then(() => [img.naturalWidth, img.naturalHeight]));

test("add, replace and remove the photo of a coffee", async ({ page, request }) => {
  test.skip(!password, "E2E_PASSWORD is required");
  const name = `Huila ${Date.now()}`;
  await page.goto("/login");
  await page.getByLabel("Login").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();

  // A large noisy picture: the worst case for the size limit.
  await page.getByRole("link", { name: "Add coffee" }).click();
  await page.getByLabel("Brand").fill("Test Roaster");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Add photo").setInputFiles(await picture(page, 1800, 1350, { noise: true }));
  await expect(page.getByRole("img", { name: "Photo preview" })).toBeVisible();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  const photo = page.getByRole("img", { name: `Bag of ${name}` });
  await expect(photo).toBeVisible();
  expect(Math.max(...(await size(page, `Bag of ${name}`)))).toBeGreaterThan(500);
  const url = (await photo.getAttribute("src"))!;

  const served = await page.request.get(url);
  expect(served.status()).toBe(200);
  expect(served.headers()["content-type"]).toBe("image/jpeg");
  expect(served.headers()["cache-control"]).toContain("private");
  expect((await served.body()).length).toBeLessThanOrEqual(800_000);
  // The `request` fixture has no session.
  expect((await request.get(url)).status()).toBe(401);
  expect((await request.get(`${url}&size=thumb`)).status()).toBe(401);
  expect((await page.request.get("/api/coffees/not-an-id/photo")).status()).toBe(404);

  await page.getByRole("link", { name: "Back" }).click();
  const thumbnail = page.getByRole("link", { name }).locator("img");
  await expect(thumbnail).toHaveAttribute("src", /size=thumb&v=\d+$/);
  expect(await thumbnail.evaluate((img: HTMLImageElement) => img.decode().then(() => img.naturalWidth))).toBeGreaterThan(0);

  // Replace with a picture stored sideways: it must come out upright.
  await page.getByRole("link", { name }).click();
  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByLabel("Replace photo").setInputFiles(await picture(page, 400, 300, { orientation: 6 }));
  await expect.poll(() => size(page, "Photo preview")).toEqual([300, 400]);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(photo).not.toHaveAttribute("src", url);
  expect(await size(page, `Bag of ${name}`)).toEqual([300, 400]);

  // An unreadable file is reported and the current photo stays.
  await page.getByRole("link", { name: "Edit" }).click();
  await page
    .getByLabel("Replace photo")
    .setInputFiles({ name: "bag.jpg", mimeType: "image/jpeg", buffer: Buffer.from("not a picture") });
  await expect(page.getByText("This picture could not be read.")).toBeVisible();
  await expect(page.getByRole("img", { name: "Photo preview" })).toBeVisible();

  await page.getByRole("button", { name: "Remove photo" }).click();
  await expect(page.getByRole("img", { name: "Photo preview" })).toHaveCount(0);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await expect(photo).toHaveCount(0);
  expect((await page.request.get(url)).status()).toBe(404);

  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByRole("button", { name: "Delete coffee" }).click();
  await page.getByRole("button", { name: "Confirm delete" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Coffees" })).toBeVisible();
});

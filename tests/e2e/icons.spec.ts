import { expect, test } from "@playwright/test";

test("the app icons and the manifest load signed out", async ({ page, request }) => {
  await page.goto("/login");
  const links = ['link[rel="icon"]', 'link[rel="apple-touch-icon"]', 'link[rel="manifest"]'];
  for (const selector of links) {
    const found = await page.locator(selector).all();
    expect(found.length, selector).toBeGreaterThan(0);
    for (const link of found) {
      const response = await request.get((await link.getAttribute("href"))!, { maxRedirects: 0 });
      expect(response.status(), selector).toBe(200);
    }
  }
  // Browsers also ask for this path on their own.
  expect((await request.get("/favicon.ico", { maxRedirects: 0 })).status()).toBe(200);

  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest.display).toBe("standalone");
  expect(manifest.icons).toHaveLength(2);
  for (const icon of manifest.icons) {
    const response = await request.get(icon.src, { maxRedirects: 0 });
    expect(response.status(), icon.src).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");
  }
});

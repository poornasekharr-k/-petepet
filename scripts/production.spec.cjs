const { test, expect } = require("@playwright/test");
test.use({
  channel: "chrome",
  baseURL: "https://petepet-web-psk.vercel.app",
  reducedMotion: "reduce",
});
for (const width of [360, 390, 768, 1366, 1440, 1920]) {
  test("public journey at " + width, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: width < 800 ? 844 : 950 });
    const failures = [];
    page.on("pageerror", (err) => failures.push(err.message));
    page.on("response", (r) => {
      if (r.status() >= 400)
        failures.push(r.status() + " " + new URL(r.url()).pathname);
    });
    for (const path of ["/", "/pet-setup", "/signup", "/forgot-password"]) {
      const response = await page.goto(path);
      expect(response.status()).toBe(200);
      if (path === "/pet-setup") await expect(page).toHaveURL(/\/login\?next=/);
      if (path !== "/")
        await expect(page.locator('input[type="email"]').first()).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await page.locator("img:visible").evaluateAll((images) =>
        Promise.all(
          images.map(async (image) => {
            image.loading = "eager";
            await image.decode();
            if (!image.naturalWidth) throw Error("Image failed to load");
          }),
        ),
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      if (
        path === "/pet-setup" &&
        width === 1366 &&
        process.env.CAPTURE_LOGIN === "1"
      )
        await page.screenshot({ path: "docs/login.png", fullPage: true });
      if (
        path === "/pet-setup" &&
        width === 390 &&
        process.env.CHECK_DISABLED_GOOGLE === "1"
      ) {
        await page
          .getByRole("button", { name: "Continue with Google" })
          .click();
        await expect(
          page.getByText(
            "Google sign-in is unavailable. Please use email and password.",
          ),
        ).toBeVisible({ timeout: 12000 });
        await expect(page.locator('input[type="email"]')).toBeEditable();
      }
    }
    expect(failures).toEqual([]);
  });
}

import { expect, test } from "@playwright/test";

test.describe("movie-set hero", () => {
  test("reduced motion: nothing animates, no WebGL, no pause control", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const hero = page.getByRole("region", { name: /you direct/i });
    await expect(hero.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(hero.getByRole("button", { name: /animation/i })).toBeHidden();

    const animation = await page
      .locator(".mascot")
      .first()
      .evaluate((node) => getComputedStyle(node).animationName);
    expect(animation).toBe("none");

    await page.waitForTimeout(2000);
    await expect(page.locator(".movie-set-canvas")).not.toHaveAttribute("data-ready");
  });

  test("pause control stops the cast and is announced by name", async ({ page }) => {
    await page.goto("/");
    const pause = page.getByRole("button", { name: "Pause animation" });
    await pause.click();

    await expect(page.getByRole("button", { name: "Play animation" })).toBeVisible();
    const state = await page
      .locator(".mascot")
      .first()
      .evaluate((node) => getComputedStyle(node).animationPlayState);
    expect(state).toBe("paused");
  });

  test("pause control is reachable by keyboard", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard flow");
    await page.goto("/");
    const cta = page.getByRole("link", { name: "Browse the apps" });
    await cta.focus();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Pause animation" })).toBeFocused();
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the hero still renders its message and call to action", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "You direct. The machines post.",
    );
    await expect(page.getByRole("link", { name: "Browse the apps" })).toHaveAttribute(
      "href",
      /\/collections\//,
    );
  });
});

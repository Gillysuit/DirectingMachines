import { expect, test } from "@playwright/test";

const HEADING = "Coming soon.";

test.describe("coming-soon hero", () => {
  test("reduced motion: nothing animates, no WebGL, no pause control", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(HEADING);
    await expect(page.getByRole("button", { name: /animation/i })).toBeHidden();

    const animation = await page
      .locator(".sleeper")
      .evaluate((node) => getComputedStyle(node).animationName);
    expect(animation).toBe("none");

    await page.waitForTimeout(2000);
    await expect(page.locator(".coming-soon-canvas")).not.toHaveAttribute("data-ready");
  });

  test("pause control stops the motion and is announced by name", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Pause animation" }).click();

    await expect(page.getByRole("button", { name: "Play animation" })).toBeVisible();
    const state = await page
      .locator(".sleeper")
      .evaluate((node) => getComputedStyle(node).animationPlayState);
    expect(state).toBe("paused");
  });

  test("pause control is reachable by keyboard", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard flow");
    await page.goto("/");
    await page.locator("main").focus();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Pause animation" })).toBeFocused();
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the hero still renders its message", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(HEADING);
  });
});

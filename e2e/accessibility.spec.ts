import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** WCAG 2.2 A and AA: the bar ADA demand letters cite. */
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const PAGES = [
  { name: "home", path: "/" },
  { name: "collections", path: "/collections" },
  { name: "collection", path: "/collections/men" },
  { name: "product", path: "/products/hoodie" },
  { name: "search", path: "/search?q=shirt" },
  { name: "cart", path: "/cart" },
];

for (const { name, path } of PAGES) {
  test(`${name} has no WCAG A/AA violations`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");

    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    const summary = results.violations.map(({ id, impact, nodes }) => ({
      id,
      impact,
      targets: nodes.map((node) => node.target.join(" ")),
    }));

    expect(summary).toEqual([]);
  });
}

test("skip link moves focus to the main content", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard flow");
  await page.goto("/");
  await page.keyboard.press("Tab");

  const skipLink = page.getByRole("link", { name: "Skip to content" });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeVisible();

  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main-content$/);
});

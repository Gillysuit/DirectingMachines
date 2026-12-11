/**
 * Full-resolution (2x) PR screenshots of a running app, desktop and mobile.
 * Usage: node scripts/pr-screenshots.mjs <base-url> <out-dir> <path...>
 * Writes <page>-desktop.png and <page>-mobile.png; "/" is named "home".
 */
/* oxlint-disable no-await-in-loop -- one browser context at a time */
import { mkdir } from "node:fs/promises";

import { chromium, devices } from "@playwright/test";

const [baseUrl, outDir, ...paths] = process.argv.slice(2);
if (!baseUrl || !outDir || paths.length === 0) {
  console.error("usage: node scripts/pr-screenshots.mjs <base-url> <out-dir> <path...>");
  process.exit(1);
}

const VIEWPORTS = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
  mobile: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 },
};

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});

for (const path of paths) {
  const name = path === "/" ? "home" : path.replace(/^\/|\/$/g, "").replace(/[^a-z0-9]+/gi, "-");
  for (const [label, options] of Object.entries(VIEWPORTS)) {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    await page.goto(new URL(path, baseUrl).href, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    // settle: lazy WebGL, fades
    await page.waitForTimeout(2500);
    const file = `${outDir}/${name}-${label}.png`;
    await page.screenshot({ path: file });
    console.warn(`wrote ${file}`);
    await context.close();
  }
}

await browser.close();

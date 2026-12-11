// Guards the approved look of the portal itself: full page, header and background included.
// After an approved visual change: bun run test:e2e baseline --update-snapshots
import { expect, test } from "@playwright/test";
import { loadAllBadges, presetTheme, themes } from "./helpers";

for (const theme of themes) {
  test(`page matches the portal baseline (${theme})`, async ({ page }, { project }) => {
    await presetTheme(page, theme);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });
    await loadAllBadges(page);
    await expect(page).toHaveScreenshot(["baseline", `${project.name}-${theme}.png`], {
      fullPage: true,
      maxDiffPixels: 0,
      threshold: 0,
      timeout: 20_000,
    });
  });
}

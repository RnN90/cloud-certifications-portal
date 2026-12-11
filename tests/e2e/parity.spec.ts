// Compares the catalog area with images recorded from the approved reference commit.
// See docs/parity-report.md for how reference/ was produced.
import { expect, test } from "@playwright/test";
import { loadAllBadges, presetTheme, themes } from "./helpers";

// The header and the fixed background glow differ in position between the two sites,
// so both are hidden and only the catalog itself is compared.
const contentOnly = `
  header, .pointer-events-none.fixed { display: none !important; }
`;

for (const theme of themes) {
  test(`catalog matches the reference (${theme})`, async ({ page }) => {
    await presetTheme(page, theme);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(process.env["PARITY_PATH"] ?? "/", { waitUntil: "networkidle" });
    await page.addStyleTag({ content: contentOnly });
    await loadAllBadges(page);
    await expect(page.locator("main")).toHaveScreenshot(`${theme}.png`, {
      maxDiffPixels: 0,
      threshold: 0,
      timeout: 20_000,
    });
  });
}

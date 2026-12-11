// Compares the catalog with images recorded from the approved reference commit.
// Those images are frozen evidence: see docs/parity-report.md before touching reference/.
import { expect, test } from "@playwright/test";
import { loadAllBadges, presetTheme, themes } from "../e2e/helpers";

const recordingReference = !!process.env["PARITY_BASE_URL"];

// The reference header, the fixed background glow and the theme toggle beside the portal title
// differ between the two sites, so they are hidden and only the catalog itself is compared.
const contentOnly = `
  header, .pointer-events-none.fixed { display: none !important; }
  main button { visibility: hidden !important; }
`;

// This spec injects the style above, which the site's CSP blocks. Every other spec keeps the CSP.
test.use({ bypassCSP: true });

for (const theme of themes) {
  test(`catalog matches the reference (${theme})`, async ({ page }, { project }) => {
    await presetTheme(page, theme);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(process.env["PARITY_PATH"] ?? "/", { waitUntil: "networkidle" });
    await page.addStyleTag({ content: contentOnly });
    if (!recordingReference) {
      // UI Refinement 01 removed this label on purpose. It is put back only for the comparison,
      // so that everything else in the catalog must still match to the pixel.
      await page.locator("main h1").evaluate((title) => {
        const label = document.createElement("p");
        label.className = "font-mono text-xs uppercase tracking-[0.3em] text-primary";
        label.textContent = "/certificacoes";
        const titleRow = title.parentElement!;
        titleRow.before(label);
        titleRow.style.marginTop = "0.75rem";
      });
    }
    await loadAllBadges(page);
    await expect(page.locator("main")).toHaveScreenshot(
      ["reference", `${project.name}-${theme}.png`],
      { maxDiffPixels: 0, threshold: 0, timeout: 20_000 },
    );
  });
}

import type { Page } from "@playwright/test";

export const themes = ["dark", "light"] as const;

// The reference site, used only to record its images, keeps the theme under another key.
const themeKey = process.env["PARITY_BASE_URL"] ? "rnncorp-theme" : "certifications-portal-theme";

export async function presetTheme(page: Page, theme: (typeof themes)[number]) {
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [
    themeKey,
    theme,
  ] as const);
}

/** Scrolls through the page so every lazy badge loads, then returns to the top. */
export async function loadAllBadges(page: Page) {
  for (const badge of await page.locator("main img").all()) await badge.scrollIntoViewIfNeeded();
  await page.waitForFunction(() =>
    [...document.images].every((image) => image.complete && image.naturalWidth > 0),
  );
  await page.evaluate(async () => {
    await Promise.all([...document.images].map((image) => image.decode()));
    await document.fonts.ready;
    window.scrollTo(0, 0);
  });
}

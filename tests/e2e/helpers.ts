import type { Page } from "@playwright/test";

export const themes = ["dark", "light"] as const;

export async function presetTheme(page: Page, theme: (typeof themes)[number]) {
  await page.addInitScript((value) => localStorage.setItem("rnncorp-theme", value), theme);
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

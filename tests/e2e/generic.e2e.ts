// Opens the portals built by tests/generic-build.test.ts, whose content is unrelated to portal/.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { loadPortal } from "../load-portal";
import { loadAllBadges, presetTheme, themes } from "./helpers";

const portals = [
  { name: "example", dir: "example", url: "http://127.0.0.1:4181" },
  { name: "edge-cases", dir: "tests/fixtures/edge-cases", url: "http://127.0.0.1:4182" },
  { name: "empty", dir: "tests/fixtures/empty", url: "http://127.0.0.1:4183" },
];

for (const { name, dir, url } of portals) {
  const { config, count, labels } = loadPortal(dir);

  test.describe(name, () => {
    test("opens in its default theme, without errors", async ({ page }) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => {
        if (["error", "warning"].includes(message.type())) problems.push(message.text());
      });
      await page.goto(url);
      await loadAllBadges(page);
      await expect(page.locator("main li")).toHaveCount(count);
      await expect(page.getByText(labels.emptyCatalog)).toHaveCount(count === 0 ? 1 : 0);
      await expect(page.getByRole("button", { name: labels.themeToggle })).toHaveAttribute(
        "aria-pressed",
        String(config.defaultTheme === "light"),
      );
      expect(problems).toEqual([]);
    });

    for (const theme of themes) {
      test(`fits the screen and is accessible (${theme})`, async ({ page }) => {
        await presetTheme(page, theme);
        await page.emulateMedia({ reducedMotion: "reduce" });
        for (const path of ["/", "/404.html"]) {
          await page.goto(url + path);
          await expect(page.locator("html")).toHaveClass(
            theme === "light" ? /light/ : /^(?!.*light)/,
          );
          await page.waitForTimeout(250);
          // Text may be cut by its container without making the page scroll, so check both.
          const cut = await page.evaluate(() =>
            [document.documentElement, ...document.querySelectorAll("main, main *")]
              .filter((element) => {
                const { left, right } = element.getBoundingClientRect();
                return (
                  left < 0 ||
                  right > document.documentElement.clientWidth + 0.5 ||
                  (element.scrollWidth > element.clientWidth + 1 && element.clientWidth > 0)
                );
              })
              .map((element) => element.tagName),
          );
          expect(cut).toEqual([]);
          const { violations } = await new AxeBuilder({ page }).analyze();
          expect(violations.map(({ id, nodes }) => [id, nodes.length])).toEqual([]);
        }
      });
    }
  });
}

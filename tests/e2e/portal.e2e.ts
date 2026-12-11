import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { loadPortal } from "../load-portal";
import { loadAllBadges, presetTheme, themes } from "./helpers";

const { config, labels, groups } = loadPortal();
const names = groups.flatMap((group) => group.certifications.map((cert) => cert.name));
const themeButton = { name: labels.themeToggle };

test("renders every badge with external origins blocked", async ({ page, baseURL }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) problems.push(message.text());
  });
  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (url.startsWith(`${baseURL}/`)) return route.continue();
    problems.push(`external request: ${url}`);
    return route.abort();
  });

  await page.goto("/");
  await expect(page.locator("main li span")).toHaveText(names);
  await loadAllBadges(page);
  await expect(page.locator("main img")).toHaveCount(names.length);

  const fonts = await page.evaluate(() =>
    ["Inter", "Space Grotesk", "JetBrains Mono"].filter((f) => document.fonts.check(`16px "${f}"`)),
  );
  expect(fonts).toHaveLength(3);
  expect(problems).toEqual([]);
});

test("has no horizontal overflow", async ({ page }) => {
  await page.goto("/");
  const overflow = await page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement;
    return scrollWidth - clientWidth;
  });
  expect(overflow).toBe(0);
});

test("404 page fits the screen and leads back to the catalog", async ({ page }) => {
  await page.goto("/404.html");
  const extra = await page.evaluate(
    () => document.documentElement.scrollHeight - document.documentElement.clientHeight,
  );
  expect(extra).toBe(0);

  await page.getByRole("link").click();
  await expect(page.locator("main li")).toHaveCount(names.length);
});

test("toggles the theme by keyboard and remembers it", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  const button = page.getByRole("button", themeButton);
  const isLight = config.defaultTheme === "light";
  const expectLight = async (light: boolean) => {
    await expect(html).toHaveClass(light ? /light/ : /^(?!.*light)/);
    await expect(button).toHaveAttribute("aria-pressed", String(light));
  };
  await expectLight(isLight);

  await button.press("Enter");
  await expectLight(!isLight);

  await page.reload();
  await expectLight(!isLight);
  await button.press("Enter");
  await page.reload();
  await expectLight(isLight);
});

test("keeps working when the browser blocks storage", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("blocked", "SecurityError");
      },
    });
  });
  await page.goto("/");
  await page.getByRole("button", themeButton).click();
  await expect(page.locator("html")).toHaveClass(
    config.defaultTheme === "light" ? /^(?!.*light)/ : /light/,
  );
  await expect(page.locator("main li")).toHaveCount(names.length);
});

test("respects reduced motion", async ({ page }) => {
  const animation = () =>
    page.locator(".animate-drift").evaluate((element) => getComputedStyle(element).animationName);
  await page.goto("/");
  expect(await animation()).toBe("drift");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await animation()).toBe("none");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("still shows the whole catalog", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("main li span")).toHaveText(names);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(config.heading);
  });
});

for (const theme of themes) {
  for (const path of ["/", "/404.html"]) {
    test(`${path} has no accessibility violations (${theme})`, async ({ page }) => {
      await presetTheme(page, theme);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(path);
      await expect(page.locator("html")).toHaveClass(theme === "light" ? /light/ : /^(?!.*light)/);
      await page.waitForTimeout(250);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => [id, nodes.length])).toEqual([]);
    });
  }
}

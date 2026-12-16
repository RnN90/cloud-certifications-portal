// Runs against the production build of whatever is in portal/.
import { expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import hosting from "../public/staticwebapp.config.json";
import { loadPortal } from "./load-portal";

const dist = new URL("../dist/", import.meta.url);
const read = (file: string) => readFileSync(new URL(file, dist), "utf8");
const pages = [read("index.html"), read("404.html")];
const portal = loadPortal();

test("index.html already contains the whole catalog", () => {
  const badges = [...pages[0]!.matchAll(/src="\/badges\/([^"]+)"/g)].map((match) => match[1]);
  expect(badges).toEqual(
    portal.groups.flatMap((group) => group.certifications.map((cert) => cert.badge)),
  );
});

test("no prerender placeholder is left behind", () => {
  for (const page of pages) expect(page).not.toContain("<!--app-");
});

test("every local file referenced by the HTML exists", () => {
  for (const page of pages) {
    const paths = [...page.matchAll(/(?:src|href)="\/([^"]+)"/g)].map((match) => match[1] ?? "");
    expect(paths.filter((path) => !existsSync(new URL(path, dist)))).toEqual([]);
  }
});

test("pages neither link to nor load from other origins", () => {
  // The canonical link is the portal's own public address, not another site.
  const withoutCanonical = (page: string) => page.replace(/<link rel="canonical"[^>]*>/, "");
  for (const page of pages)
    expect(withoutCanonical(page)).not.toMatch(/(?:src|href)="(https?:)?\/\//);

  const css = readdirSync(new URL("assets/", dist)).filter((file) => file.endsWith(".css"));
  for (const file of css) expect(read(`assets/${file}`)).not.toMatch(/url\(["']?(https?:)?\/\//);
});

test("address and search engine settings agree", () => {
  const { url, indexable } = portal.config.seo;
  const [home, notFound] = pages as [string, string];
  if (url) {
    expect(home).toContain(`<link rel="canonical" href="${url}/" />`);
    expect(home).toContain(`<meta property="og:url" content="${url}/" />`);
  } else {
    expect(home).not.toContain('rel="canonical"');
  }
  expect(notFound).not.toContain('rel="canonical"');
  expect(notFound).toContain('content="noindex, nofollow"');
  expect(home.includes('content="noindex, nofollow"')).toBe(!indexable);
  expect(read("robots.txt")).toContain(indexable ? "Allow: /" : "Disallow: /");
  expect(existsSync(new URL("sitemap.xml", dist))).toBe(false);
});

test("the Azure Static Web Apps settings ship with the site and keep the real 404", () => {
  expect(JSON.parse(read("staticwebapp.config.json"))).toEqual(hosting);
  expect(hosting.responseOverrides["404"].rewrite).toBe("/404.html");
  // A fallback to index.html would answer 200 for addresses that do not exist.
  expect(hosting).not.toHaveProperty("navigationFallback");
});

test("pages have no inline scripts or styles, which the CSP would block", () => {
  for (const page of pages) {
    expect(page).not.toMatch(/<script(?![^>]*\bsrc=)/);
    expect(page).not.toMatch(/<style|\sstyle="/);
  }
});

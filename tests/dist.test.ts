// Runs against the production build: bun run build && bun run test:dist
import { expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { catalog } from "../src/data/catalog";
import { links } from "../src/data/links";

const dist = new URL("../dist/", import.meta.url);
const read = (file: string) => readFileSync(new URL(file, dist), "utf8");
const home = read("index.html");

test("index.html already contains the whole catalog", () => {
  for (const { vendor, certs } of catalog) {
    expect(home).toContain(`>${vendor}</h2>`);
    for (const { name, badge } of certs) {
      expect(home).toContain(`<span>${name}</span>`);
      expect(home).toContain(`src="/badges/${badge}"`);
    }
  }
  expect(home.match(/<li /g)).toHaveLength(catalog.flatMap((group) => group.certs).length);
});

test("404.html is a separate prerendered page", () => {
  expect(read("404.html")).toContain("Página não encontrada</h1>");
});

test("pages keep the standalone identity", () => {
  for (const page of [home, read("404.html")]) {
    expect(page).not.toContain("<footer");
    expect(page).not.toContain("RNNCORP Home");
    expect(page).not.toContain("/certificacoes");
  }
});

test("no prerender placeholder is left behind", () => {
  for (const page of [home, read("404.html")]) expect(page).not.toContain("<!--app-");
});

test("every local file referenced by the HTML exists", () => {
  const paths = [...home.matchAll(/(?:src|href)="\/([^"]+)"/g)].map((match) => match[1] ?? "");
  expect(paths.length).toBeGreaterThan(40);
  expect(paths.filter((path) => !existsSync(new URL(path, dist)))).toEqual([]);
});

test("pages load nothing from other origins", () => {
  const allowed = new Set<string>(Object.values(links));
  const external = [...home.matchAll(/(?:src|href)="(https?:[^"]+)"/g)].map((match) => match[1]);
  expect(external.filter((url) => !allowed.has(url ?? ""))).toEqual([]);

  const css = readdirSync(new URL("assets/", dist)).filter((file) => file.endsWith(".css"));
  for (const file of css) expect(read(`assets/${file}`)).not.toMatch(/url\(["']?(https?:)?\/\//);
});

test("no build file mentions Lovable", () => {
  const files = readdirSync(dist, { recursive: true, encoding: "utf8" });
  const text = files.filter((file) => /\.(html|js|css|txt|svg)$/.test(file));
  expect(text.filter((file) => /lovable|__l5e/i.test(read(file)))).toEqual([]);
});

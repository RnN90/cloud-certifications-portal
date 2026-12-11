// Protects the catalog this repository publishes. Delete tests/original-catalog/ when replacing it.
import { expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { loadPortal } from "../load-portal";
import manifest from "./badges.manifest.json";

const { groups } = loadPortal("portal");
const certs = groups.flatMap((group) => group.certifications);
const dist = new URL("../../dist/", import.meta.url);
const read = (file: string) => readFileSync(new URL(file, dist), "utf8");

// Update these numbers on purpose when a certification is added or removed.
test("has the expected providers, order and totals", () => {
  expect(groups.map((group) => [group.provider.name, group.certifications.length])).toEqual([
    ["Microsoft Certified", 24],
    ["AWS Certified", 11],
    ["OCI Certified", 4],
    ["GCP Certified", 1],
  ]);
  expect(new Set(certs.map(({ name }) => name)).size).toBe(40);
});

test("catalog and manifest list the same badges", () => {
  expect(certs.map(({ badge }) => badge).sort()).toEqual(Object.keys(manifest).sort());
});

test.each(Object.entries(manifest))("%s is published intact", (file, { sha256, bytes }) => {
  const content = readFileSync(new URL(`badges/${file}`, dist));
  expect(content.length).toBe(bytes);
  expect(createHash("sha256").update(content).digest("hex")).toBe(sha256);
});

test("pages keep their titles and texts", () => {
  const home = read("index.html");
  const notFound = read("404.html");
  expect(home).toContain("<title>Cloud Certifications Portal</title>");
  expect(home).toContain('property="og:title" content="Cloud Certifications Portal"');
  expect(home).toContain("40 credenciais em Microsoft, AWS, Oracle Cloud e Google Cloud.");
  expect(notFound).toContain("<title>Página não encontrada — Cloud Certifications Portal</title>");
  for (const page of [home, notFound]) {
    expect(page).not.toMatch(/<(header|footer|nav)/);
    expect(page).not.toContain("/certificacoes");
  }
});

test("no build file mentions the former platform or brand", () => {
  const files = readdirSync(dist, { recursive: true, encoding: "utf8" });
  const text = files.filter((file) => /\.(html|js|css|txt|svg)$/.test(file));
  expect(text.filter((file) => /lovable|__l5e|rnncorp/i.test(read(file)))).toEqual([]);
});

import { describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import manifest from "./badges.manifest.json";
import { catalog } from "./catalog";

const badgesDir = new URL("../../public/badges/", import.meta.url);
const certs = catalog.flatMap((group) => group.certs);
const sorted = (values: Iterable<string>) => [...values].sort();

describe("catalog", () => {
  // Update these numbers on purpose when a certification is added or removed.
  test("has the expected vendors, order and totals", () => {
    expect(catalog.map(({ vendor, certs }) => [vendor, certs.length])).toEqual([
      ["Microsoft Certified", 24],
      ["AWS Certified", 11],
      ["OCI Certified", 4],
      ["GCP Certified", 1],
    ]);
  });

  test("has unique, non-empty names and badges", () => {
    expect(certs.every(({ name }) => name.trim() === name && name !== "")).toBe(true);
    expect(new Set(certs.map(({ name }) => name)).size).toBe(certs.length);
    expect(new Set(certs.map(({ badge }) => badge)).size).toBe(certs.length);
  });
});

describe("badges", () => {
  test("files, catalog and manifest match with no orphans", () => {
    const used = sorted(certs.map(({ badge }) => badge));
    expect(sorted(readdirSync(badgesDir))).toEqual(used);
    expect(sorted(Object.keys(manifest))).toEqual(used);
  });

  test.each(Object.entries(manifest))("%s is intact", (file, { sha256, bytes }) => {
    const content = readFileSync(new URL(file, badgesDir));
    expect(content.length).toBe(bytes);
    expect(createHash("sha256").update(content).digest("hex")).toBe(sha256);

    const isPng = content.subarray(0, 8).toString("latin1") === "\x89PNG\r\n\x1a\n";
    const isWebp =
      content.subarray(0, 4).toString("latin1") === "RIFF" &&
      content.subarray(8, 12).toString("latin1") === "WEBP";
    expect(file.endsWith(".webp") ? isWebp : isPng).toBe(true);
  });
});

// Builds portals that share nothing with portal/, proving the engine has no fixed content.
// The results stay in .fixtures-dist/ for the browser tests.
import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";

function build(portalDir: string, distDir: string) {
  const { exitCode, stderr } = Bun.spawnSync(["bun", "run", "build"], {
    env: { ...process.env, PORTAL_DIR: portalDir, DIST_DIR: distDir },
  });
  return { exitCode, stderr: stderr.toString() };
}

const expectations: Record<string, (home: string, notFound: string, robots: string) => void> = {
  example: (home, notFound) => {
    expect(home).toContain('<html lang="en">');
    expect(home.match(/<li /g)).toHaveLength(6);
    expect(home.match(/<section>/g)).toHaveLength(3);
    expect(home).toContain("6 sample credentials.");
    expect(notFound).toContain("Page not found</h1>");
  },
  "edge-cases": (home, notFound, robots) => {
    expect(home).toContain('<html lang="fr" class="light">');
    expect(home.match(/<li /g)).toHaveLength(1);
    expect(home.match(/<section>/g)).toHaveLength(1);
    expect(home).not.toContain("Fournisseur sans certification");
    expect(home).toContain("<title>Portail &lt;test&gt; &amp; &quot;démo&quot;</title>");
    expect(home).toContain('property="og:description" content="Cas limites (réseaux)"');
    expect(home).not.toContain("noindex");
    expect(home).toContain('<link rel="canonical" href="https://portfolio.example.com/" />');
    expect(notFound).not.toContain("canonical");
    expect(notFound).toContain("noindex");
    expect(robots).toContain("Allow: /");
  },
  empty: (home, _, robots) => {
    expect(home).not.toContain("<section>");
    expect(home).toContain("No certifications published yet.");
    expect(robots).toContain("Disallow: /");
  },
};

describe("generic builds", () => {
  for (const [name, verify] of Object.entries(expectations)) {
    test(
      name,
      () => {
        const dist = `.fixtures-dist/${name}`;
        const source = name === "example" ? name : `tests/fixtures/${name}`;
        expect(build(source, dist)).toMatchObject({ exitCode: 0 });

        const read = (file: string) => readFileSync(`${dist}/${file}`, "utf8");
        verify(read("index.html"), read("404.html"), read("robots.txt"));

        const text = readdirSync(dist, { recursive: true, encoding: "utf8" })
          .filter((file) => /\.(html|js)$/.test(file))
          .map(read)
          .join();
        expect(text).not.toMatch(/Microsoft Certified|AWS Certified|Renan|Certificações/);
      },
      60_000,
    );
  }

  test("an invalid portal stops the build with a readable message", () => {
    const { exitCode, stderr } = build("tests/fixtures/does-not-exist", ".fixtures-dist/invalid");
    expect(exitCode).not.toBe(0);
    expect(stderr).toContain("portal.json: file not found");
    expect(existsSync(".fixtures-dist/invalid/index.html")).toBe(false);
  }, 60_000);
});

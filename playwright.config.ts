import { defineConfig } from "@playwright/test";

const port = 4180;
// Same order as in tests/e2e/generic.e2e.ts.
const genericPortals = ["example", "edge-cases", "empty"];
// PARITY_BASE_URL points the parity spec at another server to record the reference images.
const externalServer = process.env["PARITY_BASE_URL"];

export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.e2e.ts",
  forbidOnly: !!process.env["CI"],
  // One browser at a time: the suite takes about a minute and must not exhaust small hosts.
  workers: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  snapshotPathTemplate: "{testDir}/{testFileDir}/{arg}{ext}",
  use: {
    baseURL: externalServer ?? `http://127.0.0.1:${port}`,
    locale: "pt-BR",
    timezoneId: "UTC",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop-1920", use: { viewport: { width: 1920, height: 1080 } } },
    { name: "desktop-1440", use: { viewport: { width: 1440, height: 900 } } },
    { name: "tablet-768", use: { viewport: { width: 768, height: 1024 } } },
    { name: "mobile-390", use: { viewport: { width: 390, height: 844 } } },
  ],
  ...(externalServer
    ? {}
    : {
        // The portal being published, then the generic portals built by tests/generic-build.test.ts.
        webServer: ["dist", ...genericPortals.map((name) => `.fixtures-dist/${name}`)].map(
          (outDir, index) => ({
            // Vite refuses a second preview of the same project unless told it is intentional.
            command: `node node_modules/vite/bin/vite.js preview --outDir ${outDir} --host 127.0.0.1 --port ${port + index} --strictPort --bypass-lock`,
            port: port + index,
            reuseExistingServer: false,
          }),
        ),
      }),
});

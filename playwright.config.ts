import { defineConfig } from "@playwright/test";

const port = 4180;
// PARITY_BASE_URL points the parity spec at another server to record the reference images.
const externalServer = process.env["PARITY_BASE_URL"];

export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: !!process.env["CI"],
  // One browser at a time: the suite takes about a minute and must not exhaust small hosts.
  workers: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  snapshotPathTemplate: "{testDir}/reference/{projectName}-{arg}{ext}",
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
        webServer: {
          command: `node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port ${port} --strictPort`,
          port,
          reuseExistingServer: false,
        },
      }),
});

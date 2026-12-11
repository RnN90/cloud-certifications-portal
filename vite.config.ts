import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import hosting from "./public/staticwebapp.config.json" with { type: "json" };
import { portalPlugin } from "./scripts/vite-plugin-portal.ts";

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss(), portalPlugin({ emitFiles: !isSsrBuild })],
  // The preview sends the production headers, so the browser tests also exercise the CSP.
  preview: { headers: hosting.globalHeaders },
  build: {
    outDir: process.env["DIST_DIR"] ?? "dist",
    // The SSR bundle only renders HTML at build time; static files come from the client build.
    copyPublicDir: !isSsrBuild,
  },
}));

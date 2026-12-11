import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss()],
  // The SSR bundle only renders HTML at build time; static files come from the client build.
  build: { copyPublicDir: !isSsrBuild },
}));

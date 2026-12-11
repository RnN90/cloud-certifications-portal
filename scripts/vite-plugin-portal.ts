import { readFileSync } from "node:fs";
import { extname, join } from "node:path";
import type { Plugin } from "vite";
import { checkPortal, formatCheck, portalDir } from "./portal.ts";

const contentTypes: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

/** Stops invalid portals from building and publishes the badges and robots.txt. */
export function portalPlugin({ emitFiles }: { emitFiles: boolean }): Plugin {
  const usedBadges = () => checkPortal().data?.certifications.map((cert) => cert.badge) ?? [];

  return {
    name: "portal",
    config: () => ({ resolve: { alias: { "@portal": portalDir } } }),

    buildStart() {
      const check = checkPortal();
      if (check.errors.length > 0) this.error(formatCheck(portalDir, check));
    },

    configureServer(server) {
      server.middlewares.use("/badges", (request, response, next) => {
        const badge = (request.url ?? "").slice(1).split("?")[0] ?? "";
        if (!usedBadges().includes(badge)) return next();
        response.setHeader("Content-Type", contentTypes[extname(badge)] ?? "");
        response.end(readFileSync(join(portalDir, "badges", badge)));
      });
      server.watcher.on("change", (file) => {
        if (!file.startsWith(portalDir)) return;
        const report = formatCheck(portalDir, checkPortal());
        if (report) server.config.logger.error(report);
      });
    },

    generateBundle() {
      const { data } = checkPortal();
      if (!emitFiles || !data) return;
      for (const { badge } of data.certifications) {
        const source = readFileSync(join(portalDir, "badges", badge));
        this.emitFile({ type: "asset", fileName: `badges/${badge}`, source });
      }
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: data.config.seo.indexable
          ? "User-agent: *\nAllow: /\n"
          : '# Indexing is off in portal.json ("seo.indexable"). This is not an access control.\nUser-agent: *\nDisallow: /\n',
      });
    },
  };
}

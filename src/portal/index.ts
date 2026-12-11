// "@portal" points to portal/, or to the folder in the PORTAL_DIR variable (see vite.config.ts).
import certifications from "@portal/certifications.json";
import config from "@portal/portal.json";
import providers from "@portal/providers.json";
import { resolvePortal } from "./resolve";
import type { PortalConfig } from "./types";

export const portal = resolvePortal(
  config as PortalConfig,
  providers.providers,
  certifications.certifications,
);

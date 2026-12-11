import { checkPortal } from "../scripts/portal.ts";
import { resolvePortal } from "../src/portal/resolve.ts";

/** Loads a portal folder the way the site does; by default, the one being tested. */
export function loadPortal(dir?: string) {
  const { data, errors } = checkPortal(dir);
  if (!data || errors.length > 0) throw new Error(errors.join("\n"));
  return resolvePortal(data.config, data.providers, data.certifications);
}

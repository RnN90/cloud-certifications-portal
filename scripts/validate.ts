// bun run validate: checks the portal files without building.
import { checkPortal, formatCheck, portalDir } from "./portal.ts";

const check = checkPortal();
const report = formatCheck(portalDir, check);
if (report) console.error(report);
if (check.errors.length > 0 || !check.data) process.exit(1);

const { providers, certifications } = check.data;
console.log(`✓ ${certifications.length} certifications, ${providers.length} providers`);

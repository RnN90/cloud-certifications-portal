// Reads and validates a portal folder: portal.json, providers.json, certifications.json, badges/.
import { Ajv, type ErrorObject } from "ajv";
import { createHash } from "node:crypto";
import { existsSync, lstatSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import certificationsSchema from "../schemas/certifications.schema.json" with { type: "json" };
import portalSchema from "../schemas/portal.schema.json" with { type: "json" };
import providersSchema from "../schemas/providers.schema.json" with { type: "json" };
import { builtInLabels, labelKeys } from "../src/portal/labels.ts";
import type { Certification, PortalConfig, Provider } from "../src/portal/types.ts";

export const portalDir = resolve(process.env["PORTAL_DIR"] ?? "portal");

const MAX_BADGE_BYTES = 1024 * 1024;

export interface PortalCheck {
  errors: string[];
  warnings: string[];
  /** Present only when the three files have the expected structure. */
  data?: { config: PortalConfig; providers: Provider[]; certifications: Certification[] };
}

const ajv = new Ajv({ allErrors: true, verbose: true });
const structure = {
  "portal.json": ajv.compile<PortalConfig>(portalSchema),
  "providers.json": ajv.compile<{ providers: Provider[] }>(providersSchema),
  "certifications.json": ajv.compile<{ certifications: Certification[] }>(certificationsSchema),
};

function describe({ instancePath, keyword, params, message, data, parentSchema }: ErrorObject) {
  const where = instancePath
    .slice(1)
    .replace(/\/(\d+)/g, "[$1]")
    .replaceAll("/", ".");
  const at = where ? `${where}: ` : "";
  if (keyword === "required") return `${at}missing "${params["missingProperty"]}"`;
  if (keyword === "additionalProperties")
    return `${at}unknown field "${params["additionalProperty"]}"`;
  if (keyword === "enum")
    return `${at}${JSON.stringify(data)} must be one of ${params["allowedValues"].join(", ")}`;
  if (keyword === "pattern" && !String(data).trim()) return `${at}must not be empty`;
  if (keyword === "pattern")
    return `${at}${JSON.stringify(data)} is not valid. ${parentSchema?.["description"] ?? ""}`.trim();
  return `${at}${message}`;
}

function duplicates(values: string[]) {
  return [...new Set(values.filter((value, index) => values.indexOf(value) !== index))];
}

/** Every file below badges/, as "folder/file.png". Symbolic links are reported, never followed. */
function listBadges(root: string, errors: string[], folder = ""): string[] {
  if (!folder && !existsSync(root)) return [];
  if (!folder && !lstatSync(root).isDirectory()) {
    errors.push("badges: must be a folder, not a link");
    return [];
  }
  return readdirSync(join(root, folder)).flatMap((name) => {
    const path = folder ? `${folder}/${name}` : name;
    const stats = lstatSync(join(root, path));
    if (stats.isDirectory()) return listBadges(root, errors, path);
    if (name === ".gitkeep") return [];
    if (stats.isFile()) return [path];
    errors.push(`badges/${path}: must be a regular file, not a link`);
    return [];
  });
}

/** Badges are public files, so an SVG must not be able to run code or load anything. */
function svgProblem(content: Buffer) {
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(content);
  } catch {
    return "must be UTF-8 text";
  }
  if (!/<svg[\s>]/i.test(text) || text.includes("\0")) return "is not an SVG image";
  if (/<!(DOCTYPE|ENTITY)/i.test(text)) return "must not declare a DOCTYPE or entities";
  if (/<\?xml-stylesheet/i.test(text)) return "must not load stylesheets";
  if (
    /<(?:[\w.-]+:)?(script|foreignObject|iframe|object|embed|audio|video|animate\w*|set|handler|listener)\b/i.test(
      text,
    )
  )
    return "must not contain scripts, animation or embedded content";
  if (/[\s/"']on[a-z]+\s*=/i.test(text)) return "must not contain event handlers";
  if (/\bhref\s*=\s*(?!\s*["']#)/i.test(text)) return "must only reference its own elements";
  if (/@import|url\((?!\s*["']?#)/i.test(text)) return "must not load external styles or images";
  return undefined;
}

function badgeProblem(path: string, content: Buffer) {
  if (content.length > MAX_BADGE_BYTES) return "is larger than 1 MB";
  const starts = (text: string, at = 0) =>
    content.subarray(at, at + text.length).toString("latin1") === text;
  if (path.endsWith(".svg")) return svgProblem(content);
  const matches =
    (path.endsWith(".png") && starts("\x89PNG\r\n\x1a\n")) ||
    (path.endsWith(".jpg") && starts("\xff\xd8\xff")) ||
    (path.endsWith(".webp") && starts("RIFF") && starts("WEBP", 8));
  return matches ? undefined : "content does not match its file extension";
}

export function checkPortal(dir = portalDir): PortalCheck {
  const errors: string[] = [];
  const warnings: string[] = [];

  function read<T>(file: keyof typeof structure): T | undefined {
    let value: unknown;
    try {
      value = JSON.parse(readFileSync(join(dir, file), "utf8"));
    } catch (error) {
      const missing = (error as NodeJS.ErrnoException).code === "ENOENT";
      errors.push(`${file}: ${missing ? "file not found" : (error as Error).message}`);
      return undefined;
    }
    const check = structure[file];
    if (check(value)) return value as T;
    errors.push(...(check.errors ?? []).map((error) => `${file}: ${describe(error)}`));
    return undefined;
  }

  const config = read<PortalConfig>("portal.json");
  const providers = read<{ providers: Provider[] }>("providers.json")?.providers;
  const certifications = read<{ certifications: Certification[] }>(
    "certifications.json",
  )?.certifications;

  if (config && !builtInLabels[config.language]) {
    const missing = labelKeys.filter((key) => !config.labels?.[key]);
    if (missing.length > 0)
      errors.push(
        `portal.json: language "${config.language}" has no built-in texts. Add to "labels": ${missing.join(", ")}`,
      );
  }

  if (config) {
    // Voice control users say what they see, so the button's accessible name must include it.
    const labels = { ...builtInLabels[config.language], ...config.labels };
    const spoken = labels.themeToggle?.toLowerCase();
    for (const key of ["themeLight", "themeDark"] as const) {
      const visible = labels[key];
      if (spoken && visible && !spoken.includes(visible.toLowerCase()))
        errors.push(
          `portal.json: labels.themeToggle must contain the text of ${key}, "${visible}"`,
        );
    }
  }

  for (const id of duplicates((providers ?? []).map((provider) => provider.id)))
    errors.push(`providers.json: duplicate id "${id}"`);

  if (certifications) {
    for (const id of duplicates(certifications.map((cert) => cert.id)))
      errors.push(`certifications.json: duplicate id "${id}"`);
    for (const badge of duplicates(certifications.map((cert) => cert.badge)))
      errors.push(`certifications.json: badge "${badge}" is used by more than one certification`);

    const known = new Set(providers?.map((provider) => provider.id));
    const files = listBadges(join(dir, "badges"), errors);
    for (const { id, provider, badge } of certifications) {
      if (providers && !known.has(provider))
        errors.push(`certifications.json: "${id}" uses unknown provider "${provider}"`);
      if (!files.includes(badge))
        errors.push(`certifications.json: "${id}" needs badges/${badge}, which does not exist`);
    }

    const used = new Set(certifications.map((cert) => cert.badge));
    const seen = new Map<string, string>();
    for (const file of files) {
      if (!used.has(file)) {
        errors.push(`badges/${file}: not used by any certification. Remove it or add its entry`);
        continue;
      }
      const content = readFileSync(join(dir, "badges", file));
      const problem = badgeProblem(file, content);
      if (problem) errors.push(`badges/${file}: ${problem}`);
      const hash = createHash("sha256").update(content).digest("hex");
      const twin = seen.get(hash);
      if (twin) warnings.push(`badges/${file}: same image as badges/${twin}. Is that intended?`);
      seen.set(hash, file);
    }
  }

  return config && providers && certifications
    ? { errors, warnings, data: { config, providers, certifications } }
    : { errors, warnings };
}

export function formatCheck(dir: string, { errors, warnings }: PortalCheck) {
  return [
    ...(errors.length > 0 ? [`${errors.length} problem(s) in ${dir}:`] : []),
    ...errors.map((error) => `  ✗ ${error}`),
    ...warnings.map((warning) => `  ! ${warning}`),
  ].join("\n");
}

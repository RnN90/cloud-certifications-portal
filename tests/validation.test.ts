import { afterAll, describe, expect, test } from "bun:test";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { checkPortal } from "../scripts/portal";

const root = mkdtempSync(join(import.meta.dir, "../.fixtures-tmp-"));
afterAll(() => rmSync(root, { recursive: true }));

type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any -- fixtures are broken on purpose

type Edit = (file: string, update: (value: Json) => void) => void;

/** Copies the example portal, applies one change and returns the validation result. */
function check(change: (portal: { dir: string; edit: Edit }) => void) {
  const dir = mkdtempSync(join(root, "portal-"));
  cpSync("example", dir, { recursive: true });
  const edit: Edit = (file, update) => {
    const value = JSON.parse(readFileSync(join(dir, file), "utf8"));
    update(value);
    writeFileSync(join(dir, file), JSON.stringify(value));
  };
  change({ dir, edit });
  return checkPortal(dir);
}

const badge = "example-cloud/foundations.svg";

test.each(["example", "tests/fixtures/edge-cases", "tests/fixtures/empty"])(
  "%s is valid",
  (dir) => {
    expect(checkPortal(dir)).toMatchObject({ errors: [], warnings: [] });
  },
);

describe("structure", () => {
  const cases: [string, string, (value: Json) => void, string][] = [
    [
      "theme button text",
      "portal.json",
      (p) => (p.labels = { themeDark: "Night" }),
      'portal.json: labels.themeToggle must contain the text of themeDark, "Night"',
    ],
    ["missing field", "portal.json", (p) => delete p.title, 'portal.json: missing "title"'],
    ["empty text", "portal.json", (p) => (p.owner = " "), "portal.json: owner: must not be empty"],
    [
      "unknown field",
      "portal.json",
      (p) => (p.colour = "red"),
      'portal.json: unknown field "colour"',
    ],
    [
      "invalid theme",
      "portal.json",
      (p) => (p.defaultTheme = "blue"),
      'portal.json: defaultTheme: "blue" must be one of dark, light',
    ],
    [
      "insecure address",
      "portal.json",
      (p) => (p.seo.url = "http://example.com"),
      'portal.json: seo.url: "http://example.com" is not valid. Public HTTPS address of the portal, without a path, such as "https://certifications.example.com". Used for the canonical link, Open Graph and the production smoke test.',
    ],
    [
      "wrong type",
      "portal.json",
      (p) => (p.seo.indexable = "yes"),
      "portal.json: seo.indexable: must be boolean",
    ],
    [
      "status field",
      "certifications.json",
      (c) => (c.certifications[1].status = "active"),
      'certifications.json: certifications[1]: unknown field "status"',
    ],
    [
      "missing provider",
      "certifications.json",
      (c) => delete c.certifications[0].provider,
      'certifications.json: certifications[0]: missing "provider"',
    ],
  ];
  test.each(cases)("reports %s", (_, file, change, message) => {
    expect(check(({ edit }) => edit(file, change)).errors).toEqual([message]);
  });

  test("reports broken JSON and missing files", () => {
    const broken = check(({ dir }) => writeFileSync(join(dir, "portal.json"), "{"));
    expect(broken.errors).toHaveLength(1);
    expect(broken.errors[0]).toStartWith("portal.json: ");
    expect(check(({ dir }) => rmSync(join(dir, "providers.json"))).errors).toEqual([
      "providers.json: file not found",
    ]);
  });

  test("asks for every text when the language has no built-in ones", () => {
    const { errors } = check(({ edit }) => edit("portal.json", (p) => (p.language = "de")));
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("credentials, badgeAlt, emptyCatalog");
  });
});

describe("references", () => {
  const cases: [string, string, (value: Json) => void, string][] = [
    [
      "duplicate certification",
      "certifications.json",
      (c) => (c.certifications[1].id = c.certifications[0].id),
      'certifications.json: duplicate id "example-cloud-foundations"',
    ],
    [
      "duplicate provider",
      "providers.json",
      (p) => p.providers.push(p.providers[0]),
      'providers.json: duplicate id "example-cloud"',
    ],
    [
      "unknown provider",
      "certifications.json",
      (c) => (c.certifications[0].provider = "nobody"),
      'certifications.json: "example-cloud-foundations" uses unknown provider "nobody"',
    ],
    [
      "shared badge",
      "certifications.json",
      (c) => (c.certifications[1].badge = badge),
      `certifications.json: badge "${badge}" is used by more than one certification`,
    ],
  ];
  test.each(cases)("reports %s", (_, file, change, message) => {
    expect(check(({ edit }) => edit(file, change)).errors).toContain(message);
  });

  test.each([
    "../portal.json",
    "/etc/passwd",
    "https://example.com/a.png",
    "a/../../b.png",
    "a.gif",
    "A.png",
  ])("refuses badge path %s", (path) => {
    const { errors } = check(({ edit }) =>
      edit("certifications.json", (c) => (c.certifications[0].badge = path)),
    );
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain(`certifications[0].badge: ${JSON.stringify(path)} is not valid`);
  });
});

describe("badge files", () => {
  test("reports missing and unused files", () => {
    expect(check(({ dir }) => rmSync(join(dir, "badges", badge))).errors).toEqual([
      `certifications.json: "example-cloud-foundations" needs badges/${badge}, which does not exist`,
    ]);
    expect(check(({ dir }) => writeFileSync(join(dir, "badges/notes.txt"), "x")).errors).toEqual([
      "badges/notes.txt: not used by any certification. Remove it or add its entry",
    ]);
  });

  test("refuses links, which could publish files from outside the folder", () => {
    const { errors } = check(({ dir }) => {
      rmSync(join(dir, "badges", badge));
      symlinkSync(join(dir, "portal.json"), join(dir, "badges", badge));
    });
    expect(errors).toContain(`badges/${badge}: must be a regular file, not a link`);

    const wholeFolder = check(({ dir }) => {
      rmSync(join(dir, "badges"), { recursive: true });
      mkdirSync(join(dir, "elsewhere"));
      symlinkSync(join(dir, "elsewhere"), join(dir, "badges"));
    });
    expect(wholeFolder.errors).toContain("badges: must be a folder, not a link");
  });

  test("refuses content that does not match the extension or is too large", () => {
    const asPng = (content: string | Buffer) =>
      check(({ dir, edit }) => {
        writeFileSync(join(dir, "badges/fake.png"), content);
        rmSync(join(dir, "badges", badge));
        edit("certifications.json", (c) => (c.certifications[0].badge = "fake.png"));
      }).errors;
    expect(asPng("<html>")).toEqual(["badges/fake.png: content does not match its file extension"]);
    expect(asPng(Buffer.alloc(1024 * 1024 + 1))).toEqual(["badges/fake.png: is larger than 1 MB"]);
  });

  test("warns about the same image under two names", () => {
    const { errors, warnings } = check(({ dir }) =>
      cpSync(join(dir, "badges", badge), join(dir, "badges/example-cloud/architect.svg")),
    );
    expect(errors).toEqual([]);
    expect(warnings).toHaveLength(1);
  });

  const svg = (inner: string, attributes = "") =>
    `<svg xmlns="http://www.w3.org/2000/svg" ${attributes}>${inner}</svg>`;
  const withSvg = (content: string) =>
    check(({ dir }) => writeFileSync(join(dir, "badges", badge), content)).errors;

  test.each([
    ["script", svg("<script>alert(1)</script>")],
    ["prefixed script", svg("<s:script>alert(1)</s:script>")],
    ["event handler", svg("", 'onload="alert(1)"')],
    ["event handler after a slash", svg('<g/onclick="alert(1)"/>')],
    ["foreignObject", svg("<foreignObject><p>x</p></foreignObject>")],
    ["animation", svg('<a><set attributeName="href" to="javascript:alert(1)"/></a>')],
    ["external image", svg('<image href="https://example.com/a.png"/>')],
    ["data image", svg('<image xlink:href="data:image/png;base64,AA"/>')],
    ["javascript link", svg('<a href="javascript:alert(1)">x</a>')],
    ["external style", svg("<style>@import 'https://example.com/a.css'</style>")],
    ["external url()", svg('<path fill="url(https://example.com/a.svg#b)"/>')],
    ["stylesheet instruction", `<?xml-stylesheet href="a.css"?>${svg("")}`],
    ["entities", `<!DOCTYPE svg [<!ENTITY a "b">]>${svg("&a;")}`],
    ["another format", "<html></html>"],
  ])("refuses an SVG with %s", (_, content) => {
    const errors = withSvg(content);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toStartWith(`badges/${badge}: `);
  });

  test("accepts an SVG that references its own elements", () => {
    const gradient = '<linearGradient id="a"/><path fill="url( #a )"/><use href="#a"/>';
    expect(withSvg(svg(gradient))).toEqual([]);
  });
});

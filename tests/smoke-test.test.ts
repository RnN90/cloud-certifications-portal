// Covers redirect-aware, origin (--connect-to), and public custom domain behavior of scripts/smoke-test.sh.
import { expect, test } from "bun:test";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const scriptPath = new URL("../scripts/smoke-test.sh", import.meta.url).pathname;

function createFixtureDist(root: string): string {
  const dist = join(root, "dist");
  mkdirSync(join(dist, "assets"), { recursive: true });
  writeFileSync(join(dist, "index.html"), "<html><body>portal-ok</body></html>");
  writeFileSync(join(dist, "404.html"), "<html><body>404-ok</body></html>");
  writeFileSync(join(dist, "assets", "app.js"), "console.log('ok');");
  writeFileSync(join(dist, "robots.txt"), "User-agent: *\nDisallow: /\n");
  writeFileSync(join(dist, "favicon.svg"), "<svg/>");
  return dist;
}

function runSmoke(
  args: string[],
  scenario: string,
): { status: number; stdout: string; stderr: string; calls: string[] } {
  const root = mkdtempSync(join(tmpdir(), "smoke-test-"));
  const dist = createFixtureDist(root);
  const binDir = join(root, "bin");
  mkdirSync(binDir, { recursive: true });
  const logFile = join(root, "curl-calls.log");
  const mockCurl = join(binDir, "curl");

  writeFileSync(
    mockCurl,
    `#!/usr/bin/env bash
set -euo pipefail
echo "$*" >> "${logFile}"
header_file=""
body_file=""
write_out=""
url=""
while [ $# -gt 0 ]; do
  case "$1" in
    --dump-header) header_file="$2"; shift 2 ;;
    --output) body_file="$2"; shift 2 ;;
    --write-out) write_out="$2"; shift 2 ;;
    --max-time|--connect-to|--max-redirs) shift 2 ;;
    --silent|--show-error) shift ;;
    -*) shift ;;
    *) url="$1"; shift ;;
  esac
done

write_headers() {
  cat > "$header_file" <<EOF
HTTP/2 $1
content-security-policy: default-src 'none'
x-content-type-options: nosniff
strict-transport-security: max-age=31536000
$2
EOF
}

if [[ "$url" == http://* ]]; then
  printf '301 https://%s/' "\${url#http://}"
  exit 0
fi

case "${scenario}:$url" in
  native-200:https://native.example.com/|origin-200:https://portal.example.com/|public-cf:https://portal.example.com/|valid-301:https://portal.example.com/)
    extra=""
    [ "${scenario}" = "public-cf" ] && extra=$'server: cloudflare\ncf-ray: 12345-GRU'
    write_headers 200 "$extra"
    printf '%s' '<html><body>portal-ok</body></html>' > "$body_file"
    printf '200'
    ;;
  native-200:https://native.example.com/smoke-test-page-that-does-not-exist|origin-200:https://portal.example.com/smoke-test-page-that-does-not-exist|public-cf:https://portal.example.com/smoke-test-page-that-does-not-exist)
    write_headers 404 ""
    printf '%s' '<html><body>404-ok</body></html>' > "$body_file"
    printf '404'
    ;;
  native-200:https://native.example.com/assets/app.js|origin-200:https://portal.example.com/assets/app.js|public-cf:https://portal.example.com/assets/app.js|bad-asset:https://native.example.com/assets/app.js)
    if [ "${scenario}" = "bad-asset" ]; then
      write_headers 200 ""
      printf '%s' 'tampered' > "$body_file"
    else
      write_headers 200 ""
      printf '%s' "console.log('ok');" > "$body_file"
    fi
    printf '200'
    ;;
  native-200:https://native.example.com/robots.txt|origin-200:https://portal.example.com/robots.txt|public-cf:https://portal.example.com/robots.txt)
    write_headers 200 ""
    printf 'User-agent: *\nDisallow: /\n' > "$body_file"
    printf '200'
    ;;
  native-200:https://native.example.com/favicon.svg|origin-200:https://portal.example.com/favicon.svg|public-cf:https://portal.example.com/favicon.svg)
    write_headers 200 ""
    printf '%s' '<svg/>' > "$body_file"
    printf '200'
    ;;
  valid-301:https://native.example.com/)
    write_headers 301 "location: https://portal.example.com/"
    : > "$body_file"
    printf '301'
    ;;
  "valid-301:https://native.example.com/smoke-test-path?a=1&b=2")
    write_headers 301 "location: https://portal.example.com/smoke-test-path?a=1&b=2"
    : > "$body_file"
    printf '301'
    ;;
  wrong-host:https://native.example.com/)
    write_headers 301 "location: https://wrong.example.com/"
    : > "$body_file"
    printf '301'
    ;;
  loop-301:https://native.example.com/)
    write_headers 301 "location: https://portal.example.com/"
    : > "$body_file"
    printf '301'
    ;;
  "loop-301:https://native.example.com/smoke-test-path?a=1&b=2")
    write_headers 301 "location: https://portal.example.com/smoke-test-path?a=1&b=2"
    : > "$body_file"
    printf '301'
    ;;
  loop-301:https://portal.example.com/)
    write_headers 301 "location: https://native.example.com/"
    : > "$body_file"
    printf '301'
    ;;
  insecure-http:https://native.example.com/)
    write_headers 301 "location: http://portal.example.com/"
    : > "$body_file"
    printf '301'
    ;;
  divergent-200:https://native.example.com/)
    write_headers 200 ""
    printf '%s' '<html><body>wrong-html</body></html>' > "$body_file"
    printf '200'
    ;;
  bad-asset:https://native.example.com/)
    write_headers 200 ""
    printf '%s' '<html><body>portal-ok</body></html>' > "$body_file"
    printf '200'
    ;;
  bad-asset:https://native.example.com/smoke-test-page-that-does-not-exist)
    write_headers 404 ""
    printf '%s' '<html><body>404-ok</body></html>' > "$body_file"
    printf '404'
    ;;
  unavailable:https://portal.example.com/)
    write_headers 503 ""
    : > "$body_file"
    printf '503'
    ;;
  *)
    write_headers 404 ""
    : > "$body_file"
    printf '404'
    ;;
esac
`,
  );
  chmodSync(mockCurl, 0o755);

  const finalArgs = args.map((a) => (a === "__DIST__" ? dist : a));
  try {
    const proc = Bun.spawnSync(["bash", scriptPath, ...finalArgs], {
      env: {
        ...process.env,
        SMOKE_ATTEMPTS: "1",
        SMOKE_SLEEP: "0",
        PATH: `${binDir}:${process.env.PATH ?? ""}`,
      },
      stdout: "pipe",
      stderr: "pipe",
    });
    const calls = (() => {
      try {
        return readFileSync(logFile, "utf8").trim().split("\n").filter(Boolean);
      } catch {
        return [];
      }
    })();
    return {
      status: proc.exitCode,
      stdout: proc.stdout.toString(),
      stderr: proc.stderr.toString(),
      calls,
    };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("1. native endpoint without custom domain passes on HTTP 200", () => {
  const res = runSmoke(["https://native.example.com", "__DIST__"], "native-200");
  expect(res.status).toBe(0);
  expect(res.stdout).toContain("/ serves this build");
});

test("2. native endpoint with valid HTTP 301 to expected custom domain passes", () => {
  const res = runSmoke(
    ["https://native.example.com", "__DIST__", "--expected-url", "https://portal.example.com"],
    "valid-301",
  );
  expect(res.status).toBe(0);
  expect(res.stdout).toContain("redirects via HTTP 301 to https://portal.example.com/");
  expect(res.stdout).toContain("preserves path and query string");
});

test("3. redirect to wrong hostname fails", () => {
  const res = runSmoke(
    ["https://native.example.com", "__DIST__", "--expected-url", "https://portal.example.com"],
    "wrong-host",
  );
  expect(res.status).toBe(1);
  expect(res.stderr).toContain("does not match expected");
});

test("4. circular redirect fails", () => {
  const res = runSmoke(
    ["https://native.example.com", "__DIST__", "--expected-url", "https://portal.example.com"],
    "loop-301",
  );
  expect(res.status).toBe(1);
  expect(res.stderr).toContain("answered 301 instead of 200");
});

test("5. redirect to insecure HTTP fails", () => {
  const res = runSmoke(
    ["https://native.example.com", "__DIST__", "--expected-url", "https://portal.example.com"],
    "insecure-http",
  );
  expect(res.status).toBe(1);
  expect(res.stderr).toContain("insecure or invalid Location");
});

test("6. HTTP 200 with divergent content fails", () => {
  const res = runSmoke(["https://native.example.com", "__DIST__"], "divergent-200");
  expect(res.status).toBe(1);
  expect(res.stderr).toContain("does not serve the expected index.html");
});

test("7. asset integrity failure fails", () => {
  const res = runSmoke(["https://native.example.com", "__DIST__"], "bad-asset");
  expect(res.status).toBe(1);
  expect(res.stderr).toContain("/assets/app.js differs from the build");
});

test("8. unavailable custom domain fails", () => {
  const res = runSmoke(["https://portal.example.com", "__DIST__"], "unavailable");
  expect(res.status).toBe(1);
  expect(res.stderr).toContain("does not serve the expected index.html");
});

test("9. direct Azure origin validation via --connect-to passes", () => {
  const res = runSmoke(
    [
      "https://portal.example.com",
      "__DIST__",
      "--connect-to",
      "portal.example.com:443:native.example.com:443",
    ],
    "origin-200",
  );
  expect(res.status).toBe(0);
  expect(
    res.calls.some((c) => c.includes("--connect-to portal.example.com:443:native.example.com:443")),
  ).toBe(true);
});

test("10. public custom domain with Cloudflare proxy passes", () => {
  const res = runSmoke(
    ["https://portal.example.com", "__DIST__", "--require-cloudflare"],
    "public-cf",
  );
  expect(res.status).toBe(0);
  expect(res.stdout).toContain("Cloudflare proxy verified");
});

// Ensures infra/azure/provision.sh keeps strict MSDN/region checks by default and
// restricts the owner-authorized exception to the exact target environment.
import { expect, test } from "bun:test";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const scriptPath = new URL("../infra/azure/provision.sh", import.meta.url).pathname;

function runProvision(
  args: string[],
  envOverrides: Record<string, string>,
): { status: number; stdout: string; stderr: string; calls: string[] } {
  const dir = mkdtempSync(join(tmpdir(), "provision-test-"));
  const logFile = join(dir, "az-calls.log");
  const mockAz = join(dir, "az");

  writeFileSync(
    mockAz,
    `#!/usr/bin/env bash
set -euo pipefail
echo "$*" >> "${logFile}"
case "$1 $2" in
  "account show")
    if echo "$*" | grep -q -- "--query id"; then echo "\${MOCK_SUB_ID:-97c56a3c-a5b7-4758-9c4d-475ca4728dda}";
    elif echo "$*" | grep -q -- "--query state"; then echo "Enabled";
    elif echo "$*" | grep -q -- "--query tenantId"; then echo "\${MOCK_TENANT_ID:-b3ba682c-9d80-4bfc-b381-c11fd243c24a}";
    elif echo "$*" | grep -q -- "--query name"; then echo "Mock Subscription";
    else echo "{}"; fi
    ;;
  "rest --method")
    if echo "$*" | grep -q "quotaId"; then echo "\${MOCK_OFFER:-MSDN_2014-09-01}";
    elif echo "$*" | grep -q "stagingEnvironmentPolicy"; then echo "Disabled";
    else echo "{}"; fi
    ;;
  "provider show")
    if echo "$*" | grep -q "registrationState"; then echo "Registered";
    else echo "East US 2"; fi
    ;;
  "group exists")
    echo "\${MOCK_RG_EXISTS:-true}"
    ;;
  "group show")
    echo "\${MOCK_RG_LOCATION:-brazilsouth}"
    ;;
  "staticwebapp show")
    if echo "$*" | grep -q -- "-o none"; then
      [ "\${MOCK_SWA_EXISTS:-false}" = "true" ]
    elif echo "$*" | grep -q -- "--query \\[sku.name"; then
      echo -e "Free\\tEast US 2\\tnone"
    else
      echo "name: cloud-certifications-portal"
    fi
    ;;
  "staticwebapp create"|"group create")
    exit 0
    ;;
  *)
    exit 0
    ;;
esac
`,
  );
  chmodSync(mockAz, 0o755);

  try {
    const proc = Bun.spawnSync(["bash", scriptPath, ...args], {
      env: {
        ...process.env,
        ...envOverrides,
        PATH: `${dir}:${process.env.PATH ?? ""}`,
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
    rmSync(dir, { recursive: true, force: true });
  }
}

const authorizedArgs = [
  "--subscription",
  "97c56a3c-a5b7-4758-9c4d-475ca4728dda",
  "--location",
  "eastus2",
  "--resource-group",
  "RNNCORP",
  "--name",
  "cloud-certifications-portal",
];

test("allows only the exact owner-authorized target environment and preserves MSDN notice", () => {
  const res = runProvision(authorizedArgs, { MOCK_SWA_EXISTS: "false" });
  expect(res.status).toBe(0);
  expect(res.stderr).toContain("MSDN_2014-09-01");
  expect(res.stderr).toContain("does not alter Microsoft terms");
  expect(res.calls.some((c) => c.startsWith("group create"))).toBe(false);
  expect(
    res.calls.some((c) =>
      c.startsWith("staticwebapp create -n cloud-certifications-portal -g RNNCORP"),
    ),
  ).toBe(true);
});

test("remains idempotent when the authorized Static Web App already exists", () => {
  const res = runProvision(authorizedArgs, { MOCK_SWA_EXISTS: "true" });
  expect(res.status).toBe(0);
  expect(res.calls.some((c) => c.startsWith("staticwebapp create"))).toBe(false);
});

test("rejects MSDN offer for any other subscription, tenant, group, name, or region", () => {
  const cases: Array<{ args: string[]; env: Record<string, string> }> = [
    { args: authorizedArgs, env: { MOCK_TENANT_ID: "00000000-0000-0000-0000-000000000000" } },
    { args: authorizedArgs, env: { MOCK_SUB_ID: "11111111-1111-1111-1111-111111111111" } },
    {
      args: [
        "--subscription",
        "97c56a3c-a5b7-4758-9c4d-475ca4728dda",
        "--location",
        "eastus2",
        "--resource-group",
        "OTHER-RG",
        "--name",
        "cloud-certifications-portal",
      ],
      env: {},
    },
    {
      args: [
        "--subscription",
        "97c56a3c-a5b7-4758-9c4d-475ca4728dda",
        "--location",
        "eastus2",
        "--resource-group",
        "RNNCORP",
        "--name",
        "other-app",
      ],
      env: {},
    },
    {
      args: [
        "--subscription",
        "97c56a3c-a5b7-4758-9c4d-475ca4728dda",
        "--location",
        "brazilsouth",
        "--resource-group",
        "RNNCORP",
        "--name",
        "cloud-certifications-portal",
      ],
      env: {},
    },
  ];

  for (const c of cases) {
    const res = runProvision(c.args, c.env);
    expect(res.status).toBe(1);
    expect(res.stderr).toContain("dev/test offer");
  }
});

test("rejects mismatched resource group region on standard Pay-As-You-Go subscriptions", () => {
  const res = runProvision(authorizedArgs, {
    MOCK_OFFER: "PayAsYouGo_2014-09-01",
    MOCK_SUB_ID: "58e8e79f-c81b-4aa6-a04e-c53068166475",
    MOCK_RG_LOCATION: "brazilsouth",
  });
  expect(res.status).toBe(1);
  expect(res.stderr).toContain("exists in another region");
});

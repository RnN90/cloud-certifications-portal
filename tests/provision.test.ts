// Garante que infra/azure/provision.sh mantenha validações seguras por padrão
// e exija flags explícitas do operador para oferta dev/test ou RG em região diferente.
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
    if echo "$*" | grep -q -- "--query id"; then echo "\${MOCK_SUB_ID:-00000000-0000-0000-0000-000000000001}";
    elif echo "$*" | grep -q -- "--query state"; then echo "Enabled";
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
      echo "name: swa-example-prd"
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

const baseArgs = [
  "--subscription",
  "00000000-0000-0000-0000-000000000001",
  "--location",
  "eastus2",
  "--resource-group",
  "rg-example-prd",
  "--name",
  "swa-example-prd",
];

test("recusa oferta dev/test por padrão sem flag explícita", () => {
  const res = runProvision(baseArgs, { MOCK_OFFER: "MSDN_2014-09-01" });
  expect(res.status).toBe(1);
  expect(res.stderr).toContain("dev/test offer");
});

test("recusa RG existente em outra região mesmo com --allow-devtest-risk", () => {
  const res = runProvision([...baseArgs, "--allow-devtest-risk"], {
    MOCK_OFFER: "MSDN_2014-09-01",
    MOCK_RG_LOCATION: "brazilsouth",
  });
  expect(res.status).toBe(1);
  expect(res.stderr).toContain("exists in another region");
});

test("permite provisionamento com flags explícitas do operador sem alterar RG existente", () => {
  const res = runProvision([...baseArgs, "--allow-devtest-risk", "--allow-existing-rg-region"], {
    MOCK_OFFER: "MSDN_2014-09-01",
    MOCK_RG_LOCATION: "brazilsouth",
    MOCK_SWA_EXISTS: "false",
  });
  expect(res.status).toBe(0);
  expect(res.stderr).toContain("does not alter Microsoft terms");
  expect(res.calls.some((c) => c.startsWith("group create"))).toBe(false);
  expect(
    res.calls.some((c) => c.startsWith("staticwebapp create -n swa-example-prd -g rg-example-prd")),
  ).toBe(true);
});

test("mantém idempotência quando o Static Web App já existe", () => {
  const res = runProvision([...baseArgs, "--allow-devtest-risk", "--allow-existing-rg-region"], {
    MOCK_OFFER: "MSDN_2014-09-01",
    MOCK_SWA_EXISTS: "true",
  });
  expect(res.status).toBe(0);
  expect(res.calls.some((c) => c.startsWith("staticwebapp create"))).toBe(false);
});

test("recusa RG em região divergente em assinatura Pay-As-You-Go sem flag explícita", () => {
  const res = runProvision(baseArgs, {
    MOCK_OFFER: "PayAsYouGo_2014-09-01",
    MOCK_RG_LOCATION: "brazilsouth",
  });
  expect(res.status).toBe(1);
  expect(res.stderr).toContain("exists in another region");
});

test("provisiona normalmente em assinatura Pay-As-You-Go com RG na mesma região", () => {
  const res = runProvision(baseArgs, {
    MOCK_OFFER: "PayAsYouGo_2014-09-01",
    MOCK_RG_LOCATION: "eastus2",
    MOCK_SWA_EXISTS: "false",
  });
  expect(res.status).toBe(0);
  expect(
    res.calls.some((c) => c.startsWith("staticwebapp create -n swa-example-prd -g rg-example-prd")),
  ).toBe(true);
});

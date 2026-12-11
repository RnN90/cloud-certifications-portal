// Keeps the safety rules of docs/deployment-azure.md true as the workflows change.
import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";

const dir = new URL("../.github/workflows/", import.meta.url);
const workflows = readdirSync(dir).map((file) => readFileSync(new URL(file, dir), "utf8"));
const jobs = workflows.flatMap((text) =>
  text
    .slice(text.indexOf("\njobs:\n") + 7)
    .split(/^(?= {2}[\w-]+:\n)/m)
    .filter((job) => job.trim() !== ""),
);
const deployJobs = jobs.filter((job) => job.includes("${{ secrets."));

test("no workflow gives untrusted code elevated privileges", () => {
  for (const text of workflows) {
    expect(text).not.toMatch(/^\s*(pull_request_target|workflow_run):/m);
    expect(text).toMatch(/^permissions:( \{\}|\n {2}contents: read\n\n)/m);
  }
});

test("every action is pinned to a commit", () => {
  const uses = workflows.flatMap((text) => text.match(/uses: .+/g) ?? []);
  expect(uses.length).toBeGreaterThan(0);
  expect(uses.filter((line) => !/@[0-9a-f]{40} # v/.test(line))).toEqual([]);
});

test("jobs with the deployment token are off by default and run no repository code", () => {
  expect(deployJobs).toHaveLength(3);
  for (const job of deployJobs) {
    expect(job).toContain("vars.AZURE_DEPLOY_ENABLED == 'true' &&");
    expect(job).toMatch(/environment:/);
    expect(job).not.toContain("actions/checkout");
  }
});

test("production publishes the artifact tested in the same run, only from main", () => {
  const production = deployJobs.find((job) => job.startsWith("  production:"));
  expect(production).toContain("needs: quality");
  expect(production).toContain("github.event_name == 'push' &&");
  expect(production).toContain("github.ref == 'refs/heads/main'");
  expect(production).toContain("artifact-ids: ${{ needs.quality.outputs.artifact-id }}");
  expect(production).toContain("skip_app_build: true");
});

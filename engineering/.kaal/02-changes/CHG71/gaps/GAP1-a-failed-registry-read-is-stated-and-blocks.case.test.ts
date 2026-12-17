/*---
id: TC763
guid: 19a96bf3-8263-4e36-b3bc-2f8de026a369
verifies: [a7224935-0efe-4ef4-9731-4f6dffff595c]
---*/
// Change Case of CHG71: it dies with the Change. It runs the real preflight step of the source workflow (engineering/13-source/github/workflows/kaal-publishing.yml) in a fixture with a fake HOSTS reader; nothing of the repository is changed and nothing reaches a registry.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const y = readFileSync(new URL("../../../../13-source/github/workflows/kaal-publishing.yml", import.meta.url), "utf8");
const lines = y.split("\n");
// The script of the first `run: |` block after the step with the given id, with its indentation removed.
const stepScript = (stepId: string) => {
  const k = lines.findIndex((l) => l === "        id: " + stepId);
  assert.ok(k >= 0, "the step " + stepId + " is found");
  const i = lines.findIndex((l, x) => x > k && /^ {8}run: \|\s*$/.test(l));
  const out: string[] = [];
  for (const l of lines.slice(i + 1)) { if (l.trim() !== "" && !/^ {10}/.test(l)) break; out.push(l.slice(10)); }
  return out.join("\n");
};
// A test run inside this test must not inherit the context of the outer runner.
const cleanEnv = () => { const e = { ...process.env }; delete e.NODE_TEST_CONTEXT; return e; };

// The fake HOSTS: viewPackage does what `reader` says. The step reaches it through packages/kaal-packages, as in CI.
const preflight = (reader: string) => {
  const dir = mkdtempSync(join(tmpdir(), "chg71-"));
  const put = (p: string, c: string) => { mkdirSync(join(dir, p, ".."), { recursive: true }); writeFileSync(join(dir, p), c); };
  put("engineering/.kaal/config/publishing.json", JSON.stringify({ registry: "https://registry.npmjs.org/", prereleaseDistTag: "next", github: { repository: "Kai-Hacks-AI/KAAL" } }));
  put("packages/kaal-x/package.json", JSON.stringify({ name: "@kaihacksai/kaal-x", version: "0.0.1-rc.1" }));
  put("authorization.json", JSON.stringify({ name: "@kaihacksai/kaal-x", version: "0.0.1-rc.1", distTag: "next", registry: "https://registry.npmjs.org/" }));
  const m = "packages/kaal-packages/node_modules/@kaihacksai/kaal-hosts/";
  put(m + "package.json", JSON.stringify({ name: "@kaihacksai/kaal-hosts", type: "module", main: "index.js", exports: "./index.js" }));
  put(m + "index.js", "export const viewPackage = async () => { " + reader + " };\n");
  const r = spawnSync("bash", ["-c", stepScript("preflight")], { cwd: dir, encoding: "utf8", env: { ...cleanEnv(), MODE: "stage", PACKAGE: "packages/kaal-x", AUTHORIZATION: "authorization.json", GITHUB_ACTOR: "kai", GUARD_PASSED: "1", DECISION: "{}", GITHUB_OUTPUT: join(dir, "out"), GITHUB_STEP_SUMMARY: join(dir, "sum"), RUNNER_TEMP: dir } });
  const read = (f: string) => (existsSync(join(dir, f)) ? readFileSync(join(dir, f), "utf8") : "");
  let facts: any = null; try { facts = JSON.parse(read("facts.json")); } catch { /* none */ }
  return { code: r.status, facts, summary: read("sum"), observation: existsSync(join(dir, "registry.json")), text: r.stdout + r.stderr };
};

test("GAP1: a reader that fails with a status is stated with that status, blocks staging and leaves no observation", () => {
  const r = preflight("process.exit(7);");
  assert.equal(r.code, 1, r.text);
  assert.equal(r.facts?.packageExists?.outcome, "UNKNOWN");
  assert.match(r.facts?.packageExists?.reason ?? "", /the registry reader exited 7/, "the fact names the failed reader and its status");
  assert.match(r.summary, /the registry reader exited 7/, "the job summary says it too");
  assert.equal(r.observation, false, "no observation file is left to be read as evidence");
});

test("GAP1: a reader that throws is stated as failed and blocks staging", () => {
  const r = preflight("throw new Error('boom');");
  assert.equal(r.code, 1, r.text);
  assert.match(r.facts?.versionNotPublished?.reason ?? "", /the registry reader exited [1-9]/);
});

test("GAP1: a reader that cannot read the registry (not PASS) is UNKNOWN and blocks, as today", () => {
  const r = preflight("return { outcome: 'UNKNOWN', diagnostics: [{ message: 'offline' }] };");
  assert.equal(r.code, 1, r.text);
  assert.equal(r.facts?.packageExists?.outcome, "UNKNOWN");
});

test("GAP1: a reader that works is read as before, the facts are PASS and the step passes", () => {
  const r = preflight("return { outcome: 'PASS', detail: { exists: true, versions: [{ version: '0.0.0-stage' }], distTags: { next: '0.0.0-stage' } } };");
  assert.equal(r.code, 0, r.text);
  for (const f of ["packageExists", "versionNotPublished", "registryAndDistTag", "workflowOperational"]) assert.equal(r.facts?.[f]?.outcome, "PASS", f);
  assert.doesNotMatch(r.summary, /registry reader exited/);
});

test("GAP1: no line ends a runner or a statement of the workflow with || true; every || true ends a jq extraction", () => {
  const bad = lines.filter((l) => l.includes("|| true") && !/\bjq\b/.test(l));
  assert.deepEqual(bad.map((l) => l.trim().slice(0, 80)), []);
});

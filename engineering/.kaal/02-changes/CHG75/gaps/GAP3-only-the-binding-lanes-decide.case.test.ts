/*---
id: TC772
guid: 3085ffe8-6001-4b1e-a097-90d5741fa5c1
verifies: [434be0e2-9a82-47c3-bbca-ee357fc2890d]
---*/
// Change Case of CHG75: it dies with the Change. It runs the aggregate step of the source kaal-hosts.yml with the real derive-verdict.sh and fake lane results.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const text = readFileSync(new URL("../../../../13-source/github/workflows/kaal-hosts.yml", import.meta.url).pathname, "utf8");
const helper = new URL("../../../../13-source/github/scripts/derive-verdict.sh", import.meta.url).pathname;
const cleanEnv = () => { const e = { ...process.env }; delete e.NODE_TEST_CONTEXT; return e; };

// The run scripts of the steps of the aggregate job (the lane table, then the call of the helper), with the expressions of GitHub replaced by the values of the fake run.
const outcomeOf = (result: string): string => (result === "success" ? "PASS" : result === "failure" ? "FAIL" : "");
const script = (res: { proto: string; latest: string }): string => {
  const i = text.indexOf("name: verify hosts\n"); assert.ok(i >= 0, "the aggregate row exists"); assert.ok(text.indexOf("derive-verdict.sh", i) >= 0, "the aggregate calls the shared helper");
  const j = text.indexOf("\n  open-hosts-changes:", i); const job = text.slice(i, j < 0 ? undefined : j);
  const bodies: string[] = []; const re = /^ {8}run: \|\n((?: {10}.*\n?|\n)+)/gm; let m: RegExpExecArray | null;
  while ((m = re.exec(job))) bodies.push(m[1].split("\n").map((l) => l.replace(/^ {10}/, "")).join("\n"));
  assert.ok(bodies.length >= 2, "the aggregate writes its table in one step and calls the helper in the last");
  return bodies.join("\n")
    .replace(/\.github\/scripts\/derive-verdict\.sh/g, helper)
    .replace(/\$\{\{ *needs\.verify-hosts-proto\.result *\}\}/g, res.proto).replace(/\$\{\{ *needs\.verify-hosts-latest\.result *\}\}/g, res.latest)
    // CHG75 amendment 2: each lane's own outcome, the one that matches its fake result (success is PASS, failure is FAIL, a lane that did not run has none).
    .replace(/\$\{\{ *needs\.verify-hosts-proto\.outputs\.outcome *\}\}/g, outcomeOf(res.proto)).replace(/\$\{\{ *needs\.verify-hosts-latest\.outputs\.outcome *\}\}/g, outcomeOf(res.latest));
};
const aggregate = (binding: string, lanes: string, res: { proto: string; latest: string }) => {
  const d = mkdtempSync(join(tmpdir(), "chg75-")); const sum = join(d, "sum"); writeFileSync(sum, "");
  const r = spawnSync("bash", ["-e", "-c", script(res)], { cwd: d, encoding: "utf8", env: { ...cleanEnv(), BINDING: binding, LANES: lanes, KAAL_HOSTS_LANES: lanes, GITHUB_STEP_SUMMARY: sum, RUNNER_TEMP: d } });
  return { code: r.status, out: r.stdout + r.stderr, summary: readFileSync(sum, "utf8") };
};

test("GAP3: only the binding lanes decide, an empty binding is proto, and the summary names every lane", () => {
  assert.equal(aggregate("proto", "proto", { proto: "success", latest: "skipped" }).code, 0, "the bound lane succeeded: PASS");
  assert.equal(aggregate("proto", "proto", { proto: "failure", latest: "success" }).code, 1, "the bound lane failed: FAIL");
  assert.equal(aggregate("proto", "latest", { proto: "skipped", latest: "success" }).code, 2, "the bound lane was skipped: UNKNOWN, never PASS");
  assert.equal(aggregate("proto", "proto,latest", { proto: "success", latest: "failure" }).code, 0, "an advisory lane that failed never changes the verdict");
  assert.equal(aggregate("", "proto", { proto: "success", latest: "skipped" }).code, 0, "an empty binding means proto");
  assert.equal(aggregate("", "proto", { proto: "failure", latest: "success" }).code, 1, "and it is still proto");
  const s = aggregate("proto", "proto", { proto: "success", latest: "skipped" }).summary;
  assert.match(s, /proto/); assert.match(s, /latest/); assert.match(s, /skipped/); assert.match(s, /KAAL_HOSTS_LANES/, "the flag that decided is named");
});

test("GAP3: a latest lane without an artifact is UNKNOWN and says so", () => {
  const i = text.indexOf("name: verify hosts (latest)"); assert.ok(i >= 0, "the latest lane exists");
  const job = text.slice(i, text.indexOf("\n  verify-hosts:", i) > 0 ? text.indexOf("\n  verify-hosts:", i) : undefined);
  assert.match(job, /dist-tag|dist-tags/, "it reads the latest dist-tag");
  assert.match(job, /UNKNOWN/, "a missing artifact is UNKNOWN");
});

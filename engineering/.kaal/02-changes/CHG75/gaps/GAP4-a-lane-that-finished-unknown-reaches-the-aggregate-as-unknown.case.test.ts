/*---
id: TC790
guid: 2324721d-66cc-46ed-8ca5-914db8b279c4
verifies: [0a5fa3e9-11b3-43c9-afe8-90ea1defa3b0]
---*/
// Change Case of CHG75: it dies with the Change. It runs the deciding step of each lane of the source kaal-hosts.yml (or the copy KAAL_WORKFLOW_UNDER_TEST names) with a fake npm, and the aggregate's steps with the real derive-verdict.sh.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const source = new URL("../../../../13-source/github/workflows/kaal-hosts.yml", import.meta.url).pathname;
const text = readFileSync(process.env.KAAL_WORKFLOW_UNDER_TEST ?? source, "utf8");
const helper = new URL("../../../../13-source/github/scripts/derive-verdict.sh", import.meta.url).pathname;
const cleanEnv = () => { const e = { ...process.env }; delete e.NODE_TEST_CONTEXT; return e; };

const jobOf = (name: string): string => {
  const i = text.indexOf("    name: " + name + "\n"); assert.ok(i >= 0, "the job " + name + " exists");
  const start = text.lastIndexOf("\n  ", i - 1); const next = text.slice(i).search(/\n  [a-z][A-Za-z0-9_-]*:\n/);
  return text.slice(start, next < 0 ? undefined : i + next);
};
const runOf = (job: string, id: string): string => {
  const k = job.indexOf("id: " + id + "\n"); assert.ok(k >= 0, "the step " + id + " exists");
  const m = /^ {8}run: \|\n((?: {10}.*\n?|\n)+)/m.exec(job.slice(k)); assert.ok(m, "the step " + id + " has a script");
  return m[1].split("\n").map((l) => l.replace(/^ {10}/, "")).join("\n");
};
// A fake npm and npx: `npm view` answers with FAKE_VERSION (or fails), `npm run` prints FAKE_TAP and exits FAKE_RC, `npx` exits FAKE_SELF.
const sandbox = () => {
  const d = mkdtempSync(join(tmpdir(), "chg75-")); mkdirSync(join(d, "bin"));
  writeFileSync(join(d, "bin/npm"), '#!/usr/bin/env bash\ncase "$1" in view) [ -n "$FAKE_VERSION" ] && echo "$FAKE_VERSION" || exit 1 ;; run) printf "%b" "$FAKE_TAP"; exit "${FAKE_RC:-0}" ;; *) exit 0 ;; esac\n');
  writeFileSync(join(d, "bin/npx"), '#!/usr/bin/env bash\nexit "${FAKE_SELF:-0}"\n');
  for (const f of ["npm", "npx"]) chmodSync(join(d, "bin", f), 0o755);
  return d;
};
const decide = (job: string, id: string, env: Record<string, string>) => {
  const d = sandbox(); const out = join(d, "out"); writeFileSync(out, ""); writeFileSync(join(d, "sum"), "");
  const r = spawnSync("bash", ["-e", "-c", runOf(job, id)], { cwd: d, encoding: "utf8", env: { ...cleanEnv(), PATH: join(d, "bin") + ":" + process.env.PATH, GITHUB_OUTPUT: out, GITHUB_STEP_SUMMARY: join(d, "sum"), RUNNER_TEMP: d, ...env } });
  const outcome = (readFileSync(out, "utf8").match(/^outcome=(.*)$/m) ?? [])[1];
  return { code: r.status, outcome };
};
const tap = (tests: number, pass: number, fail = 0) => `# tests ${tests}\n# pass ${pass}\n# fail ${fail}\n# cancelled 0\n# skipped 0\n# todo 0\n`;

test("GAP4: the latest lane writes its outcome before it exits non-zero: no dist-tag is UNKNOWN, a self test exiting 1 is FAIL, 2 UNKNOWN, 3 ERROR, 0 PASS", () => {
  const job = jobOf("verify hosts (latest)");
  assert.match(job, /^ {4}outputs:\n(?: {6}.*\n)*? {6}outcome: \$\{\{ steps\.self\.outputs\.outcome \}\}/m, "the lane exports its outcome from the deciding step");
  const cases: Array<[string, Record<string, string>, number, string]> = [
    ["no latest dist-tag", { FAKE_VERSION: "" }, 1, "UNKNOWN"],
    ["a self test that passes", { FAKE_VERSION: "0.0.1", FAKE_SELF: "0" }, 0, "PASS"],
    ["a self test that fails", { FAKE_VERSION: "0.0.1", FAKE_SELF: "1" }, 1, "FAIL"],
    ["a self test that is UNKNOWN", { FAKE_VERSION: "0.0.1", FAKE_SELF: "2" }, 1, "UNKNOWN"],
    ["a self test that errors", { FAKE_VERSION: "0.0.1", FAKE_SELF: "3" }, 1, "ERROR"],
  ];
  for (const [what, env, code, outcome] of cases) { const r = decide(job, "self", env); assert.equal(r.outcome, outcome, what + ": the outcome"); assert.equal(r.code, code, what + ": the exit status"); }
});

test("GAP4: the proto lane writes the outcome it derives from its own test summary before it exits", () => {
  const job = jobOf("verify hosts (proto)");
  assert.match(job, /^ {4}outputs:\n(?: {6}.*\n)*? {6}outcome: \$\{\{ steps\.test\.outputs\.outcome \}\}/m, "the lane exports its outcome from the deciding step");
  const cases: Array<[string, Record<string, string>, number, string]> = [
    ["a complete passing run", { FAKE_TAP: tap(5, 5), FAKE_RC: "0" }, 0, "PASS"],
    ["a run with a failing test", { FAKE_TAP: tap(5, 4, 1), FAKE_RC: "1" }, 1, "FAIL"],
    ["a run with no tests", { FAKE_TAP: tap(0, 0), FAKE_RC: "0" }, 1, "UNKNOWN"],
    ["a run that did not complete", { FAKE_TAP: "", FAKE_RC: "7" }, 1, "ERROR"],
  ];
  for (const [what, env, code, outcome] of cases) { const r = decide(job, "test", env); assert.equal(r.outcome, outcome, what + ": the outcome"); assert.equal(r.code, code, what + ": the exit status"); }
});

// The last step of the aggregate, with the expressions of GitHub replaced by the values of the fake run.
const aggregate = (binding: string, proto: [string, string], latest: [string, string]) => {
  const i = text.indexOf("name: verify hosts\n"); assert.ok(i >= 0, "the aggregate row exists");
  const j = text.indexOf("\n  open-hosts-changes:", i); const job = text.slice(i, j < 0 ? undefined : j);
  const bodies: string[] = []; const re = /^ {8}run: \|\n((?: {10}.*\n?|\n)+)/gm; let m: RegExpExecArray | null;
  while ((m = re.exec(job))) bodies.push(m[1].split("\n").map((l) => l.replace(/^ {10}/, "")).join("\n"));
  const script = bodies[bodies.length - 1].replace(/\.github\/scripts\/derive-verdict\.sh/g, helper)
    .replace(/\$\{\{ *needs\.verify-hosts-proto\.result *\}\}/g, proto[0]).replace(/\$\{\{ *needs\.verify-hosts-latest\.result *\}\}/g, latest[0])
    .replace(/\$\{\{ *needs\.verify-hosts-proto\.outputs\.outcome *\}\}/g, proto[1]).replace(/\$\{\{ *needs\.verify-hosts-latest\.outputs\.outcome *\}\}/g, latest[1]);
  assert.doesNotMatch(script, /\$\{\{/, "every expression of the call was given a value");
  const d = sandbox(); return spawnSync("bash", ["-e", "-c", script], { cwd: d, encoding: "utf8", env: { ...cleanEnv(), BINDING: binding } }).status;
};

test("GAP4: the aggregate passes each lane its own outcome: a bound lane that finished UNKNOWN or ERROR gives UNKNOWN, FAIL gives FAIL, an empty outcome gives UNKNOWN", () => {
  assert.equal(aggregate("proto,latest", ["success", "PASS"], ["failure", "UNKNOWN"]), 2, "latest finished UNKNOWN: UNKNOWN, not FAIL");
  assert.equal(aggregate("proto,latest", ["success", "PASS"], ["failure", "ERROR"]), 2, "latest errored: UNKNOWN");
  assert.equal(aggregate("proto,latest", ["success", "PASS"], ["failure", "FAIL"]), 1, "latest failed: FAIL");
  assert.equal(aggregate("proto", ["failure", "UNKNOWN"], ["skipped", ""]), 2, "proto finished UNKNOWN: UNKNOWN");
  assert.equal(aggregate("proto", ["failure", "FAIL"], ["skipped", ""]), 1, "proto failed: FAIL");
  assert.equal(aggregate("proto", ["failure", ""], ["skipped", ""]), 2, "a failure with no outcome is UNKNOWN, not FAIL");
  assert.equal(aggregate("proto", ["cancelled", ""], ["skipped", ""]), 2, "a cancelled lane without evidence is UNKNOWN");
  assert.equal(aggregate("proto", ["success", "PASS"], ["failure", "FAIL"]), 0, "an advisory lane never changes the verdict");
  assert.equal(aggregate("proto", ["success", "PASS"], ["skipped", ""]), 0, "the bound lane passed: PASS");
});

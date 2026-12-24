/*---
id: TC764
guid: 631a0368-1244-4238-ae16-8cd096f63b48
verifies: [e3d0adfd-a18d-4489-99dd-5e36520b5ae7]
---*/
// Change Case of CHG71: it dies with the Change. It runs the real stage block of the source workflow (between `# stage-begin` and `# stage-end`) against a fake PACKAGES tool; nothing of the repository is changed and nothing reaches a registry. The enduring coverage of the stage and the confirm paths is TC734 and the Cases of CHG30 and CHG36.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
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

  // CHG77: the region now holds the stage-inputs block, which TC783, TC786 and TC789 judge; this Case judges Ship's call, so the block is replaced by the arguments it would build.
  const withoutInputs = (s: string) => { const a = s.indexOf('# stage-inputs-begin'), b = s.indexOf('# stage-inputs-end'); assert.ok(a >= 0 && b > a, 'the stage-inputs block is found'); return s.slice(0, a) + 'SHIP_ARGS=(--repository packages/kaal-x --remote https://github.com/Kai-Hacks-AI/KAAL.git --tag-protection obs.json)\n' + s.slice(s.indexOf('\n', b) + 1); };
const cut = (begin: string, end: string) => {
  const a = y.indexOf(begin), b = y.indexOf(end);
  assert.ok(a >= 0 && b > a, begin + " block is found");
  return y.slice(y.indexOf("\n", a) + 1, b).split("\n").map((l) => l.replace(/^ {10}/, "")).join("\n");
};
// The fake PACKAGES tool answers `ship` with a status and a stdout.
const stage = (status: number, stdout: string) => {
  const dir = mkdtempSync(join(tmpdir(), "chg71-"));
  const put = (p: string, c: string) => { mkdirSync(join(dir, p, ".."), { recursive: true }); writeFileSync(join(dir, p), c); };
  put(".github/scripts/packages-tool.sh", "cat <<'JSON'\n" + stdout + "\nJSON\nexit " + status + "\n");
  put("kaal-publishing-handoff/pack.json", JSON.stringify({ name: "@kaihacksai/kaal-x", version: "0.0.1-rc.1", tarballIntegrity: "sha512-x" }));
  put("kaal-publishing-handoff/authorization.json", "{}");
  const script = "set -uo pipefail\nexport REGISTRY=https://registry.npmjs.org/ HANDOFF=kaal-publishing-handoff RELEASE_OUT=kaal-publishing-release DIST_TAG=next PACK_JSON=pack.json RELEASE_FOLDER=r\nmkdir -p kaal-publishing-release\n" + withoutInputs(cut("# stage-begin", "# stage-end"));
  const r = spawnSync("bash", ["-c", script], { cwd: dir, encoding: "utf8", env: { ...cleanEnv(), RUNNER_TEMP: dir, GITHUB_OUTPUT: join(dir, "out"), GITHUB_STEP_SUMMARY: join(dir, "sum") } });
  return { code: r.status, text: r.stdout + r.stderr };
};

test("GAP2: Ship answering PASS with status 0 is the only way the stage step passes", () => {
  const r = stage(0, '{"outcome":"PASS","detail":{}}');
  assert.equal(r.code, 0, r.text);
});

test("GAP2: a failing status fails the step even when the answer says PASS", () => {
  assert.notEqual(stage(1, '{"outcome":"PASS","detail":{}}').code, 0);
});

test("GAP2: an answer that is FAIL, UNKNOWN or ERROR fails the step even with status 0", () => {
  for (const o of ["FAIL", "UNKNOWN", "ERROR"]) assert.notEqual(stage(0, '{"outcome":"' + o + '","detail":{"report":"refused"}}').code, 0, o);
});

test("GAP2: an answer that cannot be read, or a tool that wrote nothing and failed, is never a pass", () => {
  assert.notEqual(stage(0, "not json").code, 0);
  assert.notEqual(stage(3, "").code, 0);
});

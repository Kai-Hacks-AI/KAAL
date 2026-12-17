/*---
id: TC768
guid: 9a63d2a3-ad98-4a38-a071-e39ead5643eb
verifies: [82d3dc3d-2690-460f-8aef-9840ffbc1592]
---*/
// Change Case of CHG73: it dies with the Change. It extracts the identify step of the source kaal-hosts.yml, runs it on a fixture delivery with a fixture main, and reads its outputs.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const wfs = new URL("../../../../13-source/github/workflows/", import.meta.url).pathname;
const cfg = new URL("../../../../13-source/github/config/", import.meta.url).pathname;
const impact = new URL("../../../../../.github/scripts/impact.sh", import.meta.url).pathname;
const cleanEnv = () => { const e = { ...process.env }; delete e.NODE_TEST_CONTEXT; return e; };
const sh = (cwd: string, ...a: string[]) => { const r = spawnSync("git", a, { cwd, encoding: "utf8", env: { ...cleanEnv(), GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t" } }); assert.equal(r.status, 0, a.join(" ") + ": " + r.stderr); };

// The run script of the step with id `identify` in the identify job.
const identifyScript = (): string => {
  const t = readFileSync(wfs + "kaal-hosts.yml", "utf8");
  const i = t.indexOf("id: identify"); assert.ok(i >= 0, "an identify step exists");
  const j = t.indexOf("run: |\n", i); const lines = t.slice(j + 7).split("\n"); const out: string[] = [];
  for (const l of lines) { if (l.length > 0 && !l.startsWith("          ")) break; out.push(l.replace(/^ {10}/, "")); }
  return out.join("\n");
};

const delivery = (path: string, conf: string) => {
  const d = mkdtempSync(join(tmpdir(), "chg73-"));
  sh(d, "init", "-q", "-b", "main"); writeFileSync(join(d, "a.txt"), "a\n"); sh(d, "add", "."); sh(d, "commit", "-q", "-m", "base");
  mkdirSync(join(d, path.split("/").slice(0, -1).join("/") || "."), { recursive: true }); writeFileSync(join(d, path), "x\n"); sh(d, "add", "."); sh(d, "commit", "-q", "-m", "change");
  // The fixture main: the confs and the impact script, read from main-checkout and never from the delivery.
  mkdirSync(join(d, "main-checkout/.github/scripts"), { recursive: true }); mkdirSync(join(d, "main-checkout/.github/.kaal/config"), { recursive: true });
  copyFileSync(impact, join(d, "main-checkout/.github/scripts/impact.sh"));
  writeFileSync(join(d, "main-checkout/.github/.kaal/config/hosts.conf"), conf);
  return d;
};
const run = (d: string) => {
  const out = join(d, "..", "out-" + Math.random().toString(36).slice(2)); const sum = out + ".md"; writeFileSync(out, ""); writeFileSync(sum, "");
  const r = spawnSync("bash", ["-c", identifyScript()], { cwd: d, encoding: "utf8", env: { ...cleanEnv(), RUNNER_TEMP: d, GITHUB_OUTPUT: out, GITHUB_STEP_SUMMARY: sum, EVENT_NAME: "pull_request", BASE_SHA: "", SUBMITTED_SHA: "" } });
  const o = Object.fromEntries(readFileSync(out, "utf8").split("\n").filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
  return { code: r.status, out: o, summary: readFileSync(sum, "utf8"), err: r.stderr };
};

test("GAP2: identify hosts impact decides from the conf of main and states changed, files and rows in data and in a summary", () => {
  assert.ok(existsSync(cfg + "hosts.github.conf"), "the conf source exists");
  const conf = readFileSync(cfg + "hosts.github.conf", "utf8");
  const hit = run(delivery(".github/workflows/kaal-hosts.yml", conf));
  assert.equal(hit.code, 0, hit.err);
  assert.equal(hit.out.changed, "true");
  const dec = JSON.parse(hit.out.decision);
  assert.equal(dec.changed, true); assert.ok(dec.files.includes(".github/workflows/kaal-hosts.yml"));
  const rows = dec.rows.map((r: any) => r.name);
  for (const n of ["identify hosts impact", "open hosts releases", "open hosts changes", "prepare hosts", "verify hosts standard"]) assert.ok(rows.includes(n), "row " + n);
  assert.match(hit.summary, /identify hosts impact/); assert.match(hit.summary, /\| row \| runs \| why \|/);
  const miss = run(delivery("README.md", conf));
  assert.equal(miss.code, 0, miss.err); assert.equal(miss.out.changed, "false");
  const bad = run(delivery(".github/workflows/kaal-hosts.yml", "this is not a conf\n"));
  assert.notEqual(bad.code, 0, "a conf that cannot be read is UNKNOWN and fails the step");
});

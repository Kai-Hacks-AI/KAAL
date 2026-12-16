/*---
id: TC758
guid: 274ec0bb-cd9c-4139-8f56-b6fd9e194e7a
verifies: [4fab1572-c693-49b8-bc14-8baf42861389]
---*/
// Change Test Case of CHG70: it dies with the Change. It runs the real step of the source workflow (engineering/13-source/github/workflows/kaal-engineering.yml) in a fixture; nothing of the repository is changed.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

const repo = new URL("../../../../../", import.meta.url).pathname.replace(/\/$/, "");
const src = existsSync(join(repo, "engineering/13-source/github/workflows/kaal-engineering.yml")) ? readFileSync(join(repo, "engineering/13-source/github/workflows/kaal-engineering.yml"), "utf8") : "";
const lines = src.split("\n");
// The text of one job of the source workflow, and the script of the first `run: |` step with the given id (or the first one).
const jobText = (id: string) => { const i = lines.findIndex((l) => l === "  " + id + ":"); if (i < 0) return ""; let j = i + 1; while (j < lines.length && !/^  [A-Za-z0-9-]+:\s*$/.test(lines[j])) j++; return lines.slice(i, j).join("\n"); };
const script = (job: string, stepId: string) => { const r = jobText(job).split("\n"); const k = r.findIndex((l) => l === "        id: " + stepId); if (k < 0) return ""; const i = r.findIndex((l, x) => x > k && /^ {8}run: \|\s*$/.test(l)); if (i < 0) return ""; const out: string[] = []; for (const l of r.slice(i + 1)) { if (l.trim() !== "" && !/^ {10}/.test(l)) break; out.push(l.slice(10)); } return out.join("\n"); };
// A test run inside this test must not inherit the context of the outer runner, or it prints no TAP.
const cleanEnv = () => { const e = { ...process.env }; delete e.NODE_TEST_CONTEXT; return e; };
const put = (d: string, p: string, c: string) => { mkdirSync(join(d, dirname(p)), { recursive: true }); writeFileSync(join(d, p), c); };
const git = (cwd: string, ...a: string[]) => spawnSync("git", ["-c", "user.email=t@example.org", "-c", "user.name=t", ...a], { cwd, encoding: "utf8" });
type Spec = { cases: { id: string; dir: "std" | "defects"; pass: boolean; verifies?: string[] }[]; defects: { id: string; guid: string; affects?: string[] }[]; gaps?: { change: string; targets: string[] }[] };
const conf = "standard = std\ndefects = defects\nchange = changes\n";
const caseText = (c: Spec["cases"][number]) => "/*---\nid: " + c.id + "\nguid: guid-" + c.id + "\nverifies: [" + (c.verifies ?? []).join(", ") + "]\n---*/\nimport assert from 'node:assert/strict';\nimport { test } from 'node:test';\ntest('" + c.id + "', () => { assert.equal(" + (c.pass ? "1, 1" : "1, 2") + "); });\n";
const tree = (d: string, s: Spec) => {
  put(d, "engineering/.kaal/config/engineering.conf", conf);
  mkdirSync(join(d, "std"), { recursive: true }); mkdirSync(join(d, "defects"), { recursive: true }); mkdirSync(join(d, "changes"), { recursive: true });
  for (const c of s.cases) put(d, c.dir + "/" + c.id + ".test.ts", caseText(c));
  for (const x of s.defects) put(d, "defects/" + x.id + "-x.md", "---\nid: " + x.id + "\nguid: " + x.guid + "\n" + (x.affects ? "affects: [" + x.affects.join(", ") + "]\n" : "") + "---\n\n# " + x.id + "\n");
  for (const g of s.gaps ?? []) put(d, "changes/" + g.change + "/gaps/GAP1-x.md", "---\nid: GAP1\nguid: gap-" + g.change + "\ntargets: [" + g.targets.join(", ") + "]\n---\n");
};
// head is the delivery (the working directory), base is main (the checkout `main-checkout`).
const run = (job: string, stepId: string, head: Spec, base: Spec = head) => {
  const d = mkdtempSync(join(tmpdir(), "chg70-"));
  tree(d, head); tree(join(d, "main-checkout"), base);
  for (const p of [d, join(d, "main-checkout")]) { git(p, "init", "-q"); git(p, "add", "-A"); git(p, "commit", "-q", "-m", "x"); }
  const s = script(job, stepId);
  const r = spawnSync("bash", ["-c", s], { cwd: d, encoding: "utf8", env: { ...cleanEnv(), GITHUB_OUTPUT: join(d, "out"), GITHUB_STEP_SUMMARY: join(d, "sum"), RUNNER_TEMP: d } });
  const out = existsSync(join(d, "out")) ? readFileSync(join(d, "out"), "utf8") : "";
  const line = out.split("\n").find((l) => l.startsWith("result=")) ?? "";
  let result: any = null; try { result = JSON.parse(line.slice("result=".length)); } catch { /* none */ }
  return { script: s, code: r.status, result, summary: existsSync(join(d, "sum")) ? readFileSync(join(d, "sum"), "utf8") : "", stderr: r.stderr };
};
const STD = ["observe-engineering-standard", "verify"] as const;
const D1 = "d1-guid";

const ok = (id: string, dir: "std" | "defects" = "std") => ({ id, dir, pass: true });
const red = (id: string, dir: "std" | "defects" = "std", verifies: string[] = []) => ({ id, dir, pass: false, verifies });
test("a red Case on an open defect is known: the row is PASS and reports it", () => {
  const r = run(...STD, { cases: [ok("T1"), red("T2", "defects", [D1])], defects: [{ id: "D1", guid: D1 }] });
  assert.ok(r.result, "a result is written: " + r.stderr); assert.equal(r.result.outcome, "PASS", JSON.stringify(r.result) + r.stderr); assert.equal(r.code, 0, r.stderr);
  assert.ok(r.result.known?.some((k: any) => k.case === "T2"), "the known red is reported");
});
test("a green Case on an open defect fails the row until the defect is closed", () => {
  const r = run(...STD, { cases: [ok("T1"), ok("T2", "defects")].map((c, i) => i === 1 ? { ...c, verifies: [D1] } : c), defects: [{ id: "D1", guid: D1 }] });
  assert.ok(r.result, "a result is written"); assert.equal(r.result.outcome, "FAIL");
  assert.ok(r.result.mismatches?.some((m: any) => m.kind === "green-on-open-defect" && m.case === "T2"));
});
test("a red Case that no open defect lists fails the row", () => {
  const r = run(...STD, { cases: [ok("T1"), red("T3")], defects: [{ id: "D1", guid: D1 }] });
  assert.ok(r.result, "a result is written"); assert.equal(r.result.outcome, "FAIL");
  assert.ok(r.result.mismatches?.some((m: any) => m.kind === "unlisted-red" && m.case === "T3"));
});
test("when all Cases are green and no defect is open the row is PASS", () => {
  const r = run(...STD, { cases: [ok("T1"), ok("T2")], defects: [] });
  assert.ok(r.result, "a result is written"); assert.equal(r.result.outcome, "PASS"); assert.deepEqual(r.result.known ?? [], []);
});
test("the known list is derived: the script names no Case id and no defect id", () => {
  const s = script(...STD); assert.ok(s.length > 0, "the step exists"); assert.doesNotMatch(s, /\bTC\d+\b|\bD\d+\b/);
});
test("a missing defects folder or count is ERROR, never PASS", () => {
  const d = mkdtempSync(join(tmpdir(), "chg70-")); put(d, "main-checkout/engineering/.kaal/config/engineering.conf", "standard = std\n"); git(d, "init", "-q"); git(d, "commit", "-q", "--allow-empty", "-m", "x");
  const r = spawnSync("bash", ["-c", script(...STD)], { cwd: d, encoding: "utf8", env: { ...cleanEnv(), GITHUB_OUTPUT: join(d, "out"), GITHUB_STEP_SUMMARY: join(d, "sum"), RUNNER_TEMP: d } });
  assert.notEqual(r.status, 0, "the step fails when it cannot judge");
});

test("the suite of STD1: green Cases of the target plus the red defect Case is PASS with known defect, never an unqualified PASS", () => {
  const STD1 = "std1-guid";
  const r = run(...STD, { cases: [ { id: "T725", dir: "std", pass: true, verifies: [STD1] }, { id: "T46", dir: "std", pass: true, verifies: [STD1] }, { id: "D1case", dir: "defects", pass: false, verifies: [D1] } ], defects: [{ id: "D1", guid: D1, affects: [STD1] }] });
  assert.ok(r.result, "a result is written: " + r.stderr); assert.equal(r.result.outcome, "PASS"); assert.equal(r.code, 0, r.stderr);
  const s = r.result.suites?.find((x: any) => x.target === STD1); assert.ok(s, "the suite of the target is reported");
  assert.equal(s.outcome, "PASS with known defect"); assert.deepEqual(s.cases.map((c: any) => c.case).sort(), ["D1case", "T46", "T725"]); assert.deepEqual(r.result.qualified, ["D1"]);
  assert.match(r.summary, /PASS with known defect/); assert.deepEqual(r.result.mismatches ?? [], []);
});
test("a Case of the target that is red is a new violation outside the known defect: the suite FAILs", () => {
  const STD1 = "std1-guid";
  const r = run(...STD, { cases: [ { id: "T725", dir: "std", pass: false, verifies: [STD1] }, { id: "D1case", dir: "defects", pass: false, verifies: [D1] } ], defects: [{ id: "D1", guid: D1, affects: [STD1] }] });
  assert.equal(r.result?.outcome, "FAIL"); assert.equal(r.result?.suites?.find((x: any) => x.target === STD1)?.outcome, "FAIL");
  assert.ok(r.result?.mismatches?.some((m: any) => m.kind === "unlisted-red" && m.case === "T725"));
});
test("when D1 is closed (its record removed) the suite has no known defect, and a green suite is an unqualified PASS", () => {
  const STD1 = "std1-guid";
  const r = run(...STD, { cases: [{ id: "T725", dir: "std", pass: true, verifies: [STD1] }], defects: [] });
  assert.equal(r.result?.outcome, "PASS"); assert.ok(!(r.result?.qualified ?? []).length);
});

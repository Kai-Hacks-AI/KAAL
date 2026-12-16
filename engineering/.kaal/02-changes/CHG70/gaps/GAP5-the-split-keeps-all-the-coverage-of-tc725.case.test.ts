/*---
id: TC761
guid: e94ff744-84c3-4701-ab5b-868fcb57db94
verifies: [c68d0977-8fd8-417e-ad8b-25c08e27d3c7]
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

const scopeFile = join(repo, "engineering/13-source/github/workflows/judge-scope.ts");
const load = async () => (existsSync(scopeFile) ? await import(scopeFile) : null);
const result = { capabilities: [{ capability: "kaal-hosts", workflow: "FAIL" }, { capability: "kaal-boots", workflow: "FAIL" }], engineering: [{ workflow: "kaal-engineering.yml", verdict: "PASS" }] };
const f = (o: any) => ({ verdict: "FAIL", ...o });
test("every finding is in exactly one scope, and the strict scope is the default", async () => {
  const m = await load(); assert.ok(m, "judge-scope.ts exists");
  const findings = [f({ capability: "kaal-boots", rule: "workflow-missing" }), f({ capability: "kaal-boots", rule: "conf-missing" }), f({ workflow: "kaal-hosts.yml", item: 9 }), f({ workflow: "kaal-engineering.yml", rule: "workflow-drift" }), f({ workflow: "kaal-publishing.yml", item: 5, verdict: "UNKNOWN" }), f({ rule: "repository-level" }), f({ workflow: "kaal-newcap.yml", item: 3 })];
  const scopes = findings.map((x) => m.scopeOf(x, result));
  for (const s of scopes) assert.ok(s === "capability" || s === "engineering", "a scope is assigned: " + s);
  assert.deepEqual(scopes, ["capability", "capability", "capability", "engineering", "engineering", "engineering", "engineering"]);
});
test("the two Cases together fail on exactly what the old TC725 failed on, and a new violation outside D1 turns the Engineering Case red", async () => {
  const m = await load(); assert.ok(m, "judge-scope.ts exists");
  const all = [f({ capability: "kaal-boots", rule: "workflow-missing" }), f({ workflow: "kaal-hosts.yml", item: 2 })];
  assert.equal(m.verdictOf("capability", all, result), "FAIL"); assert.equal(m.verdictOf("engineering", all, result), "PASS");
  const withNew = [...all, f({ workflow: "kaal-publishing.yml", item: 7 })];
  assert.equal(m.verdictOf("engineering", withNew, result), "FAIL", "a violation in Engineering's own workflows is not hidden by D1");
  for (const set of [all, withNew, []]) { const old = set.some((x) => x.verdict !== "PASS") ? "FAIL" : "PASS"; const now = m.verdictOf("capability", set, result) === "FAIL" || m.verdictOf("engineering", set, result) === "FAIL" ? "FAIL" : "PASS"; assert.equal(now, old, "the pair judges as the old Case did"); }
});

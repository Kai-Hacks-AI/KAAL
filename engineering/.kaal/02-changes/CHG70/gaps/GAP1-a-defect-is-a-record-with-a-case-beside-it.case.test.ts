/*---
id: TC757
guid: 56126804-7890-45ec-a2f9-74e2308b7fea
verifies: [bbfbdbec-68b0-46c0-b154-5caf642f967b]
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

test("D1 is a record in 15-defects, with a Case beside it that verifies it, and the conf names the folder", () => {
  const dir = join(repo, "engineering/.kaal/15-defects"); assert.ok(existsSync(dir), "the folder exists");
  const rec = join(dir, "D1-live-workflows-violate-the-standard.md"); const cas = join(dir, "D1-live-workflows-violate-the-standard.case.test.ts");
  assert.ok(existsSync(rec), "the record D1 exists"); assert.ok(existsSync(cas), "the Case beside it exists");
  const guid = /^guid: (\S+)$/m.exec(readFileSync(rec, "utf8"))?.[1] ?? ""; assert.ok(guid, "D1 has a guid");
  assert.doesNotMatch(readFileSync(rec, "utf8"), /\bTC\d+\b|CHG\d+/, "a defect names no Case and no remedy Change");
  assert.match(readFileSync(rec, "utf8"), /^affects: \[5e0a19e5-6504-465a-8994-3b9291d03d45\]$/m, "D1 says which target it is a defect against: the workflow standard");
  assert.match(readFileSync(cas, "utf8"), new RegExp("^verifies: \\[[^\\]]*" + guid, "m"), "the Case verifies D1");
  assert.match(readFileSync(join(repo, "engineering/.kaal/config/engineering.conf"), "utf8"), /^defects *= *engineering\/\.kaal\/15-defects$/m);
});
test("TC725 keeps verifying the workflow standard and judges Engineering's own workflows; the D1 Case holds the rest", () => {
  const t = readFileSync(join(repo, "engineering/13-source/github/workflows/live.case.test.ts"), "utf8");
  assert.match(t, /^id: TC725$/m); assert.match(t, /verifies: \[5e0a19e5-6504-465a-8994-3b9291d03d45\]/); assert.match(t, /judge-scope/, "TC725 judges the Engineering scope of judge-scope.ts");
  assert.match(readFileSync(join(repo, "engineering/.kaal/15-defects/D1-live-workflows-violate-the-standard.case.test.ts"), "utf8"), /judge-scope/, "the D1 Case judges the capability scope");
});

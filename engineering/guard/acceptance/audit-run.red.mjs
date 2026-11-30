// Guard RED Cases (guard/T1932 and guard/T1933): `audit` walks every declaration below the root, reports each, finds
// drift loudly and writes nothing. RED until the DO. The Cases write a small repository with fixed judge modules.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

const { audit } = await import(new URL("../../../packages/kaal-guard/skills/kaal-guard/scripts/audit.mjs", import.meta.url).href);
const dirs = [];
after(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

const PASS = 'export const judge = () => ({ verdict: "PASS", route: "auto" });\n';
const FAIL = 'export const judge = () => ({ verdict: "FAIL", reason: "held for the test", next: "use the auto route" });\n';
/** A repository whose folders each declare `merge` with their own judge module (a string of source, or none). */
function repo(folders) {
  const dir = mkdtempSync(join(tmpdir(), "guard-audit-"));
  dirs.push(dir);
  mkdirSync(join(dir, ".git"));
  for (const [name, { json, judge }] of Object.entries(folders)) {
    mkdirSync(join(dir, name), { recursive: true });
    if (judge !== undefined) writeFileSync(join(dir, name, "judge.mjs"), judge);
    writeFileSync(join(dir, name, "guard.json"), json ?? JSON.stringify({ guards: [{ action: "merge", routes: ["auto"], judge: { module: "judge.mjs" } }] }));
  }
  return dir;
}
const run = (dir) => audit({ root: dir, facts: { complete: true }, surface: "ci" });

describe("guard/T1932: the audit walks everything and reports", () => {
  it("RED until the DO: every declaration is reported in one run, the exit is the worst answer, held ones are loud", async () => {
    const dir = repo({ a: { judge: PASS }, b: { judge: FAIL } });
    const before = JSON.stringify(readdirSync(dir, { recursive: true }).sort());
    const result = await run(dir);
    assert.equal(result.reports.length, 2);
    assert.deepEqual(result.reports.map((r) => r.answer).sort(), ["allowed", "held"]);
    assert.equal(result.exit, 1);
    assert.match(result.text, /::error title=Guard held::[^\n]*\bb\b/);
    assert.equal(JSON.stringify(readdirSync(dir, { recursive: true }).sort()), before, "the audit changed the repository");
  });
  it("RED until the DO: a clean repository exits 0", async () => {
    const result = await run(repo({ a: { judge: PASS }, b: { judge: PASS } }));
    assert.equal(result.exit, 0);
    assert.doesNotMatch(result.text, /::error/);
  });
});

describe("guard/T1933: drift is a finding, and the run continues", () => {
  it("RED until the DO: a missing judge and a guard.json that cannot be parsed are reported as cannot judge naming the file", async () => {
    const dir = repo({ a: { judge: PASS }, broken: { json: "{ not json" }, nojudge: {} });
    const result = await run(dir);
    assert.equal(result.reports.length, 3, "the run stopped at a finding");
    assert.equal(result.exit, 2);
    assert.match(result.text, /::error title=Guard cannot judge::[^\n]*broken/);
    assert.match(result.text, /::error title=Guard cannot judge::[^\n]*nojudge/);
  });
});

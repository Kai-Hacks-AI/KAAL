// Guard RED Cases (guard/T1925 and guard/T1926): `ask` calls a named export with the facts and static input, and reads
// Controls' answer shape. RED until the DO. The Cases write a small repository in a temporary directory.
import assert from "node:assert/strict";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

const { ask } = await import(new URL("../../../packages/kaal-guard/skills/kaal-guard/scripts/ask.mjs", import.meta.url).href);
const dirs = [];
after(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

/** A repository whose guard.json names `judge` for merge, with the Controls-shaped fixtures as judge.mjs. */
function repo(judge) {
  const dir = mkdtempSync(join(tmpdir(), "guard-adapter-"));
  dirs.push(dir);
  mkdirSync(join(dir, ".git"));
  copyFileSync(new URL("fixtures/controls-shaped.mjs", import.meta.url), join(dir, "judge.mjs"));
  writeFileSync(join(dir, "guard.json"), JSON.stringify({ guards: [{ action: "merge", routes: ["hotfix", "auto-merge"], judge }] }));
  return dir;
}
const named = (fn, input) => ({ module: "judge.mjs", export: fn, ...(input ? { input } : {}) });
const merge = (dir, facts) => ask({ root: dir, action: "merge", target: ".", facts });

describe("guard/T1925: a named export, read in Controls' shape", () => {
  it("RED until the DO: PASS with allowed is allowed with the first route; the static input reaches the function", async () => {
    const answer = await merge(repo(named("mergeRoute", { kind: "Hotfix" })), { complete: true });
    assert.deepEqual([answer.answer, answer.route], ["allowed", "hotfix"]);
  });
  it("RED until the DO: FAIL with findings is held, the findings are the reason and the next step", async () => {
    const answer = await merge(repo(named("mergeRoute", { kind: "Plan" })), { complete: true });
    assert.equal(answer.answer, "held");
    assert.match(answer.reason, /direct-merge-not-allowed/);
    assert.match(answer.next, /direct-merge-not-allowed/);
  });
  it("RED until the DO: UNKNOWN is cannot judge, and a PASS that carries held is held", async () => {
    assert.equal((await merge(repo(named("mergeRoute", { kind: "Hotfix" })), { complete: false })).answer, "cannot judge");
    const red = repo(named("allowedRed", { held: true }));
    assert.equal((await merge(red, { complete: true })).answer, "held");
  });
});

describe("guard/T1926: the plain call and refusals", () => {
  it("RED until the DO: a missing export, or an export that is not a function, is cannot judge with guidance", async () => {
    for (const fn of ["missing", "notAFunction"]) {
      const answer = await merge(repo(named(fn)), { complete: true });
      assert.equal(answer.answer, "cannot judge");
      assert.match(answer.reason, new RegExp(`export ${fn}`), "the reason does not name the export");
      assert.ok(answer.next.length > 0);
    }
  });
  it("RED until the DO: a declaration cannot manufacture completeness or replace a runtime fact", async () => {
    // Incomplete observed evidence, a declaration that says complete: true: the answer is not a PASS, and the key is named.
    for (const input of [{ complete: true, kind: "Hotfix" }, { observed: [] }, { records: {} }]) {
      const answer = await merge(repo(named("mergeRoute", input)), { complete: false, kind: "Plan" });
      assert.equal(answer.answer, "cannot judge");
      assert.match(answer.reason, new RegExp(Object.keys(input)[0]), "the reason does not name the refused key");
    }
    // A declared key that the runtime facts also carry is refused, whatever its value.
    const conflict = await merge(repo(named("mergeRoute", { kind: "Hotfix" })), { complete: true, kind: "Plan" });
    assert.equal(conflict.answer, "cannot judge");
    assert.match(conflict.reason, /kind/);
  });
  it("control: without export the call is judge(facts, records), as in guard/C228", async () => {
    const dir = repo({ module: "judge.mjs" });
    writeFileSync(join(dir, "judge.mjs"), 'export const judge = () => ({ verdict: "PASS", route: "hotfix" });\n');
    assert.equal((await merge(dir, { complete: true })).answer, "allowed");
  });
});

// Guard RED Cases (guard/T1932 and guard/T1933): a declaration may run in audit (answer and report loudly, never hold)
// or enforce. RED until the DO. The Cases write a small repository in a temporary directory with a fixed judge module (C228's judge shape).
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

const { ask } = await import(new URL("../../../packages/kaal-guard/skills/kaal-guard/scripts/ask.mjs", import.meta.url).href);
const dirs = [];
after(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

/** A repository: the root declares `rootMode`, the nested folder `src` declares `nestedMode` (undefined means no mode). */
function repo(rootMode, nestedMode) {
  const dir = mkdtempSync(join(tmpdir(), "guard-audit-"));
  dirs.push(dir);
  mkdirSync(join(dir, ".git"));
  mkdirSync(join(dir, "src"));
  writeFileSync(join(dir, "judge.mjs"), 'export const judge = () => ({ verdict: "FAIL", reason: "a direct merge is not allowed", next: "use the auto-merge route" });\n');
  const entry = (mode) => ({ action: "merge", routes: ["hotfix"], judge: { module: "judge.mjs" }, ...(mode ? { mode } : {}) });
  writeFileSync(join(dir, "guard.json"), JSON.stringify({ guards: [entry(rootMode)] }));
  if (nestedMode !== undefined) writeFileSync(join(dir, "src", "guard.json"), JSON.stringify({ guards: [entry(nestedMode)] }));
  return dir;
}
const merge = (dir, facts, target = ".") => ask({ root: dir, action: "merge", target, facts, surface: "ci" });

describe("guard/T1932: audit answers and reports loudly, never holds", () => {
  it("RED until the DO: audit keeps the answer held, exits 0 with a warning; enforce and no mode exit 1 with the error", async () => {
    const audit = await merge(repo("audit"), { complete: true });
    assert.equal(audit.answer, "held");
    assert.equal(audit.exit, 0);
    assert.match(audit.text, /::warning title=Guard held::/);
    assert.match(audit.reason, /audit/i);
    for (const mode of ["enforce", undefined]) {
      const enforced = await merge(repo(mode), { complete: true });
      assert.equal(enforced.answer, "held");
      assert.equal(enforced.exit, 1);
      assert.match(enforced.text, /::error title=Guard held::/);
      assert.equal(enforced.route, audit.route);
      assert.equal(enforced.next, audit.next);
    }
  });
  it("RED until the DO: an unknown mode is cannot judge naming it", async () => {
    const answer = await merge(repo("advisory"), { complete: true });
    assert.equal(answer.answer, "cannot judge");
    assert.match(answer.reason, /advisory/);
  });
});

describe("guard/T1933: the strictest mode wins, and cannot judge is never softened", () => {
  it("RED until the DO: an enforce on either side of the stack enforces", async () => {
    assert.equal((await merge(repo("audit", "enforce"), { complete: true }, "src")).exit, 1);
    assert.equal((await merge(repo("enforce", "audit"), { complete: true }, "src")).exit, 1);
    assert.equal((await merge(repo("audit", "audit"), { complete: true }, "src")).exit, 0);
  });
  it("RED until the DO: cannot judge keeps exit 2 and the error annotation in audit", async () => {
    const answer = await merge(repo("audit"), { complete: false });
    assert.equal(answer.answer, "cannot judge");
    assert.equal(answer.exit, 2);
    assert.match(answer.text, /::error title=Guard cannot judge::/);
  });
});

// hosting/C241 draft Case T1953. RED until the DO runs the defect Cases and leaves no parked red file outside a Change record.
// Run from the package folder: node --test 00-changes/C241-parked-red-cases/parked-red.red.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DEFECT_CASES = ["early-return", "destructured-require", "one-line-function-body", "suite-registration", "guard-before-registrations", "guard-scope", "unscoped-specifiers"];
const SKIPPED = new Set(["node_modules", "dist"]);
const HISTORICAL = ["00-changes/C117-post-check-run/post-check", "00-changes/C169-check-run-contract/post-check-contract", "00-changes/C174-post-review/post-review", "00-changes/C210-platform-failure/platform-failure", "00-changes/C211-api-budget/call-counter", "00-changes/C212-app-authority/app-authority", "00-changes/C214-verify-template/verify-template-outer", "00-changes/C214-verify-template/verify-template"];

function parked(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) return SKIPPED.has(e.name) ? [] : parked(join(dir, e.name));
    // A draft of a Change in flight (no act.md beside it) is allowed; every other .red.mjs is parked.
    return e.name.endsWith(".red.mjs") && existsSync(join(dir, "act.md")) || (e.name.endsWith(".red.mjs") && !/00-changes|01-changes/.test(dir)) ? [relative(root, join(dir, e.name))] : [];
  });
}

test("hosting/T1953 no red file is parked, the historical drafts are named as such, and each defect Case is a Case a suite runs", () => {
  assert.deepEqual(parked(root), [], "a parked .red.mjs is never run, so it is never observed");
  for (const draft of HISTORICAL) {
    assert.equal(existsSync(join(root, `${draft}.red-draft.txt`)), true, `${draft}.red-draft.txt is kept as historical evidence`);
    assert.equal(existsSync(join(root, `${draft}.red.mjs`)), false, `${draft}.red.mjs is no longer parked`);
  }
  const suite = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).scripts["test:publisher"];
  for (const name of DEFECT_CASES) {
    const file = `04-test/package-check/${name}.test.mjs`;
    assert.ok(existsSync(join(root, file)), `${file} exists`);
    assert.ok(suite.includes(file), `${file} is in the suite test:publisher`);
  }
});

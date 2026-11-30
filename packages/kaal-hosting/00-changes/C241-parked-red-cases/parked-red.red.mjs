// hosting/C241 draft Case T1953. RED until the DO runs the defect Cases and leaves no parked red file outside a Change record.
// Run from the package folder: node --test 00-changes/C241-parked-red-cases/parked-red.red.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DEFECT_CASES = ["early-return", "destructured-require", "one-line-function-body", "suite-registration", "guard-before-registrations", "guard-scope", "unscoped-specifiers"];
const SKIPPED = new Set(["node_modules", "dist", "00-changes", "01-changes"]);

function parked(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) return SKIPPED.has(e.name) ? [] : parked(join(dir, e.name));
    return e.name.endsWith(".red.mjs") ? [relative(root, join(dir, e.name))] : [];
  });
}

test("hosting/T1953 no red file is parked outside a Change record, and each defect Case is a Case a suite runs", () => {
  assert.deepEqual(parked(root), [], "a parked .red.mjs is never run, so it is never observed");
  const suite = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).scripts["test:publisher"];
  for (const name of DEFECT_CASES) {
    const file = `04-test/package-check/${name}.test.mjs`;
    assert.ok(existsSync(join(root, file)), `${file} exists`);
    assert.ok(suite.includes(file), `${file} is in the suite test:publisher`);
  }
});

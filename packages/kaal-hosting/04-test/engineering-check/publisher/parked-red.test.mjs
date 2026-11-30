// hosting/C241 (T1953): no `.red.mjs` file is parked in Hosting. Delivered from the draft of the PLAN
// (`00-changes/C241-parked-red-cases/parked-red.red-draft.txt`); the scan below also finds a parked file nested under a finished Change.
// It reads the source tree, so it lives with the publisher Cases and is not shipped.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { it } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const DEFECT_CASES = ["early-return", "destructured-require", "one-line-function-body", "suite-registration", "guard-before-registrations", "guard-scope", "unscoped-specifiers"];
const SKIPPED = new Set(["node_modules", "dist"]);
const HISTORICAL = ["00-changes/C117-post-check-run/post-check", "00-changes/C169-check-run-contract/post-check-contract", "00-changes/C174-post-review/post-review", "00-changes/C210-platform-failure/platform-failure", "00-changes/C211-api-budget/call-counter", "00-changes/C212-app-authority/app-authority", "00-changes/C214-verify-template/verify-template-outer", "00-changes/C214-verify-template/verify-template"];

/** The Change folder a file belongs to: the first folder under `00-changes` or `01-changes`, or none. */
function changeRoot(file) {
  const parts = relative(root, file).split(sep);
  return /^0[01]-changes$/.test(parts[0]) && parts.length > 2 ? join(root, parts[0], parts[1]) : undefined;
}

/** Every `.red.mjs` that is not a draft of a Change still in flight (a Change folder with no `act.md`, however deep the file lies). */
function parked(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return SKIPPED.has(e.name) ? [] : parked(path);
    if (!e.name.endsWith(".red.mjs")) return [];
    const change = changeRoot(path);
    return change && !existsSync(join(change, "act.md")) ? [] : [relative(root, path)];
  });
}

it("hosting/T1953: no red file is parked, the historical drafts are named as such, and each defect Case is a Case a suite runs", () => {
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

it("hosting/T1953 control: a draft nested under a finished Change is parked, and under a Change in flight it is not", () => {
  assert.equal(changeRoot(join(root, "00-changes/C9-x/sub/deep/a.red.mjs")), join(root, "00-changes/C9-x"));
  assert.equal(changeRoot(join(root, "06-defects/a.red.mjs")), undefined);
});

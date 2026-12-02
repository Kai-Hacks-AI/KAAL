// Case architecture/T2153 tests: architecture/F33
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A111-target-protection/", import.meta.url));
export const id = 'architecture/T2153';
export const tests = ['architecture/F33'];
export const title = 'A111 is subordinate to A105 and states target protection: Guard protects a target, Controls have none, Testing verifies, no dependency between them';
export function run() {
  assert.ok(existsSync(DIR + "A111.md"), "architecture/A111 does not exist");
  const m = /```json relations\r?\n([\s\S]*?)```/.exec(readFileSync(DIR + "A111.md", "utf8")); assert.ok(m, "no relations block");
  const r = JSON.parse(m[1]);
  assert.equal(r.parent, "architecture/A105");
  assert.equal(r.model, "consumer");
  assert.deepEqual(r.lanes, ["guard", "controls", "testing"]);
  assert.deepEqual(r.guard, { protects: "target", targets: ["main", "collector"] });
  assert.equal(r.controls.target, "none", "Controls are target-independent");
  assert.equal(r.testing.verifies, true);
  assert.deepEqual(r.declares, ["direct", "guard"], "the consumer declares directly or through Guard");
  assert.equal(r.facts, "plain-data");
  assert.equal(r.missing, "UNKNOWN");
  assert.deepEqual(r.dependencies ?? [], [], "no dependency between Guard, Controls and Testing");
  assert.deepEqual(r.base, ["hosting", "foundation"], "the only KAAL dependencies a lane may have");
}

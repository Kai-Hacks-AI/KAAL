// Case architecture/T2084 tests: architecture/F30
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
const ARCH = fileURLToPath(new URL("../../", import.meta.url));
const A109 = ARCH + "03-architecture/A109-control-flow/", A110 = ARCH + "03-architecture/A110-strategy-selection/";
const NAMES = ["ratchet", "drift", "routing", "assignment"];
const rel = (d, f, n) => { assert.ok(existsSync(d + f), n + " does not exist"); const m = /```json relations\r?\n([\s\S]*?)```/.exec(readFileSync(d + f, "utf8")); assert.ok(m, "no relations block"); return JSON.parse(m[1]); };
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const svg = (d, f, n) => { assert.ok(existsSync(d + f), n + " diagram does not exist"); return readFileSync(d + f, "utf8"); };
const strat = () => rel(A110, "A110.md", "architecture/A110");
void rel, walk, svg, strat, NAMES;
export const id = 'architecture/T2084';
export const tests = ['architecture/F30'];
export const title = 'A110 states drift modes (not strategies), the existing judges of routing and assignment with their relation, the one-Change-per-strategy delivery without a combined DO, and open decisions';
export function run() {
  const r = strat();
  assert.deepEqual(r.strategies.drift.modes, ["pinned", "audit", "correcting"]);
  assert.equal(r.strategies.routing.existing.judge, "judgeMergeRoute"); assert.equal(r.strategies.assignment.existing.judge, "judgeTrustedSteps");
  for (const n of ["routing", "assignment"]) assert.ok(r.strategies[n].existing.relation.length > 0, n + " relation");
  assert.equal(r.delivery.combinedDo, false); assert.deepEqual(Object.keys(r.delivery.changes).sort(), NAMES.slice().sort());
  assert.ok(Array.isArray(r["open-decisions"]) && r["open-decisions"].length > 0, "open decisions surfaced");
}

// Case architecture/T2083 tests: architecture/F30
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
export const id = 'architecture/T2083';
export const tests = ['architecture/F30'];
export const title = 'A110 gives each of the four strategies a purpose, a selection condition, exclusions, a boundary to each other strategy and composition examples and counterexamples, with no strategy defined by an ordered series of Controls';
export function run() {
  const r = strat(); assert.deepEqual(Object.keys(r.strategies).sort(), NAMES.slice().sort());
  assert.equal(r.sequence, "reference-realization-only");
  for (const n of NAMES) { const s = r.strategies[n];
    for (const k of ["library", "purpose", "selectWhen"]) assert.ok(typeof s[k] === "string" && s[k].length > 0, n + " " + k);
    assert.ok(Array.isArray(s.doesNotOwn) && s.doesNotOwn.length > 0, n + " doesNotOwn");
    assert.deepEqual(Object.keys(s.boundaries).sort(), NAMES.filter((x) => x !== n).sort(), n + " boundaries");
    assert.ok(s.composition.examples.length > 0 && s.composition.counterexamples.length > 0, n + " composition");
    assert.ok(!("controls" in s), n + " is not an ordered series"); }
}

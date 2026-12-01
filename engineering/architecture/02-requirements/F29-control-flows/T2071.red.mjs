// Case architecture/T2071 tests: architecture/F29
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
const ARCH = fileURLToPath(new URL("../../", import.meta.url));
const A109 = ARCH + "03-architecture/A109-control-flow/", A110 = ARCH + "03-architecture/A110-strategy-flows/";
const rel = (d, f, n) => { assert.ok(existsSync(d + f), n + " does not exist"); const m = /```json relations\r?\n([\s\S]*?)```/.exec(readFileSync(d + f, "utf8")); assert.ok(m, "no relations block"); return JSON.parse(m[1]); };
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const svg = (d, f, n) => { assert.ok(existsSync(d + f), n + " diagram does not exist"); return readFileSync(d + f, "utf8"); };
const STRATS = { ratchet: ["Findings", [["DETECTIVE", "Found"], ["PREVENTIVE", "Not new"], ["PREVENTIVE", "Shrinks"]]], drift: ["Live state", [["DETECTIVE", "Pinned"], ["DETECTIVE", "Current"], ["PREVENTIVE", "Held"]]], "merge-route": ["Route asked", [["DETECTIVE", "Kind"], ["PREVENTIVE", "Allowed"]]], "trusted-steps": ["Steps", [["DETECTIVE", "Complete"], ["DETECTIVE", "Declared"], ["PREVENTIVE", "Trusted"]]] };
void rel, walk, svg, STRATS;
export const id = 'architecture/T2071';
export const tests = ['architecture/F29'];
export const title = 'A109 states the four Control types, directive including documentation, AGENTS.md and SKILL.md, and a corrective Change returning to the Change';
export function run() {
  const r = rel(A109, "A109.md", "architecture/A109");
  assert.deepEqual(Object.keys(r.types).sort(), ["corrective", "detective", "directive", "preventive"]);
  assert.deepEqual(r.types.directive.includes, ["documentation", "agents-md", "skill-md"]);
  assert.equal(r.types.corrective.returns, "change");
}

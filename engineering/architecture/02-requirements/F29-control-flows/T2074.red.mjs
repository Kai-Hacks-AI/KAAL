// Case architecture/T2074 tests: architecture/F29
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
export const id = 'architecture/T2074';
export const tests = ['architecture/F29'];
export const title = 'each strategy SVG shows its input, its controls in order, and PASS, FAIL and UNKNOWN';
export function run() {
  for (const [k, [input, controls]] of Object.entries(STRATS)) {
    const s = svg(A110, k + "-flow.svg", "architecture/A110"); let at = s.indexOf(">" + input + "<"); assert.ok(at >= 0, k + " input");
    for (const [ty, fa] of controls) { const i = s.indexOf(">" + fa + "<", at); assert.ok(i > at && s.includes(">" + ty + "<"), k + " " + fa); at = i; }
    assert.ok(/PASS · FAIL · UNKNOWN/.test(s), k + " verdicts"); }
}

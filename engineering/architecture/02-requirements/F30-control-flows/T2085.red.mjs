// Case architecture/T2085 tests: architecture/F30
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
export const id = 'architecture/T2085';
export const tests = ['architecture/F30'];
export const title = 'the generators read colours and type from khai-cvi: no colour literal, one copy of each SVG and generator';
export function run() {
  const files = walk(ARCH).filter((p) => /(control-flow|strategy-flow)\.mjs$|-flow\.svg$|control-flow\.svg$/.test(p) && !p.includes("00-changes"));
  assert.ok(existsSync(A109 + "control-flow.mjs") && existsSync(A110 + "strategy-flow.mjs"), "generators beside A109 and A110");
  for (const g of [A109 + "control-flow.mjs", A110 + "strategy-flow.mjs"]) assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(readFileSync(g, "utf8")), g + " holds a colour literal");
  assert.equal(files.length, 7, "each of five SVGs and two generators exists once");
  assert.ok(!walk(ARCH).some((p) => p.includes("00-changes") && /-flow\.(svg|mjs)$/.test(p)), "no draft copy left in a Change folder");
}

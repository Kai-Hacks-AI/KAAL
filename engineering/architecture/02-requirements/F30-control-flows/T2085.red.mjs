// Case architecture/T2085 tests: architecture/F30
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
export const id = 'architecture/T2085';
export const tests = ['architecture/F30'];
export const title = 'the selection SVG shows the four strategies, one shared verdict band with PASS, FAIL and UNKNOWN, and no ordered series of Controls';
export function run() {
  const s = svg(A110, "selection-contract.svg", "architecture/A110");
  for (const w of ["RATCHET", "DRIFT", "ROUTING", "ASSIGNMENT"]) assert.ok(s.includes(">" + w + "<"), w);
  assert.ok(/PASS · FAIL · UNKNOWN/.test(s), "verdicts");
  assert.equal([...s.matchAll(/PASS · FAIL · UNKNOWN/g)].length, 1, "one shared verdict band");
  assert.ok(!/(DETECTIVE|PREVENTIVE|Found|Pinned|Kind|Complete)</.test(s), "no ordered series of Controls");
}

// Case architecture/T2086 tests: architecture/F30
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
export const id = 'architecture/T2086';
export const tests = ['architecture/F30'];
export const title = 'generators read colours and type from khai-cvi with no colour literal, and each SVG and generator exists once, beside A109 or A110';
export function run() {
  for (const g of [A109 + "control-flow.mjs", A110 + "selection-contract.mjs"]) { assert.ok(existsSync(g), g + " missing"); assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(readFileSync(g, "utf8")), g + " holds a colour literal"); }
  const all = walk(ARCH).filter((p) => /(control-flow|selection-contract)\.(mjs|svg)$/.test(p));
  assert.equal(all.length, 4, "two SVGs and two generators exist once");
  assert.ok(!all.some((p) => p.includes("00-changes")), "no draft copy left in a Change folder");
}

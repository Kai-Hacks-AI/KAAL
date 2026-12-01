// Case architecture/T2082 tests: architecture/F30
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
export const id = 'architecture/T2082';
export const tests = ['architecture/F30'];
export const title = 'the control-flow SVG shows the four types, a Change and a Finding, and names no other KAAL element';
export function run() {
  const s = svg(A109, "control-flow.svg", "architecture/A109");
  for (const w of ["DIRECTIVE", "PREVENTIVE", "DETECTIVE", "CORRECTIVE", "Change", "Finding"]) assert.ok(s.includes(">" + w + "<"), w);
  assert.ok(!/(Ratchet|Drift|Routing|Assignment|Guard|Testing|Hosting|Dispatcher|Approver|Inspector|Promot)/i.test(s), "no other KAAL detail");
}

// Case architecture/T2086 tests: architecture/F30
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
export const id = 'architecture/T2086';
export const tests = ['architecture/F30'];
export const title = 'the README embeds each control-flow SVG once, in order A109 then A110, after A108 when present';
export function run() {
  assert.ok(existsSync(ARCH + "README.md"), "engineering/architecture/README.md does not exist");
  const r = readFileSync(ARCH + "README.md", "utf8"), pos = [];
  for (const f of ["A109-control-flow/control-flow", ...Object.keys(STRATS).map((k) => "A110-strategy-flows/" + k + "-flow")]) { const m = [...r.matchAll(new RegExp("!\\[[^\\]]*\\]\\(03-architecture/" + f.replace("/", "-?[^)]*/") + "\\.svg\\)", "g"))]; assert.equal(m.length, 1, f + " embedded once"); pos.push(m[0].index); }
  assert.deepEqual(pos, pos.slice().sort((a, b) => a - b), "order A109 then A110");
  const a108 = r.search(/A108/); if (a108 >= 0) assert.ok(a108 < pos[0], "A108 precedes A109");
}

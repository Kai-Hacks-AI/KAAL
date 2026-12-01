// Case architecture/T2087 tests: architecture/F30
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
export const id = 'architecture/T2087';
export const tests = ['architecture/F30'];
export const title = 'the README embeds each SVG once, A109 then A110, after A108 when present';
export function run() {
  assert.ok(existsSync(ARCH + "README.md"), "engineering/architecture/README.md does not exist");
  const r = readFileSync(ARCH + "README.md", "utf8");
  const a = [...r.matchAll(/!\[[^\]]*\]\(03-architecture\/A109-control-flow\/control-flow\.svg\)/g)], b = [...r.matchAll(/!\[[^\]]*\]\(03-architecture\/A110-strategy-selection\/selection-contract\.svg\)/g)];
  assert.equal(a.length, 1, "A109 embedded once"); assert.equal(b.length, 1, "A110 embedded once"); assert.ok(a[0].index < b[0].index, "A109 before A110");
  const a108 = r.search(/A108/); if (a108 >= 0) assert.ok(a108 < a[0].index, "A108 precedes A109");
}

// Case architecture/T2070 tests: architecture/F28
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
const ARCH = fileURLToPath(new URL("../../", import.meta.url));
const SVG = "product-packages-engine-enforcement.svg";
function walk(d) { return readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; }); }
export const id = 'architecture/T2070';
export const tests = ['architecture/F28'];
export const title = 'the shared architecture README embeds the one canonical SVG beside A107, in conceptual order, with no duplicate asset';
export function run() {
  assert.ok(existsSync(ARCH + "README.md"), "engineering/architecture/README.md does not exist");
  const readme = readFileSync(ARCH + "README.md", "utf8");
  const refs = [...readme.matchAll(/!\[[^\]]*\]\(([^)]*03-architecture\/A107-[^)]*\/product-packages-engine-enforcement\.svg)\)/g)];
  assert.equal(refs.length, 1, "README embeds the A107 SVG once");
  assert.ok(existsSync(join(ARCH, refs[0][1])), "the referenced SVG exists beside A107");
  const copies = walk(ARCH).filter((p) => p.endsWith("/" + SVG));
  assert.equal(copies.length, 1, "the SVG exists once under engineering/architecture, no duplicate asset");
  assert.match(copies[0], /03-architecture\/A107-/, "the single copy is beside A107");
  assert.ok(!/00-changes/.test(copies[0]), "no draft copy left in a Change folder");
  const a105 = readme.search(/!\[[^\]]*\]\([^)]*A105-[^)]*solution-delivery\.svg\)/);
  if (a105 >= 0) assert.ok(a105 < refs[0].index, "A105 diagram precedes the A107 diagram");
}

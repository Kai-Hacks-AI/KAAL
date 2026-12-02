// Case architecture/T2156 tests: architecture/F33
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
const ARCH = fileURLToPath(new URL("../../", import.meta.url));
export const id = 'architecture/T2156';
export const tests = ['architecture/F33'];
export const title = 'The architecture README embeds the one A111 SVG after A108 and no copy of the SVG exists elsewhere';
export function run() {
  const r = readFileSync(ARCH + "README.md", "utf8");
  const a = r.indexOf("A108-engine-enforcement/engine-enforcement.svg"), b = r.indexOf("A111-target-protection/target-protection.svg");
  assert.ok(b > a && a >= 0, "the A111 diagram is embedded after A108");
  assert.equal(r.split("target-protection.svg").length - 1, 1, "embedded once");
  const found = []; const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? walk(p) : n === "target-protection.svg" && found.push(p); } };
  walk(ARCH);
  assert.equal(found.length, 1, "exactly one canonical copy");
}

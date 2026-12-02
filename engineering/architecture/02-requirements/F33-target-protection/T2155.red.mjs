// Case architecture/T2155 tests: architecture/F33
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DIR = fileURLToPath(new URL("../../03-architecture/A111-target-protection/", import.meta.url));
export const id = 'architecture/T2155';
export const tests = ['architecture/F33'];
export const title = 'The A111 generator reads tokens from the khai-cvi package and the SVG carries the lane labels and no other element';
export function run() {
  const g = DIR + "target-protection.mjs"; assert.ok(existsSync(g), "architecture/A111 generator does not exist");
  const src = readFileSync(g, "utf8");
  assert.match(src, /tokens\.json/, "tokens come from khai-cvi");
  assert.ok(!/#[0-9a-fA-F]{6}/.test(src), "no colour is copied into KAAL");
  const s = readFileSync(DIR + "target-protection.svg", "utf8");
  for (const w of ["CONSUMER", "PROTECTS A TARGET", "JUDGES FACTS", "VERIFIES", "Guard", "Controls", "Testing", "Hosting", "Foundation"]) assert.ok(s.includes(w), `missing ${w}`);
  assert.ok(!/legend/i.test(s), "no legend");
}

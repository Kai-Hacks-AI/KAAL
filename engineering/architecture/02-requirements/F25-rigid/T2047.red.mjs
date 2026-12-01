// Case architecture/T2047 tests: architecture/F25
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const PATH = fileURLToPath(new URL("../../03-architecture/A104-rigid/A104.md", import.meta.url));
function load() {
  assert.ok(existsSync(PATH), "architecture/A104 does not exist");
  const text = readFileSync(PATH, "utf8");
  const m = /```json rigid\r?\n([\s\S]*?)```/.exec(text);
  assert.ok(m, "A104 has no rigid block");
  return { text, rigid: JSON.parse(m[1]) };
}
export const id = 'architecture/T2047';
export const tests = ['architecture/F25'];
export const title = 'A104 states the three parts (rigid contract, dynamic discovery, UNKNOWN), one source and one baseline, and that removing brittleness weakens no control';
export function run() {
  const { rigid } = load();
  for (const part of ['contract', 'discovery', 'unknown']) {
    assert.ok(typeof rigid.parts?.[part] === 'string' && rigid.parts[part].length > 0, `no ${part} part`);
  }
  assert.equal(rigid.weakensControl, false);
  assert.equal(rigid.census, 'evidence-per-revision-never-maintained');
  assert.equal(rigid.baselines, 'one');
}

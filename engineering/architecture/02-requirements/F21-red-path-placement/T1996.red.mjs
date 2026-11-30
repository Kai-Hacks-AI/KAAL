// Case architecture/T1996 tests: architecture/F21
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { readRecord } from "../../../../packages/kaal-architecture/lib/records.mjs";
const PATH = fileURLToPath(new URL("../../03-architecture/A102-red-path-placement/A102.md", import.meta.url));
function load() {
  assert.ok(existsSync(PATH), "architecture/A102 does not exist");
  const text = readFileSync(PATH, "utf8");
  const m = /```json placement\r?\n([\s\S]*?)```/.exec(text);
  assert.ok(m, "A102 has no placement block");
  return { text, placement: JSON.parse(m[1]) };
}
export const id = 'architecture/T1996';
export const tests = ['architecture/F21'];
export const title = 'the placement block places each of the four kinds exactly once, each with a place, an owner and a door that is a PLAN';
export function run() {
  const { placement } = load();
  const kinds = placement.kinds ?? [];
  assert.deepEqual(kinds.map((k) => k.kind).sort(), ['accepted', 'known', 'planned', 'regression']);
  for (const k of kinds) {
    for (const f of ['sits', 'owner', 'door']) assert.ok(typeof k[f] === 'string' && k[f].length > 0, `${k.kind} has no ${f}`);
    assert.equal(k.door, 'PLAN');
  }
  const pairs = kinds.map((k) => k.sits + '|' + k.owner);
  assert.equal(new Set(pairs).size, pairs.length, 'two kinds share a place and an owner');
}

// Case architecture/T1997 tests: architecture/F21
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
export const id = 'architecture/T1997';
export const tests = ['architecture/F21'];
export const title = 'between two products only data crosses, OS and tools go to Hosting, shared semantics to Foundation: every edge names its via, none is an import, and the judge is injected into the composition';
export function run() {
  const { placement } = load();
  const edges = placement.edges ?? [];
  assert.ok(edges.length > 0, 'no edges');
  for (const e of edges) {
    assert.ok(['data', 'injected-argument'].includes(e.via), `${e.from} to ${e.to} crosses by ${e.via}`);
  }
  assert.ok(edges.some((e) => e.from === 'controls' && e.to === 'engineering' && e.via === 'injected-argument'), 'the judge is not injected');
  assert.equal(placement.roles?.format, 'controls');
  assert.equal(placement.roles?.composition, 'engineering');
  assert.equal(placement.roles?.observation, 'testing');
  assert.equal(placement.roles?.os, 'hosting');
  assert.equal(placement.roles?.tools, 'hosting');
  assert.equal(placement.roles?.sharedSemantics, 'foundation');
  assert.equal(placement.os?.defectOwner, 'violated-contract', 'a single-OS failure is not attributed to Hosting by default');
}

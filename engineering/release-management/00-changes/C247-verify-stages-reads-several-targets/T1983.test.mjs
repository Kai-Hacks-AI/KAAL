// Case release/T1983 tests: release/C247. The judge change is one line.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
export const id = 'release/T1983';
export const tests = ['release/C247'];
export const title = 'judge.mjs reads a part as targets ?? [target] and leaves Promoting on its single target and Publishing on its own declaration read (release/C254)';
export async function run() {
  const src = readFileSync(new URL('../../05-src/stages/judge.mjs', import.meta.url), 'utf8');
  assert.ok(src.includes('...integrating.parts.map((p) => [p.name, heads(p.targets ?? [p.target])]),'), 'the parts do not read targets ?? [target]');
  assert.ok(src.includes('["Promoting", [promoting.target]]'), 'Promoting no longer reads its single target');
  assert.ok(src.includes('(publishing.targets ?? [publishing.target]).map((t) => `refs/tags/${t}`)'), 'Publishing no longer reads its own declaration (targets ?? [target])');
}

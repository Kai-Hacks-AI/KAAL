// Case release/T1983 tests: release/C247. The judge change is one line. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
export const id = 'release/T1983';
export const tests = ['release/C247'];
export const title = 'judge.mjs reads a part as targets ?? [target] and leaves Promoting and Publishing on their single target';
export async function run() {
  const src = readFileSync(new URL('../../05-src/stages/judge.mjs', import.meta.url), 'utf8');
  assert.ok(src.includes('...integrating.parts.map((p) => [p.name, heads(p.targets ?? [p.target])]),'), 'the parts do not read targets ?? [target]');
  assert.ok(src.includes('["Promoting", [promoting.target]]'), 'Promoting no longer reads its single target');
  assert.ok(src.includes('`refs/tags/${publishing.target}`'), 'Publishing no longer reads its single target');
}

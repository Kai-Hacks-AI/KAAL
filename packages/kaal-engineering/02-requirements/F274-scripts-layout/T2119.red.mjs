// Case engineering/T2119 tests: engineering/F274
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const skill = join(repo, 'packages/kaal-engineering/skills/kaal-engineering');
const judge = async (files) => { const m = await import(pathToFileURL(join(skill, 'scripts/lib/scripts-layout.mjs')).href); assert.equal(typeof m.judgeScriptsLayout, 'function', 'lib/scripts-layout.mjs does not export judgeScriptsLayout'); return m.judgeScriptsLayout(files); };
export const id = 'engineering/T2119';
export const tests = ['engineering/F274'];
export const title = 'executables directly in scripts and libraries in scripts/lib pass';
export async function run() {
  const r = await judge([{ path: 'run.mjs', shebang: true }, { path: 'other.mjs', shebang: true }, { path: 'lib/judge.mjs', shebang: false }, { path: 'lib/read.mjs', shebang: false }]);
  assert.equal(r.verdict, 'PASS');
  assert.deepEqual(r.findings, []);
}

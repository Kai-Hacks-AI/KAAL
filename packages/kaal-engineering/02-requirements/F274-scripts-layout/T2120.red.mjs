// Case engineering/T2120 tests: engineering/F274
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const skill = join(repo, 'packages/kaal-engineering/skills/kaal-engineering');
const judge = async (files) => { const m = await import(pathToFileURL(join(skill, 'scripts/lib/scripts-layout.mjs')).href); assert.equal(typeof m.judgeScriptsLayout, 'function', 'lib/scripts-layout.mjs does not export judgeScriptsLayout'); return m.judgeScriptsLayout(files); };
export const id = 'engineering/T2120';
export const tests = ['engineering/F274'];
export const title = 'a library directly in scripts is a finding, and a file deeper than scripts/lib/<library> is outside the layout';
export async function run() {
  const r = await judge([{ path: 'run.mjs', shebang: true }, { path: 'judge.mjs', shebang: false }, { path: 'lib/deep/x.mjs', shebang: false }, { path: 'other/y.mjs', shebang: true }]);
  assert.equal(r.verdict, 'FAIL');
  assert.deepEqual(r.findings, ['judge.mjs:library-outside-lib', 'lib/deep/x.mjs:outside-layout', 'other/y.mjs:outside-layout']);
}

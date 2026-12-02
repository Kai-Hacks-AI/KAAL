// Case engineering/T2122 tests: engineering/F274
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const skill = join(repo, 'packages/kaal-engineering/skills/kaal-engineering');
const judge = async (files) => { const m = await import(pathToFileURL(join(skill, 'scripts/lib/scripts-layout.mjs')).href); assert.equal(typeof m.judgeScriptsLayout, 'function', 'lib/scripts-layout.mjs does not export judgeScriptsLayout'); return m.judgeScriptsLayout(files); };
export const id = 'engineering/T2122';
export const tests = ['engineering/F274'];
export const title = 'a listing that cannot be read is UNKNOWN, never a pass';
export async function run() {
  for (const bad of [undefined, null, 'run.mjs', [{ shebang: true }], [{ path: 'a.mjs' }], [{ path: 'a.mjs', shebang: 'yes' }], [null]]) {
    const r = await judge(bad);
    assert.equal(r.verdict, 'UNKNOWN', JSON.stringify(bad));
  }
}

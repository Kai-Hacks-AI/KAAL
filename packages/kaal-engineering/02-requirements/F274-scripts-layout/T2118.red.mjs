// Case engineering/T2118 tests: engineering/F274
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const skill = join(repo, 'packages/kaal-engineering/skills/kaal-engineering');
const judge = async (files) => (await import(pathToFileURL(join(skill, 'scripts/lib/scripts-layout.mjs')).href)).judgeScriptsLayout(files);
export const id = 'engineering/T2118';
export const tests = ['engineering/F274'];
export const title = 'the package layout template declares where executables and libraries sit, as data';
export async function run() {
  const t = JSON.parse(readFileSync(join(skill, 'references/package-layout.json'), 'utf8'));
  const rule = t.folders.find((f) => f.name === '13-source').scriptsLayout;
  assert.deepEqual(rule, { executable: 'scripts/<executable>', library: 'scripts/lib/<library>', executableMarker: 'shebang' });
}

// Case controls/T2071 tests: controls/F265
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2071';
export const tests = ['controls/F265'];
export const title = 'the plain runner skips and names a held Case when Node runs it alone, and runs it, failing by its own assertion, when Testing runs it';
const put = (root, path, text) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); };
const GREEN = "export const id = 'x/T1'; export const tests = ['x/F1']; export const title = 't'; export async function run() {}\n";
const RED = "export const id = 'x/T2'; export const tests = ['x/F1']; export const title = 't'; export async function run() { throw new Error('red by its own assertion'); }\n";
const HELD = JSON.stringify({ schema: 'kaal-change/planned-red@1', entries: [{ id: 'test/cases.test.mjs > Cases > 02-requirements/F1/T2.test.mjs', reference: 'x/C1' }] });
export async function run() {
  const root = mkdtempSync(join(tmpdir(), 'held-'));
  try {
    mkdirSync(join(root, 'test'), { recursive: true });
    cpSync(join(pkg, 'test/cases.test.mjs'), join(root, 'test/cases.test.mjs'));
    put(root, 'package.json', JSON.stringify({ type: 'module' }));
    put(root, '02-requirements/F1/T1.test.mjs', GREEN);
    put(root, '02-requirements/F1/T2.test.mjs', RED);
    put(root, '00-changes/C1-a/planned-red.json', HELD);
    const base = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('NODE_TEST') && k !== 'KAAL_TESTING_CASE'));
    const go = (extra) => { const r = spawnSync(process.execPath, ['--test', 'test/cases.test.mjs'], { cwd: root, encoding: 'utf8', timeout: 120000, env: { ...base, ...extra } }); return { status: r.status, out: `${r.stdout}${r.stderr}` }; };
    const alone = go({});
    assert.equal(alone.status, 0, 'Node alone ran the held Case');
    assert.match(alone.out, /02-requirements\/F1\/T2\.test\.mjs[\s\S]*(skip|held)|(skip|held)[\s\S]*02-requirements\/F1\/T2\.test\.mjs/i, 'Node alone did not name the held Case as held');
    const lane = go({ KAAL_TESTING_CASE: join(root, 'test/cases.test.mjs') });
    assert.notEqual(lane.status, 0, 'Testing did not run the held Case: the run passed');
    assert.match(lane.out, /red by its own assertion/, 'the held Case did not fail by its own assertion under Testing');
  } finally { rmSync(root, { recursive: true, force: true }); }
}

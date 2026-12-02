// Case controls/T1890 tests: controls/F248
import assert from 'node:assert/strict';
import { cpSync, existsSync, readdirSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T1890';
export const tests = ['controls/F248'];
export const title = 'the package test runs its Cases with Node alone: a passing Case passes, a failing Case fails the run, a Case that a Change\'s own register lists is not run there and is named as held elsewhere, no Case file is parked as .red.mjs, and the package holds no central register and no judge of observed RED';
const put = (root, path, text) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); };
const GREEN = "export const id = 'x/T1'; export const tests = ['x/F1']; export const title = 't'; export async function run() {}\n";
const HELD = (_change, c) => JSON.stringify({ schema: 'kaal-change/planned-red@1', entries: [{ id: `test/cases.test.mjs > Cases > ${c}`, reference: `x/${_change}` }] });
const RED = "export const id = 'x/T2'; export const tests = ['x/F1']; export const title = 't'; export async function run() { throw new Error('red'); }\n";
const find = (dir, out = []) => { for (const e of readdirSync(dir, { withFileTypes: true })) { const p = join(dir, e.name); if (e.isDirectory()) { if (e.name !== 'node_modules') find(p, out); } else out.push(p); } return out; };
export async function run() {
  for (const gone of ['test/lane.mjs', 'test/lib/judge-lane.mjs', 'test/lib/changes-of.mjs', 'test/plan-register.json']) assert.ok(!existsSync(join(pkg, gone)), `${gone} is still in the package: observed RED is judged in Engineering's placement`);
  const json = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));
  const script = json.scripts?.test;
  assert.equal(typeof script, 'string', 'the package has no test script');
  assert.doesNotMatch(script, /lane|register|kaal-/, 'the test script still runs a lane or reaches another package');
  assert.match(script, /^node /, 'the test script is not Node alone');
  // The runner over made-up Cases, in a copy of the package's own runner.
  const runIn = (files) => {
    const root = mkdtempSync(join(tmpdir(), 'plain-'));
    try {
      mkdirSync(join(root, 'test'), { recursive: true });
      cpSync(join(pkg, 'test/cases.test.mjs'), join(root, 'test/cases.test.mjs'));
      put(root, 'package.json', JSON.stringify({ type: 'module' }));
      for (const [path, text] of Object.entries(files)) put(root, path, text);
      const r = spawnSync(process.execPath, ['--test', 'test/cases.test.mjs'], { cwd: root, encoding: 'utf8', timeout: 120000, env: Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('NODE_TEST') && k !== 'KAAL_TESTING_CASE')) });
      return { status: r.status, out: `${r.stdout}${r.stderr}` };
    } finally { rmSync(root, { recursive: true, force: true }); }
  };
  assert.equal(runIn({ '02-requirements/F1/T1.test.mjs': GREEN }).status, 0, 'a passing Case did not pass');
  assert.notEqual(runIn({ '02-requirements/F1/T1.test.mjs': GREEN, '02-requirements/F1/T2.test.mjs': RED }).status, 0, 'a failing Case did not fail the run');
  // A Change's own register: the Case it lists is not run here, and is named as held elsewhere, never silently dropped.
  const held = runIn({ '02-requirements/F1/T1.test.mjs': GREEN, '02-requirements/F1/T2.test.mjs': RED, '00-changes/C1-a/planned-red.json': HELD('C1', '02-requirements/F1/T2.test.mjs') });
  assert.equal(held.status, 0, 'a Case a Change registers was run, or the run failed');
  assert.match(held.out, /02-requirements\/F1\/T2\.test\.mjs/, 'the held Case is not named');
  assert.match(held.out, /skip|held|todo/i, 'the held Case is not marked as held elsewhere');
  // Nothing is parked: no Case file of the package ends in .red.mjs, and a stray one is never run.
  assert.ok(!find(pkg).some((f) => /\.red\.mjs$/.test(f)), 'a Case is parked as .red.mjs: a PLAN lists its red Cases in its Change\'s register');
}

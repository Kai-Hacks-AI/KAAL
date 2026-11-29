// Case controls/T1890 tests: controls/F248
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T1890';
export const tests = ['controls/F248'];
export const title = 'the package test runs its Cases with Node alone: a passing Case passes, a failing Case fails the run, a Case parked as .red.mjs is never run, and the package holds no register of expected failures and no judge of observed RED';
const put = (root, path, text) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); };
const GREEN = "export const id = 'x/T1'; export const tests = ['x/F1']; export const title = 't'; export async function run() {}\n";
const RED = "export const id = 'x/T2'; export const tests = ['x/F1']; export const title = 't'; export async function run() { throw new Error('red'); }\n";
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
      const r = spawnSync(process.execPath, ['--test', 'test/cases.test.mjs'], { cwd: root, encoding: 'utf8', timeout: 120000, env: Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('NODE_TEST'))) });
      return { status: r.status, out: `${r.stdout}${r.stderr}` };
    } finally { rmSync(root, { recursive: true, force: true }); }
  };
  assert.equal(runIn({ '02-requirements/F1/T1.test.mjs': GREEN }).status, 0, 'a passing Case did not pass');
  assert.notEqual(runIn({ '02-requirements/F1/T1.test.mjs': GREEN, '02-requirements/F1/T2.test.mjs': RED }).status, 0, 'a failing Case did not fail the run');
  const parked = runIn({ '02-requirements/F1/T1.test.mjs': GREEN, '02-requirements/F1/T2.red.mjs': RED });
  assert.equal(parked.status, 0, 'a parked Case was run');
  assert.ok(!parked.out.includes('T2.red'), 'a parked Case appears in the run');
}

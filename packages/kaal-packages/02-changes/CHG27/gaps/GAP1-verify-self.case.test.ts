/*---
id: TC63
guid: 1c7e4a92-8d05-4b3f-96a1-e2f0b5d8c347
verifies: [7b3c0e58-92d1-4a6f-8e47-1d5a6c9f2b03]
---*/
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { setup } from '../../../11-requirements/fixtures/pick-pack.ts';

// The contract belongs to SHARES; without the library this observation is UNKNOWN (skipped), never GREEN.
let shares: any;
try {
  shares = await import('@kaihacksai/kaal-shares');
} catch {
  shares = undefined;
}
const resultOf = (run: { stdout: string }) => JSON.parse(run.stdout.trim().split('\n').pop() ?? '');
const shipped = (dir: string) => join(dir, 'skills', 'kaal-packages', '11-requirements');
const manifestOf = (dir: string) => JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));

test('TC63 verifies CHG27/GAP1: verify self on the installed package runs its shipped Cases and passes, offline', { skip: !shares }, context => {
  const { installed, command } = setup(context);
  assert.equal(manifestOf(installed).kaal?.selfCheck, undefined, 'no manifest key is introduced: the location convention of HOSTS is used');
  assert.ok(existsSync(shipped(installed)), 'the installed package ships its Cases in the 11-requirements folder inside its Skill');
  const run = command('verify', 'self');
  const result = resultOf(run);
  assert.deepEqual(shares.problemsOf(result), []);
  assert.equal(run.status, shares.exitCodeOf(result));
  assert.equal(run.status, 0, run.stderr || run.stdout);
  assert.ok(result.detail.cases > 0, 'it ran at least one shipped Case');
  assert.equal(result.detail.failed.length, 0);
});

test('TC63 verifies CHG27/GAP1: a failing shipped Case is FAIL; a skipped Case and no shipped Case are UNKNOWN, never PASS', { skip: !shares }, context => {
  const { work, installed } = setup(context);
  const copy = (name: string) => {
    const dir = join(work, name);
    cpSync(installed, dir, { recursive: true });
    return dir;
  };
  const cli = (dir: string, ...args: string[]) => spawnSync(process.execPath, [join(dir, manifestOf(dir).bin['kaal-packages']), ...args], { encoding: 'utf8' });
  const failing = copy('self-fail');
  const folder = shipped(failing);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, 'broken.test.js'), "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\ntest('broken', () => assert.equal(1, 2));\n");
  const failed = cli(failing, 'verify', 'self');
  assert.equal(resultOf(failed).outcome, 'FAIL');
  assert.equal(failed.status, shares.exitCodeOf(resultOf(failed)));

  const skipped = copy('self-skipped');
  writeFileSync(join(shipped(skipped), 'skipped.test.js'), "import { test } from 'node:test';\ntest('not run', { skip: true }, () => {});\n");
  const notRun = cli(skipped, 'verify', 'self');
  assert.equal(resultOf(notRun).outcome, 'UNKNOWN', 'a Case that did not run is never a pass');
  assert.equal(notRun.status, shares.exitCodeOf(resultOf(notRun)));

  const empty = copy('self-empty');
  rmSync(shipped(empty), { recursive: true, force: true });
  const unknown = cli(empty, 'verify', 'self');
  assert.equal(resultOf(unknown).outcome, 'UNKNOWN', 'no shipped Case is UNKNOWN');
  assert.equal(unknown.status, shares.exitCodeOf(resultOf(unknown)));
});

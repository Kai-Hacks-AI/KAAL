/*---
id: TC632
guid: 28dd4ab8-c93b-4a60-9c1d-5bbb583e8772
verifies: [a6bf093b-fc9e-4726-8c98-3aee0635af3f]
---*/
// Block Test Case of CHG45: it dies with the Change. GREEN means the DO may start. It runs the real CHANGES command as it is on main, never the checkout, so a PLAN that only mentions the type cannot satisfy it.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const run = (cwd: string, cmd: string, ...a: string[]) => spawnSync(cmd, a, { cwd, encoding: 'utf8' });

// The CHANGES package exactly as origin/main holds it, extracted into a temporary folder.
const mainPackage = () => {
  if (run(repo, 'git', 'rev-parse', '--verify', '--quiet', 'origin/main').status !== 0) assert.fail('UNKNOWN: origin/main is not available here, so main cannot be asked');
  const dir = mkdtempSync(join(tmpdir(), 'chg45-changes-'));
  const tar = spawnSync('bash', ['-c', `git archive origin/main packages/kaal-changes | tar -x -C "${dir}"`], { cwd: repo, encoding: 'utf8' });
  assert.equal(tar.status, 0, 'the package of main can be extracted: ' + tar.stderr);
  // The command bundles SHARES (a bundled dependency): it is taken from the installed copy beside the checkout. Without it the command cannot run, which is UNKNOWN, never a pass.
  const shares = join(repo, 'packages/kaal-releases/node_modules/@kaihacksai/kaal-shares');
  if (!existsSync(shares)) assert.fail('UNKNOWN: no installed SHARES to run the command of main with');
  mkdirSync(join(dir, 'packages/kaal-changes/node_modules/@kaihacksai'), { recursive: true });
  symlinkSync(shares, join(dir, 'packages/kaal-changes/node_modules/@kaihacksai/kaal-shares'));
  return join(dir, 'packages/kaal-changes/13-source/skills/kaal-changes/scripts/kaal-changes.ts');
};

test('BLK2: the CHANGES command of main knows the type standard sync and says so in its help', () => {
  const bin = mainPackage();
  const help = run(repo, process.execPath, '--experimental-strip-types', bin, 'help');
  assert.equal(help.status, 0, 'help runs: ' + help.stderr);
  assert.match(help.stdout, /standard[: ]sync/i, 'the help of main names the type');
});

test('BLK2: the command of main accepts `verify standard sync` as a verb (not an unknown verb, which is an ERROR)', () => {
  const bin = mainPackage();
  const r = run(repo, process.execPath, '--experimental-strip-types', bin, 'verify', 'standard', 'sync');
  const out = r.stdout + r.stderr;
  assert.ok([0, 1, 2].includes(r.status ?? -1), 'a verdict of PASS, FAIL or UNKNOWN, got ' + r.status + ': ' + out);
  assert.doesNotMatch(out, /unknown (verb|command)|not a (verb|command)|usage:/i, 'main answers the verb, it does not reject it: ' + out);
  assert.match(out, /sync/i, 'the answer is about the sync type');
});

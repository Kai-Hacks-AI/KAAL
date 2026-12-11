/*---
id: TC632
guid: 28dd4ab8-c93b-4a60-9c1d-5bbb583e8772
verifies: [a6bf093b-fc9e-4726-8c98-3aee0635af3f]
---*/
// Block Test Case of CHG45: it dies with the Change. GREEN means the DO may start. It runs the real CHANGES command as it is on main, never the checkout, with valid base and head trees (ERROR stays the answer to a wrong call), so a PLAN that only mentions the type cannot satisfy it.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const run = (cwd: string, cmd: string, ...a: string[]) => spawnSync(cmd, a, { cwd, encoding: 'utf8' });

// The CHANGES package exactly as origin/main holds it, extracted into a temporary folder. Its command bundles SHARES, taken from the installed copy beside the checkout; without it nothing can run: UNKNOWN, never a pass.
const mainCommand = () => {
  if (run(repo, 'git', 'rev-parse', '--verify', '--quiet', 'origin/main').status !== 0) assert.fail('UNKNOWN: origin/main is not available here, so main cannot be asked');
  const dir = mkdtempSync(join(tmpdir(), 'chg45-changes-'));
  const tar = spawnSync('bash', ['-c', `git archive origin/main packages/kaal-changes | tar -x -C "${dir}"`], { cwd: repo, encoding: 'utf8' });
  assert.equal(tar.status, 0, 'the package of main can be extracted: ' + tar.stderr);
  const shares = join(repo, 'packages/kaal-releases/node_modules/@kaihacksai/kaal-shares');
  if (!existsSync(shares)) assert.fail('UNKNOWN: no installed SHARES to run the command of main with');
  mkdirSync(join(dir, 'packages/kaal-changes/node_modules/@kaihacksai'), { recursive: true });
  symlinkSync(shares, join(dir, 'packages/kaal-changes/node_modules/@kaihacksai/kaal-shares'));
  return join(dir, 'packages/kaal-changes/13-source/skills/kaal-changes/scripts/kaal-changes.ts');
};
const put = (root: string, f: string, text: string) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); };
const verify = (bin: string, kind: string, base: string, head: string) => {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, ['--experimental-strip-types', bin, 'verify', 'standard', kind, '--base', base, '--head', head], { encoding: 'utf8', env });
  return { code: r.status, out: r.stdout + r.stderr };
};

// The same shape as the Case of `verify standard wire` on main: two trees, base = main with a space, head = the delivery.
const trees = (into: string) => {
  const make = () => { const d = mkdtempSync(join(tmpdir(), 'chg45-tree-')); put(d, 'gov/.kaal/config/changes.conf', 'standard:sync\n'); put(d, 'src/a.yml', 'name: a\n'); return d; };
  const base = make(); const head = make(); put(head, `${into}/a.yml`, 'name: a\n');
  return { base, head };
};

test('BLK2: the command of main judges a SYNC on two trees: a copy of main into the space passes (exit 0)', () => {
  const bin = mainCommand(); const { base, head } = trees('gov');
  const r = verify(bin, 'sync', base, head);
  assert.equal(r.code, 0, 'PASS (0) is the verdict of a copy into a space whose changes.conf lists standard:sync; got ' + r.code + ': ' + r.out);
});

test('BLK2: ... and the same copy outside the space fails (exit 1), so the verdict is a judgement and not a constant', () => {
  const bin = mainCommand(); const { base, head } = trees('elsewhere');
  const r = verify(bin, 'sync', base, head);
  assert.equal(r.code, 1, 'FAIL (1) is the verdict of a copy outside every space; got ' + r.code + ': ' + r.out);
});

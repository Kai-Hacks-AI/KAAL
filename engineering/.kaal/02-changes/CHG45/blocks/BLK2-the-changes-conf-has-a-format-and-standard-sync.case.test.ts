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

// SYNC is judged against main, independently of governed spaces and of any changes.conf (CHANGES CHG13, REQ25): three trees, the collector before the SYNC (base), after it (head) and main.
const trees = (headFile: string) => {
  const make = (files: Record<string, string>) => { const d = mkdtempSync(join(tmpdir(), 'chg45-tree-')); for (const [f, t] of Object.entries(files)) put(d, f, t); return d; };
  const main = make({ 'docs/a.md': 'from main\n', 'src/b.yml': 'name: b\n' });
  const base = make({ 'docs/a.md': 'older\n', 'src/b.yml': 'name: b\n' });
  const head = make({ 'docs/a.md': headFile, 'src/b.yml': 'name: b\n' });
  return { base, head, main };
};
const sync = (bin: string, t: { base: string; head: string; main: string }) => {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, ['--experimental-strip-types', bin, 'verify', 'standard', 'sync', '--base', t.base, '--head', t.head, '--main', t.main], { encoding: 'utf8', env });
  return { code: r.status, out: r.stdout + r.stderr };
};

test('BLK2: a SYNC whose every changed path ends up exactly as on main passes (exit 0), with no governed space and no changes.conf', () => {
  const r = sync(mainCommand(), trees('from main\n'));
  assert.equal(r.code, 0, 'PASS (0) for a path that ends up as main holds it; got ' + r.code + ': ' + r.out);
});

test('BLK2: a SYNC that combines both sides on a path fails (exit 1), so the verdict is a judgement and not a constant', () => {
  const r = sync(mainCommand(), trees('from main\nand the collector\'s own line\n'));
  assert.equal(r.code, 1, 'FAIL (1) for a path that is not as on main; got ' + r.code + ': ' + r.out);
});

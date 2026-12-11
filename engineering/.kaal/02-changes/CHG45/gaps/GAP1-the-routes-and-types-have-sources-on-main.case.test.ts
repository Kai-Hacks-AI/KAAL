/*---
id: TC633
guid: 44dc9b2d-2796-42d2-a4d9-1f1700796fee
verifies: [10a3b099-0707-41a6-9edc-e99ec087469f]
---*/
// Change Test Case of CHG45: it dies with the Change. The two sources are read as files and the release source is judged by the real RELEASES command.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const dir = join(repo, 'engineering/13-source/github/config');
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

const line = join(repo, 'engineering/13-source/github/scripts/route-line.sh');
const read = (f: string) => (existsSync(join(dir, f)) ? readFileSync(join(dir, f), 'utf8') : '');
// The active entries of a conf: a comment (a whole line or the tail of a line) is never an entry.
const active = (text: string) => text.split('\n').map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean);

test('GAP1: the release source holds the wire route and the sync route and the real command reads it', () => {
  const conf = read('release.github.conf');
  assert.ok(conf, 'release.github.conf exists');
  assert.deepEqual(active(conf), ['any -> wire/* -> main', 'main -> kaal/**'], 'exactly these active routes, nothing else');
  const root = mkdtempSync(join(tmpdir(), 'chg45-'));
  const pkg = join(repo, 'packages/kaal-releases');
  cpSync(pkg, join(root, 'packages/kaal-releases'), { recursive: true, filter: (s) => s !== join(pkg, 'dist') });
  mkdirSync(join(root, '.github/.kaal/config'), { recursive: true });
  writeFileSync(join(root, '.github/.kaal/config/release.conf'), conf);
  const ask = (from: string, into: string) => {
    writeFileSync(join(root, 'changed.txt'), '.github/workflows/a.yml\n');
    return spawnSync('bash', [line, root, from, into, join(root, 'changed.txt')], { encoding: 'utf8' }).stdout;
  };
  assert.match(ask('main', 'kaal/engineering/x'), /route: PASS/);
  assert.match(ask('feature/x', 'kaal/engineering/x'), /route: FAIL/);
});

test('GAP1: the changes source names the three types', () => {
  const conf = read('changes.github.conf');
  assert.ok(conf, 'changes.github.conf exists');
  const tokens = active(conf).flatMap((l) => l.split(/[=,\s]+/)).filter(Boolean);
  for (const t of ['standard:wire', 'standard:sync', 'emergency']) assert.ok(tokens.includes(t), 'an active entry names ' + t + ' (a comment does not count)');
  assert.deepEqual(tokens.filter((t) => /^(standard|emergency|normal)/.test(t)).sort(), ['emergency', 'standard:sync', 'standard:wire'], 'no other type is active');
});

test('GAP1: CHANGES accepts the changes source as its configuration (supplier contract): the conf, placed as the base conf of .github/, governs a copy of main into .github/', () => {
  const conf = read('changes.github.conf');
  assert.ok(conf, 'changes.github.conf exists');
  const bin = mainCommand();
  const make = () => { const d = mkdtempSync(join(tmpdir(), 'chg45-tree-')); put(d, '.github/.kaal/config/changes.conf', conf); put(d, 'src/a.yml', 'name: a\n'); return d; };
  const base = make(); const head = make(); put(head, '.github/a.yml', 'name: a\n');
  const ok = verify(bin, 'wire', base, head);
  assert.equal(ok.code, 0, 'the command of main reads the source and passes a copy into .github/: ' + ok.out);
  const outside = make(); put(outside, 'elsewhere/a.yml', 'name: a\n');
  assert.equal(verify(bin, 'wire', base, outside).code, 1, 'a copy outside every space is refused under the same conf');
});


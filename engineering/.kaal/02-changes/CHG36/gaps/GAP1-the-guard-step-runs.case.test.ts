/*---
id: TC613
guid: 73e61e87-91f7-4ea4-adc8-fbae8ce2861c
verifies: [2def7701-88a4-4020-b34c-fe9473c46491]
---*/
// Change Case of CHG36: it dies with the Change. It runs the guard step text of the workflow in a temporary repository with the real layout.
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const wf = readFileSync(new URL('../../../../13-source/github/workflows/kaal-publishing.yml', import.meta.url), 'utf8').split('\n');
const publishing = new URL('../../../config/publishing.json', import.meta.url).pathname;
// The actual HOSTS rc.1 authorization: its fields are the valid case. Only the source revision is replaced, by the commit of the temporary repository.
const real = JSON.parse(readFileSync(new URL('../../../../../packages/kaal-hosts/02-releases/0/0/1/rc.1/authorization.json', import.meta.url), 'utf8'));

// The step text: the lines of its run block, from "id: guard" to the next step.
const stepText = () => {
  const start = wf.findIndex((l) => /^\s+id: guard\s*$/.test(l));
  assert.ok(start > -1, 'the guard step exists');
  const run = wf.findIndex((l, i) => i > start && /^\s+run: \|\s*$/.test(l));
  const base = wf[run].length - wf[run].trimStart().length;
  const body: string[] = [];
  for (let i = run + 1; i < wf.length; i++) {
    const ind = wf[i].length - wf[i].trimStart().length;
    if (wf[i].trim() !== '' && ind <= base) break;
    body.push(wf[i].slice(base + 2));
  }
  return body.join('\n');
};

const git = (cwd: string, ...a: string[]) => { const r = spawnSync('git', a, { cwd, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };

// A repository with the layout of the real one: a package, a source commit, then the authorization. `tweak` makes an invalid case.
type Tweak = { auth?: (a: any) => void; afterSource?: (root: string) => void; ref?: string; folder?: string; noAuth?: boolean; mode?: 'stage' | 'confirm' };
const attempt = (t: Tweak = {}) => {
  const root = mkdtempSync(join(tmpdir(), 'chg36-'));
  git(root, 'init', '-q', '-b', 'main'); git(root, 'config', 'user.email', 'a@b.c'); git(root, 'config', 'user.name', 'x');
  const pkg = 'packages/kaal-hosts';
  mkdirSync(join(root, pkg), { recursive: true }); mkdirSync(join(root, 'engineering/.kaal/config'), { recursive: true });
  writeFileSync(join(root, pkg, 'package.json'), JSON.stringify({ name: real.name, version: real.version }));
  cpSync(publishing, join(root, 'engineering/.kaal/config/publishing.json'));
  git(root, 'add', '.'); git(root, 'commit', '-qm', 'source');
  const source = git(root, 'rev-parse', 'HEAD');
  const auth = { ...real, sourceRevision: source }; t.auth?.(auth);
  const folder = t.folder ?? pkg + '/02-releases/0/0/1/rc.1';
  mkdirSync(join(root, folder), { recursive: true });
  writeFileSync(join(root, folder, t.noAuth ? '.gitkeep' : 'authorization.json'), t.noAuth ? '' : JSON.stringify(auth));
  git(root, 'add', '.'); git(root, 'commit', '-qm', 'authorization');
  t.afterSource?.(root);
  const head = git(root, 'rev-parse', 'HEAD');
  writeFileSync(join(root, 'guard.sh'), stepText());
  const out = join(root, 'out'), sum = join(root, 'sum');
  const r = spawnSync('bash', ['guard.sh'], { cwd: root, encoding: 'utf8', env: { ...process.env, MODE: t.mode ?? 'stage', PACKAGE: pkg, AUTHORIZATION: folder + '/authorization.json', GITHUB_REF: t.ref ?? 'refs/heads/main', GITHUB_SHA: head, HEAD_REV: head, GITHUB_OUTPUT: out, GITHUB_STEP_SUMMARY: sum } });
  let lines: string[] = []; try { lines = readFileSync(out, 'utf8').split('\n'); } catch { /* nothing written */ }
  const get = (k: string) => lines.find((l) => l.startsWith(k + '='))?.slice(k.length + 1);
  return { status: r.status, err: r.stderr, decision: get('decision') ? JSON.parse(get('decision')!) : undefined, folder: get('release_folder') };
};
const run = (mode: 'stage' | 'confirm') => attempt({ mode });

test('GAP1: the guard step runs in stage mode and states its decision', () => {
  const r = run('stage');
  assert.equal(r.status, 0, r.err);
  assert.deepEqual(r.decision.rows.map((x: any) => [x.name, x.runs]), [['prepare publishing', true], ['stage publishing', true], ['confirm publishing', false]]);
  assert.equal(r.decision.distTag, 'next');
  assert.equal(r.folder, 'packages/kaal-hosts/02-releases/0/0/1/rc.1');
});

test('GAP1: the guard step runs in confirm mode and states its decision', () => {
  const r = run('confirm');
  assert.equal(r.status, 0, r.err);
  assert.deepEqual(r.decision.rows.map((x: any) => [x.name, x.runs]), [['prepare publishing', true], ['stage publishing', false], ['confirm publishing', true]]);
});

// Refusals: each invalid case must be refused (exit 1, FAIL named, no decision written), so nothing downstream can run.
const refused = (name: string, t: Tweak, cause: RegExp) => test('GAP1: refused, ' + name, () => {
  const r = attempt(t);
  assert.equal(r.status, 1, r.err);
  assert.match(r.err, /^FAIL: /m);
  assert.match(r.err, cause);
  assert.equal(r.decision, undefined, 'no decision is written for a refused run');
});
refused('not run from main', { ref: 'refs/heads/other' }, /only refs\/heads\/main/);
refused('no authorization file', { noAuth: true }, /does not exist/);
refused('source revision is not a 40-character SHA', { auth: (a) => { a.sourceRevision = 'beac57b'; } }, /40-character/);
refused('source revision is not a commit of the repository', { auth: (a) => { a.sourceRevision = 'a'.repeat(40); } }, /not a commit/);
refused('package changed after the source revision', { afterSource: (root) => { writeFileSync(join(root, 'packages/kaal-hosts/package.json'), JSON.stringify({ name: real.name, version: real.version, changed: true })); git(root, 'commit', '-qam', 'later'); } }, /changed after the source revision/);
refused('authorization is not at the place of its version', { folder: 'packages/kaal-hosts/02-releases/0/0/1/rc.2' }, /not at the place of version/);
refused('prerelease under latest', { auth: (a) => { a.distTag = 'latest'; } }, /never latest/);
refused('no dist-tag', { auth: (a) => { delete a.distTag; } }, /dist-tag/);
refused('registry is not the configured one', { auth: (a) => { a.registry = 'https://registry.example.test/'; a.destination = a.registry; } }, /registry that publishing\.json does not/);
refused('destination is not the registry', { auth: (a) => { a.destination = 'https://registry.example.test/'; } }, /destination is not its registry/);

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

const wf = readFileSync(new URL('../../../wiring/workflows/kaal-publishing.yml', import.meta.url), 'utf8').split('\n');
const publishing = new URL('../../../config/publishing.json', import.meta.url).pathname;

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

// A repository with the layout of the real one: a package, a source commit, then the authorization.
const repo = () => {
  const root = mkdtempSync(join(tmpdir(), 'chg36-'));
  git(root, 'init', '-q', '-b', 'main'); git(root, 'config', 'user.email', 'a@b.c'); git(root, 'config', 'user.name', 'x');
  mkdirSync(join(root, 'packages/kaal-x'), { recursive: true }); mkdirSync(join(root, 'engineering/.kaal/config'), { recursive: true });
  writeFileSync(join(root, 'packages/kaal-x/package.json'), JSON.stringify({ name: '@kaihacksai/kaal-x', version: '0.0.1-rc.1' }));
  cpSync(publishing, join(root, 'engineering/.kaal/config/publishing.json'));
  git(root, 'add', '.'); git(root, 'commit', '-qm', 'source');
  const source = git(root, 'rev-parse', 'HEAD');
  const reg = JSON.parse(readFileSync(publishing, 'utf8')).registry;
  const folder = 'packages/kaal-x/02-releases/0/0/1/rc.1';
  mkdirSync(join(root, folder), { recursive: true });
  writeFileSync(join(root, folder, 'authorization.json'), JSON.stringify({ name: '@kaihacksai/kaal-x', version: '0.0.1-rc.1', registry: reg, destination: reg, distTag: 'next', sourceRevision: source }));
  git(root, 'add', '.'); git(root, 'commit', '-qm', 'authorization');
  return { root, head: git(root, 'rev-parse', 'HEAD'), folder };
};

const run = (mode: 'stage' | 'confirm') => {
  const { root, head, folder } = repo();
  writeFileSync(join(root, 'guard.sh'), stepText());
  const out = join(root, 'out'), sum = join(root, 'sum');
  const r = spawnSync('bash', ['guard.sh'], { cwd: root, encoding: 'utf8', env: { ...process.env, MODE: mode, PACKAGE: 'packages/kaal-x', AUTHORIZATION: folder + '/authorization.json', GITHUB_REF: 'refs/heads/main', GITHUB_SHA: head, HEAD_REV: head, GITHUB_OUTPUT: out, GITHUB_STEP_SUMMARY: sum } });
  const lines = readFileSync(out, 'utf8').split('\n');
  const get = (k: string) => lines.find((l) => l.startsWith(k + '='))?.slice(k.length + 1);
  return { status: r.status, err: r.stderr, decision: get('decision') ? JSON.parse(get('decision')!) : undefined, folder: get('release_folder') };
};

test('GAP1: the guard step runs in stage mode and states its decision', () => {
  const r = run('stage');
  assert.equal(r.status, 0, r.err);
  assert.deepEqual(r.decision.rows.map((x: any) => [x.name, x.runs]), [['prepare publishing', true], ['stage publishing', true], ['confirm publishing', false]]);
  assert.equal(r.decision.distTag, 'next');
  assert.equal(r.folder, 'packages/kaal-x/02-releases/0/0/1/rc.1');
});

test('GAP1: the guard step runs in confirm mode and states its decision', () => {
  const r = run('confirm');
  assert.equal(r.status, 0, r.err);
  assert.deepEqual(r.decision.rows.map((x: any) => [x.name, x.runs]), [['prepare publishing', true], ['stage publishing', false], ['confirm publishing', true]]);
});

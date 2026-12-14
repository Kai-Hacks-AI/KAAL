/*---
id: TC679
guid: 176b42b8-828a-4fed-bf22-3ec848ed3e1f
verifies: [9b98e0fa-38a2-470d-9a6d-4ae6644aa746]
---*/
// Change Test Case of CHG61: it dies with the Change. The real step body of the workflow source runs against a fake script.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const dir = new URL('../../../../../engineering/13-source/github/', import.meta.url).pathname;
const wf = join(dir, 'workflows/kaal-packages.yml');
const source = () => readFileSync(wf, 'utf8');
// The marked step is cut out of the workflow source and run on a synthetic checkout: the real step body, a fake script. Fake the environment, not the behaviour.
const block = () => {
  const w = source(); const a = w.indexOf('# hint-begin'); const b = w.indexOf('# hint-end', a);
  assert.ok(a >= 0 && b > a, 'the marked step is found');
  return w.slice(a, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
};
const runStep = (script: string | null, opts: { path?: string } = {}) => {
  const r = mkdtempSync(join(tmpdir(), 'chg61-'));
  mkdirSync(join(r, '.github/scripts'), { recursive: true });
  if (script !== null) writeFileSync(join(r, '.github/scripts/outdated-hint.sh'), script);
  writeFileSync(join(r, 'kaal-changed.txt'), 'packages/kaal-guides/package.json\n');
  const summary = join(r, 'summary.md'); writeFileSync(summary, '');
  const s = spawnSync('bash', ['-c', block()], { cwd: r, encoding: 'utf8', env: { ...process.env, GITHUB_STEP_SUMMARY: summary, RUNNER_TEMP: r, PATH: opts.path ?? `${dirname(process.execPath)}:${process.env.PATH}` } });
  return { code: s.status, out: s.stdout, summary: readFileSync(summary, 'utf8') };
};
test('GAP1: the workflow source exists, named KAAL packages, with its first fixed information row', () => {
  const w = source();
  assert.match(w, /^name: KAAL packages$/m);
  assert.match(w, /^on:\n  pull_request:/m); assert.doesNotMatch(w, /pull_request_target|workflow_run|schedule:/);
  assert.match(w, /^permissions:\n  contents: read$/m); assert.doesNotMatch(w, /secrets\./);
  assert.match(w, /^    name: open packages dependencies$/m); for (const m of w.matchAll(/^    name: (.*)$/gm)) assert.doesNotMatch(m[1], /\$\{\{/, 'every row has a fixed name'); // more rows may come later, each by its own Change
  assert.doesNotMatch(w, /\$\{\{ *matrix/);
});
test('GAP1: every action is pinned by commit SHA with its version in a comment, and the step calls the script on the changed paths', () => {
  const w = source();
  for (const m of w.matchAll(/^\s+- uses: (\S+)(.*)$/gm)) { assert.match(m[1], /@[0-9a-f]{40}$/, m[1] + ' is pinned by SHA'); assert.match(m[2], /# v?\d/, m[1] + ' states its version'); }
  assert.match(block(), /bash \.github\/scripts\/outdated-hint\.sh \. kaal-changed\.txt/);
});

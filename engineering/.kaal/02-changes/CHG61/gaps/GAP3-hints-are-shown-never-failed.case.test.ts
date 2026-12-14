/*---
id: TC681
guid: 090d72e2-191d-412d-8b48-bc011f929f50
verifies: [4c4315ce-916c-4d02-bcfe-cc32689bff43]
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
const lines = ['hint: kaal-guides: typescript 5.4.0 -> 5.9.2 (outdated)', 'hint: kaal-guides: sigstore is current', 'hint: engineering/13-source/github/workflows/x.yml: actions/checkout v7.0.1 -> v7.2.0 (outdated pin)'];
test('GAP3: every printed line reaches the summary and the log verbatim and in order, and the step exits 0', () => {
  const a = runStep('cat <<\'EOF\'\n' + lines.join('\n') + '\nEOF\n'); assert.equal(a.code, 0);
  const at = lines.map((l) => a.summary.indexOf(l)); assert.ok(at.every((i) => i >= 0), a.summary); assert.deepEqual([...at].sort((x, y) => x - y), at);
  for (const l of lines) assert.ok(a.out.includes(l), 'the log shows ' + l);
  assert.ok(!a.summary.includes('UNKNOWN'), 'a reader that ran does not say UNKNOWN');
});
test('GAP3: a delivery with nothing to check says so and exits 0', () => {
  const a = runStep('echo "hint: nothing to check (no package and no workflow source touched)"\n'); assert.equal(a.code, 0); assert.ok(a.summary.includes('nothing to check'));
});

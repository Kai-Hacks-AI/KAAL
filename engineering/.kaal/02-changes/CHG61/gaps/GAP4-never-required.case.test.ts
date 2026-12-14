/*---
id: TC682
guid: 51b9466d-d8ae-4d55-be14-2340f6ee4cf9
verifies: [508420e7-db28-43ce-9a71-db2ef904f72a]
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
test('GAP4: no other workflow waits for the row, none aggregates it, no ruleset source requires it', () => {
  const files = readdirSync(join(dir, 'workflows')).filter((f) => f.endsWith('.yml') && f !== 'kaal-packages.yml');
  for (const f of files) { const t = readFileSync(join(dir, 'workflows', f), 'utf8'); assert.doesNotMatch(t, /open packages dependencies|KAAL packages/, f); }
  const rulesets = join(dir, 'rulesets');
  for (const f of readdirSync(rulesets)) { const t = readFileSync(join(rulesets, f), 'utf8'); assert.doesNotMatch(t, /open packages dependencies|KAAL packages/, f); }
});
test('GAP4: the job hides no failure', () => {
  assert.doesNotMatch(source(), /continue-on-error|\|\| true\b/);
  assert.ok(existsSync(wf));
});

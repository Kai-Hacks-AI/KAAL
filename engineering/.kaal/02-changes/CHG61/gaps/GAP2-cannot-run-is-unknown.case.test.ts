/*---
id: TC680
guid: b688cb8f-ee12-4451-80dc-1259e3ed65e2
verifies: [35502bf9-e33a-43c1-9e75-157b760dc0b7]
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
const UNKNOWN = 'hint: UNKNOWN (the reader could not run)';
test('GAP2: a missing script is UNKNOWN in the summary and the step exits 0', () => {
  const a = runStep(null); assert.equal(a.code, 0); assert.match(a.summary, new RegExp(UNKNOWN.replace(/[()]/g, '\\$&')));
});
for (const code of [1, 2, 3, 7, 127]) {
  test('GAP2: a script that exits ' + code + ' is UNKNOWN in the summary and the step exits 0', () => {
    const a = runStep('echo "partial"\nexit ' + code + '\n'); assert.equal(a.code, 0); assert.ok(a.summary.includes(UNKNOWN), a.summary);
  });
}
test('GAP2: a script that writes nothing is UNKNOWN, never an empty summary', () => {
  const a = runStep('exit 0\n'); assert.equal(a.code, 0); assert.ok(a.summary.includes(UNKNOWN), a.summary);
});
test('GAP2: a runner without node cannot answer and says UNKNOWN', () => {
  const bin = mkdtempSync(join(tmpdir(), 'chg61bin-'));
  for (const t of ['bash', 'cat', 'sed', 'tee', 'echo', 'mkdir', 'printf', 'dirname', 'grep', 'wc', 'test', 'rm']) { const p = spawnSync('bash', ['-c', 'command -v ' + t], { encoding: 'utf8' }).stdout.trim(); if (p) { try { symlinkSync(p, join(bin, t)); } catch {} } }
  const a = runStep('node -e "process.exit(0)"\n', { path: bin }); assert.equal(a.code, 0); assert.ok(a.summary.includes(UNKNOWN), a.summary);
});

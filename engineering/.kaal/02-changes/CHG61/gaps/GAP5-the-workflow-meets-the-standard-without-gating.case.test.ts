/*---
id: TC696
guid: 969c86e5-2e2b-4f0b-a1b0-163899f2d318
verifies: [ef007607-2485-40d8-b331-a8295abed03e]
---*/
// Change Test Case of CHG61 (amendment 1): it dies with the Change. The real step body of the workflow source runs against a fake script.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const wf = new URL('../../../../13-source/github/workflows/kaal-packages.yml', import.meta.url);
const source = () => readFileSync(wf, 'utf8');
const block = () => { const w = source(); const a = w.indexOf('# hint-begin'); const b = w.indexOf('# hint-end', a); assert.ok(a >= 0 && b > a); return w.slice(a, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n'); };
const run = (script: string | null) => {
  const r = mkdtempSync(join(tmpdir(), 'chg61s-')); mkdirSync(join(r, '.github/scripts'), { recursive: true });
  if (script !== null) writeFileSync(join(r, '.github/scripts/outdated-hint.sh'), script);
  writeFileSync(join(r, 'kaal-changed.txt'), 'packages/kaal-guides/package.json\n'); writeFileSync(join(r, 's.md'), ''); writeFileSync(join(r, 'o.txt'), '');
  const s = spawnSync('bash', ['-c', block()], { cwd: r, encoding: 'utf8', env: { ...process.env, GITHUB_STEP_SUMMARY: join(r, 's.md'), GITHUB_OUTPUT: join(r, 'o.txt'), RUNNER_TEMP: r, GITHUB_SHA: 'a'.repeat(40), PATH: `${dirname(process.execPath)}:${process.env.PATH}` } });
  const out = readFileSync(join(r, 'o.txt'), 'utf8'); const m = /^result=(.*)$/m.exec(out);
  return { code: s.status, result: m ? JSON.parse(m[1]) : null };
};
test('GAP5: an identify job outputs the decision as data, with changed, files and rows', () => {
  const w = source(); assert.match(w, /^    name: identify packages impact$/m); assert.match(w, /decision=/);
  for (const k of ['changed', 'files', 'rows']) assert.match(w, new RegExp('\\b' + k + ':'));
});
test('GAP5: the row outputs a result with outcome, counts, failed and artifact', () => {
  const a = run('echo "hint: up to date (1 dependencies checked)"\n'); assert.equal(a.code, 0); assert.ok(a.result);
  for (const k of ['outcome', 'counts', 'failed', 'artifact']) assert.ok(k in a.result, k);
  assert.equal(a.result.outcome, 'PASS'); assert.deepEqual(a.result.failed, []);
});
test('GAP5: a reader that could not run is UNKNOWN in the result and the step still exits 0', () => {
  const a = run(null); assert.equal(a.code, 0); assert.equal(a.result.outcome, 'UNKNOWN');
});
test('GAP5: nothing waits for the row and the workflow has no aggregate', () => { assert.doesNotMatch(source(), /aggregate|needs: *\[?open-packages-dependencies/); });

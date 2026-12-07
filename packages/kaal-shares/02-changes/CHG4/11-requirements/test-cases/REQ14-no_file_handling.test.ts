/*---
id: TC315
guid: fc441452-2c78-4da4-a607-fe46bc9dfa8a
verifies: [98dd2493-e322-4c48-a983-c508a38a365a]
---*/
// Target Case, RED until the DO makes `verify result` (REQ19, formerly `check`) read standard input and removes file handling. Built command only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { binRel, builtRoot } from './support.ts';

function check(root: string, input: string, args: string[] = []) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [join(root, binRel() ?? 'missing'), 'verify', 'result', ...args], { input, encoding: 'utf8', env });
  let result: any;
  try { result = JSON.parse((r.stdout ?? '').trim().split('\n').pop() ?? ''); } catch { result = {}; }
  return { status: r.status, result };
}

test('REQ14: check reads standard input and SHARES does no file handling', () => {
  const root = builtRoot();
  assert.ok(root, 'the built package holds the command');
  const good = JSON.stringify({ schema: 'kaal-shares/result@1', tool: 't', kind: 'deterministic', execution: 'COMPLETED', outcome: 'FAIL', diagnostics: [] });
  assert.equal(check(root, good, ['--exit', '1']).status, 0, 'a conforming result with the matching exit code passes');
  assert.equal(check(root, good, ['--exit', '0']).status, 1, 'a mismatching exit code fails');
  assert.equal(check(root, '{"hello":1}').status, 1, 'a non-conforming result fails');
  assert.equal(check(root, '').status, 2, 'empty input is UNKNOWN');
  assert.equal(check(root, good, ['result.json']).status, 3, 'a file argument is wrong usage');
  // The library and the command: `libs/` and `scripts/` of the Skill. What the Skill's evals ship as subjects (a sample command that reads a file on purpose) is not SHARES.
  const dir = join(root, 'skills', 'kaal-shares');
  const files = ['libs', 'scripts'].flatMap((d) => readdirSync(join(dir, d), { recursive: true, encoding: 'utf8' }).map((f) => join(d, f))).filter((f) => /\.(js|mjs)$/.test(f));
  assert.ok(files.length > 0, 'the built package holds JavaScript');
  for (const f of files) {
    const text = readFileSync(join(dir, f), 'utf8');
    assert.doesNotMatch(text, /(?:from\s*|require\(\s*|import\(\s*)['"](?:node:)?(?:fs|fs\/promises|path|os|child_process)['"]/, `${f} imports no file, path, OS or spawn module`);
  }
});

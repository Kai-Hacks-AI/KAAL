/*---
id: TC603
guid: 0f297d1e-5a5c-49df-91e8-8976017704ed
verifies: [268ef99e-9104-4784-a946-ff750d9dea8e]
---*/
// Change Case of CHG31: it dies with the Change. It runs the script on synthetic packages and reads the workflow sources.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const dir = new URL('../../../wiring/workflows/', import.meta.url);
const script = new URL('planned-check.sh', dir).pathname;

// A package whose test:releases prints a canned JUnit report and exits as told.
const junit = (cases: { file: string; state?: 'fail' | 'skip' | 'todo' }[]) => {
  const n = cases.length, f = cases.filter((c) => c.state === 'fail').length, s = cases.filter((c) => c.state === 'skip').length, t = cases.filter((c) => c.state === 'todo').length;
  const body = cases.map((c, i) => '<testcase name="c' + i + '" file="' + c.file + '">' + (c.state === 'fail' ? '<failure message="x"/>' : c.state === 'skip' ? '<skipped/>' : c.state === 'todo' ? '<skipped type="todo"/>' : '') + '</testcase>').join('\n');
  return '<?xml version="1.0"?>\n<testsuites>\n' + body + '\n</testsuites>\n<!-- tests ' + n + ' -->\n<!-- pass ' + (n - f - s - t) + ' -->\n<!-- fail ' + f + ' -->\n<!-- cancelled 0 -->\n<!-- skipped ' + s + ' -->\n<!-- todo ' + t + ' -->\n';
};
const pkg = (opts: { script?: boolean; xml?: string; exit?: number; files?: boolean }) => {
  const root = mkdtempSync(join(tmpdir(), 'chg31-'));
  mkdirSync(join(root, 'packages/kaal-x/02-releases/0/0/1/rc.0'), { recursive: true });
  if (opts.files !== false) writeFileSync(join(root, 'packages/kaal-x/02-releases/0/0/1/rc.0/release.test.ts'), '// case\n');
  writeFileSync(join(root, 'packages/kaal-x/report.xml'), opts.xml ?? '');
  writeFileSync(join(root, 'packages/kaal-x/run.mjs'), "import fs from 'node:fs'; process.stdout.write(fs.readFileSync('report.xml', 'utf8')); process.exit(" + (opts.exit ?? 0) + ');');
  writeFileSync(join(root, 'packages/kaal-x/package.json'), JSON.stringify({ name: 'kaal-x', version: '0.0.0', scripts: opts.script === false ? {} : { 'test:releases': 'node run.mjs' } }));
  return root;
};
const run = (root: string, kind = 'releases') => {
  const r = spawnSync('bash', [script, 'packages/kaal-x', kind], { cwd: root, encoding: 'utf8', env: { ...process.env, RUNNER_TEMP: root, GITHUB_STEP_SUMMARY: join(root, 'sum'), GITHUB_OUTPUT: join(root, 'out'), GITHUB_SHA_HEAD: 'h' } });
  let result: any; try { result = JSON.parse(readFileSync(join(root, 'out'), 'utf8').split('\n').find((l) => l.startsWith('result='))!.slice(7)); } catch { /* no result */ }
  return { status: r.status, result, out: r.stderr + r.stdout };
};
const rc = '02-releases/0/0/1/rc.0/release.test.ts';

test('GAP1: the script exists beside standard.md and no workflow keeps the planned check inline', () => {
  assert.ok(existsSync(script), 'planned-check.sh exists');
  for (const f of ['kaal-hosts.yml', 'kaal-releases.yml']) {
    const path = new URL(f, dir);
    assert.ok(existsSync(path), f + ' exists');
    const w = readFileSync(path, 'utf8');
    assert.doesNotMatch(w, /planned-check-begin/, f + ': the check is not inline');
    assert.match(w, /planned-check\.sh/, f + ': the rows call the script');
  }
});

test('GAP1: a package without test:releases is UNKNOWN, a report and not a gate', () => {
  const r = run(pkg({ script: false }));
  assert.equal(r.status, 0, r.out);
  assert.equal(r.result.outcome, 'UNKNOWN');
});

test('GAP1: RED Cases are FAIL, skipped or TODO are UNKNOWN, all green is PASS; each is reported per release and none gates', () => {
  const red = run(pkg({ xml: junit([{ file: rc, state: 'fail' }, { file: rc }]), exit: 1 }));
  assert.equal(red.status, 0, red.out); assert.equal(red.result.outcome, 'FAIL');
  assert.equal(red.result.counts.fail, 1);
  assert.deepEqual(red.result.failed, ['0/0/1/rc.0'], 'the release is named');
  assert.equal(run(pkg({ xml: junit([{ file: rc, state: 'todo' }]), exit: 0 })).result.outcome, 'UNKNOWN');
  assert.equal(run(pkg({ xml: junit([{ file: rc }]), exit: 0 })).result.outcome, 'PASS');
});

test('GAP1: an incomplete report, or an exit that the Cases do not explain, is ERROR and the only outcome that fails the step', () => {
  const none = run(pkg({ xml: '', exit: 0 }));
  assert.equal(none.result.outcome, 'ERROR'); assert.notEqual(none.status, 0, 'ERROR fails the job');
  const odd = run(pkg({ xml: junit([{ file: rc }]), exit: 3 }));
  assert.equal(odd.result.outcome, 'ERROR', 'an unexplained exit is not a pass'); assert.notEqual(odd.status, 0);
});

test('GAP1: the releases workflow has the row set of the standard, skips quietly when untouched, and reports every package once', () => {
  const w = readFileSync(new URL('kaal-releases.yml', dir), 'utf8');
  assert.match(w, /^name: KAAL releases$/m);
  assert.match(w, /pull_request:/); assert.match(w, /merge_group:/);
  for (const name of ['identify releases change', 'prepare releases', 'verify releases', 'planned releases changes', 'planned releases releases']) assert.ok(w.includes('name: ' + name), 'row ' + name);
  assert.doesNotMatch(w, /name: route/, 'no route row in this Change');
  assert.doesNotMatch(w, /matrix:/);
  assert.match(w, /ref: \$\{\{ github\.sha \}\}/, 'every row checks out the merge result');
  assert.match(w, /needs\.identify[\w-]*\.outputs\.changed == 'true'/, 'the package rows run only when the package changed');
  assert.match(w, /releases_changed/, 'the cross-package report has its own condition');
  assert.match(w, /packages\/\*\/02-releases|packages\/\*/, 'it looks at every package folder');
  assert.equal((w.match(/planned-check\.sh [^\n]*releases/g) ?? []).length, 1, 'releases are reported by one row, not a second per-package row');
});

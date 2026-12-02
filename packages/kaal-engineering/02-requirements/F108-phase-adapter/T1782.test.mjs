// Case engineering/T1782 tests: engineering/F108
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { facts, file, entry } from './fixture.mjs';
export const id = 'engineering/T1782';
export const tests = ['engineering/F108'];
export const title = 'the entry of show Refactor Scope reports each path outside the declared scope without blocking, and answers UNKNOWN on an unreadable fact or a proposal without a scope';
const run1 = (path) => spawnSync(process.execPath, [entry('run-show-refactor-scope.mjs'), path], { encoding: 'utf8' });
export function run() {
  const dir = mkdtempSync(join(tmpdir(), 'f108-'));
  const proposal = { promise: 'the existing promise', improvement: 'one requirement becomes two', scope: ['pkg/lib/'] };
  const commits = [facts({ changed: [file('pkg/lib/x.mjs', 'M', 'implementation'), file('pkg/other/y.mjs', 'M', 'implementation')] })];
  const write = (name, body) => { const p = join(dir, name); writeFileSync(p, typeof body === 'string' ? body : JSON.stringify(body)); return p; };
  const out = run1(write('facts.json', { refactor: true, proposal, commits }));
  assert.equal(out.status, 0, 'it blocked: a finding of show Refactor Scope is reported to the review and never blocks');
  const answer = JSON.parse(out.stdout);
  assert.equal(answer.verdict, 'REPORT');
  assert.deepEqual(answer.findings.map((f) => f.kind), ['out-of-scope']);
  assert.ok(JSON.stringify(answer.findings).includes('pkg/other/y.mjs') && !JSON.stringify(answer.findings).includes('pkg/lib/x.mjs'), 'the finding does not name exactly the path outside the scope');
  assert.equal(JSON.parse(run1(write('broken.json', '{ not json')).stdout).verdict, 'UNKNOWN', 'an unreadable fact passed');
  const noScope = run1(write('noscope.json', { refactor: true, proposal: { promise: 'p', improvement: 'i' }, commits }));
  assert.equal(JSON.parse(noScope.stdout).verdict, 'UNKNOWN', 'a refactoring without a scope was judged');
  assert.equal(noScope.status, 0, 'an UNKNOWN fact blocked in detective mode');
}

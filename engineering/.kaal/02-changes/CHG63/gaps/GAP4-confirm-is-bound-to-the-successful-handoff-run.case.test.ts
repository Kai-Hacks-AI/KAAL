/*---
id: TC691
guid: 452a4df3-dac4-4fd2-870b-28be7cd3039b
verifies: [e9de2236-8b3b-4d90-b667-10d35e65d7ec]
---*/
// Change Test Case of CHG63: it dies with the Change. The real marked block runs with a fake gh that answers like the GitHub API.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const w = readFileSync(new URL('../../../../13-source/github/workflows/kaal-publishing.yml', import.meta.url), 'utf8');
const cut = (begin: string, end: string) => {
  const a = w.indexOf(begin), b = w.indexOf(end, a);
  assert.ok(a >= 0 && b > a, `${begin} to ${end} is found in the workflow source`);
  return w.slice(w.indexOf('\n', a) + 1, b).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
};
const sh = (script: string, env: Record<string, string>, cwd: string) => { const r = spawnSync('bash', ['-e', '-c', script], { cwd, encoding: 'utf8', env: { PATH: process.env.PATH ?? '', HOME: cwd, GITHUB_STEP_SUMMARY: join(cwd, 'summary.md'), ...env } }); return { status: r.status, out: r.stderr + r.stdout }; };

const block = () => cut('# handoff-run-begin', '# handoff-run-end');
const fakeGh = (d: string, answer: string, code = 0, artifacts = 'true') => { mkdirSync(join(d, 'bin'), { recursive: true }); writeFileSync(join(d, 'bin/gh'), `#!/bin/sh\ncase "$*" in *artifacts*) echo '${artifacts}'; exit ${code} ;; *) echo '${answer}'; exit ${code} ;; esac\n`); chmodSync(join(d, 'bin/gh'), 0o755); };
const go = (d: string, runId: string, recordRunId: string) => { writeFileSync(join(d, 'handoff.json'), JSON.stringify({ runId: recordRunId })); const r = spawnSync('bash', ['-e', '-c', block()], { cwd: d, encoding: 'utf8', env: { PATH: `${join(d, 'bin')}:${process.env.PATH}`, HOME: d, GITHUB_REPOSITORY: 'Kai-Hacks-AI/KAAL', GITHUB_STEP_SUMMARY: join(d, 'summary.md'), HANDOFF_RUN: runId, HANDOFF_RECORD: join(d, 'handoff.json') } }); return { status: r.status, out: r.stderr + r.stdout }; };
const ok = '.github/workflows/kaal-publishing.yml main success';
test('a successful run of this workflow on main whose record carries its own id is accepted', () => { const d = mkdtempSync(join(tmpdir(), 'chg63-')); fakeGh(d, ok); const r = go(d, '42', '42'); assert.equal(r.status, 0, r.out); });
test('another workflow, another branch or an unsuccessful run is FAIL', () => { for (const bad of ['.github/workflows/other.yml main success', '.github/workflows/kaal-publishing.yml feature success', '.github/workflows/kaal-publishing.yml main failure']) { const d = mkdtempSync(join(tmpdir(), 'chg63-')); fakeGh(d, bad); const r = go(d, '42', '42'); assert.equal(r.status, 1, bad); } });
test('a record that names another run than the supplied one is FAIL', () => { const d = mkdtempSync(join(tmpdir(), 'chg63-')); fakeGh(d, ok); const r = go(d, '42', '41'); assert.equal(r.status, 1); assert.match(r.out, /41/); assert.match(r.out, /42/); });
test('a run that cannot be read is UNKNOWN, never PASS', () => { const d = mkdtempSync(join(tmpdir(), 'chg63-')); fakeGh(d, '', 1); const r = go(d, '42', '42'); assert.equal(r.status, 2); assert.match(r.out, /UNKNOWN/); });
test('a successful run of this workflow on main that is not a handoff run (no tarball artifact) is FAIL', () => { const d = mkdtempSync(join(tmpdir(), 'chg63-')); fakeGh(d, ok, 0, 'false'); const r = go(d, '42', '42'); assert.equal(r.status, 1); assert.match(r.out, /not a handoff run/); });
test('artifacts that cannot be read are UNKNOWN, never PASS', () => { const d = mkdtempSync(join(tmpdir(), 'chg63-')); mkdirSync(join(d, 'bin'), { recursive: true }); writeFileSync(join(d, 'bin/gh'), `#!/bin/sh\ncase "$*" in *artifacts*) exit 1 ;; *) echo '${ok}' ;; esac\n`); chmodSync(join(d, 'bin/gh'), 0o755); const r = go(d, '42', '42'); assert.equal(r.status, 2); });

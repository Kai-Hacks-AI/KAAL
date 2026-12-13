/*---
id: TC690
guid: 0ade640b-2fda-4dd2-b6a1-940c7603ca8a
verifies: [7ab67169-0c53-459e-abbf-a193cd0098bc]
---*/
// Change Test Case of CHG63: it dies with the Change. The real marked blocks and jobs of the workflow source are read; the environment is faked, the behaviour is not.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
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

const rec = (d: string, integrity: string | null) => { const f = join(d, 'handoff.json'); writeFileSync(f, integrity === null ? 'not json' : JSON.stringify({ name: '@kaihacksai/kaal-x', version: '0.0.1-rc.0', integrity, registry: 'https://registry.npmjs.org/', distTag: 'next', access: 'public' })); return f; };
const block = () => cut('# handoff-confirm-begin', '# handoff-confirm-end');
const go = (d: string, handoff: string, published: string, over: Record<string, string> = {}) => sh(block(), { HANDOFF_RECORD: handoff, PUBLISHED_INTEGRITY: published, PUBLISHED_DIST_TAG: 'next', PUBLISHED_REGISTRY: 'https://registry.npmjs.org/', ...over }, d);
test('equal integrity is PASS and states that provenance does not apply to a hand-published version', () => { const d = mkdtempSync(join(tmpdir(), 'chg63-')); const r = go(d, rec(d, 'sha512-AAA'), 'sha512-AAA'); assert.equal(r.status, 0, r.out); assert.match(r.out + readFileSync(join(d, 'summary.md'), 'utf8'), /provenance: not applicable/i); });
test('different integrity is FAIL and names both values', () => { const d = mkdtempSync(join(tmpdir(), 'chg63-')); const r = go(d, rec(d, 'sha512-AAA'), 'sha512-BBB'); assert.equal(r.status, 1); assert.match(r.out, /sha512-AAA/); assert.match(r.out, /sha512-BBB/); });
test('an empty published integrity is UNKNOWN, never PASS', () => { const d = mkdtempSync(join(tmpdir(), 'chg63-')); const r = go(d, rec(d, 'sha512-AAA'), ''); assert.equal(r.status, 2); assert.match(r.out, /UNKNOWN/); });
test('an unreadable handoff record is UNKNOWN, never PASS', () => { const d = mkdtempSync(join(tmpdir(), 'chg63-')); const r = go(d, rec(d, null), 'sha512-AAA'); assert.equal(r.status, 2); assert.match(r.out, /UNKNOWN/); });
// Confirm detects the substitution of the artifact; it does not claim to detect every bypass of the authorized path.
test('a different dist-tag than the authorized one is FAIL', () => { const d = mkdtempSync(join(tmpdir(), 'chg63-')); const r = go(d, rec(d, 'sha512-AAA'), 'sha512-AAA', { PUBLISHED_DIST_TAG: 'latest' }); assert.equal(r.status, 1); assert.match(r.out, /latest/); assert.match(r.out, /next/); });
test('a different registry than the authorized one is FAIL', () => { const d = mkdtempSync(join(tmpdir(), 'chg63-')); const r = go(d, rec(d, 'sha512-AAA'), 'sha512-AAA', { PUBLISHED_REGISTRY: 'https://registry.example.org/' }); assert.equal(r.status, 1); });
test('an unreadable dist-tag is UNKNOWN, never PASS', () => { const d = mkdtempSync(join(tmpdir(), 'chg63-')); const r = go(d, rec(d, 'sha512-AAA'), 'sha512-AAA', { PUBLISHED_DIST_TAG: '' }); assert.equal(r.status, 2); });

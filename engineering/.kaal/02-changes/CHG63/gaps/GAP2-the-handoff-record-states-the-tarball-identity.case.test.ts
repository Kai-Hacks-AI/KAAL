/*---
id: TC689
guid: f75ec0d1-a24b-4cc6-a12d-6f5565f5cd65
verifies: [98cadfb8-3a34-4aae-82f9-73517590a119]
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

const tarball = (dir: string, content: string) => { const f = join(dir, 'x.tgz'); writeFileSync(f, content); return f; };
const sri = (f: string) => { try { return 'sha512-' + createHash('sha512').update(readFileSync(f)).digest('base64'); } catch { return 'sha512-none'; } };
const env = (f: string) => ({ AUTHORIZED_INTEGRITY: sri(f), AUTHORIZED_REGISTRY: 'https://registry.npmjs.org/', AUTHORIZED_DIST_TAG: 'next', TARBALL: f, PKG_NAME: '@kaihacksai/kaal-x', PKG_VERSION: '0.0.1-rc.0', SOURCE_REVISION: 'a'.repeat(40), RELEASE_TAG: '@kaihacksai/kaal-x@0.0.1-rc.0', DISPATCH_COMMIT: 'b'.repeat(40), RUN_ID: '42', RUNNER_TEMP: '' });
const block = () => cut('# handoff-record-begin', '# handoff-record-end');
test('the record carries the integrity computed from the tarball file', () => { const d = mkdtempSync(join(tmpdir(), 'chg63-')); const f = tarball(d, 'exact bytes'); const r = sh(block(), { ...env(f), RUNNER_TEMP: d }, d); assert.equal(r.status, 0, r.out); const j = JSON.parse(readFileSync(join(d, 'handoff.json'), 'utf8')); assert.equal(j.integrity, 'sha512-' + createHash('sha512').update('exact bytes').digest('base64')); });
test('the record names package, version, source, tag, dispatch commit and run', () => { const d = mkdtempSync(join(tmpdir(), 'chg63-')); const f = tarball(d, 'x'); sh(block(), { ...env(f), RUNNER_TEMP: d }, d); const j = JSON.parse(readFileSync(join(d, 'handoff.json'), 'utf8')); assert.deepEqual([j.name, j.version, j.sourceRevision, j.releaseTag, j.dispatchCommit, j.runId], ['@kaihacksai/kaal-x', '0.0.1-rc.0', 'a'.repeat(40), '@kaihacksai/kaal-x@0.0.1-rc.0', 'b'.repeat(40), '42']); });
test('the integrity follows the file, not a value in the environment', () => { const d = mkdtempSync(join(tmpdir(), 'chg63-')); const f = tarball(d, 'other'); sh(block(), { ...env(f), RUNNER_TEMP: d, INTEGRITY: 'sha512-lie' }, d); assert.notEqual(JSON.parse(readFileSync(join(d, 'handoff.json'), 'utf8')).integrity, 'sha512-lie'); });
test('a missing or empty tarball is an error and writes no record', () => { const d = mkdtempSync(join(tmpdir(), 'chg63-')); for (const f of [join(d, 'none.tgz'), tarball(d, '')]) { const r = sh(block(), { ...env(f), RUNNER_TEMP: d }, d); assert.notEqual(r.status, 0); } assert.throws(() => readFileSync(join(d, 'handoff.json'))); });
test('a tarball whose integrity differs from the authorized artifact is refused, names both, and writes no record', () => { const d = mkdtempSync(join(tmpdir(), 'chg63-')); const f = tarball(d, 'substituted'); const r = sh(block(), { ...env(f), RUNNER_TEMP: d, AUTHORIZED_INTEGRITY: 'sha512-authorized' }, d); assert.equal(r.status, 1); assert.match(r.out, /sha512-authorized/); assert.match(r.out, new RegExp(sri(f).slice(0, 20))); assert.throws(() => readFileSync(join(d, 'handoff.json'))); });
test('the record keeps the authorized registry, public access and dist-tag', () => { const d = mkdtempSync(join(tmpdir(), 'chg63-')); const f = tarball(d, 'x'); sh(block(), { ...env(f), RUNNER_TEMP: d }, d); const j = JSON.parse(readFileSync(join(d, 'handoff.json'), 'utf8')); assert.deepEqual([j.registry, j.access, j.distTag], ['https://registry.npmjs.org/', 'public', 'next']); });

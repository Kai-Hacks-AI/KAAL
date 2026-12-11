/*---
id: TC33
guid: 53014809-6f78-4b63-8d35-819875075a22
verifies: [44ad0161-7510-46bd-b894-3d452541c679]
---*/
// Change Case of CHG16: it dies with the Change. It runs the gate on fixture reports and reads the list and the workflow sources.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const ci = new URL('../../../ci/', import.meta.url);
const gate = new URL('tests-gate.mjs', ci).pathname;
const list = new URL('dedicated-verification.json', ci);
const report = (outcome: string) => JSON.stringify({ schema: 'kaal-tests/observer@1', cases: { c1: outcome }, execution: { c1: 'succeeded' }, complete: outcome !== 'UNKNOWN' });

function run(affected: string[], reports: Record<string, string>, config?: string) {
  const d = mkdtempSync(join(tmpdir(), 'kaal-gate-'));
  try {
    mkdirSync(join(d, 'reports'));
    writeFileSync(join(d, 'affected.txt'), affected.join('\n') + '\n');
    for (const [p, o] of Object.entries(reports)) writeFileSync(join(d, 'reports', p + '.json'), report(o));
    return spawnSync(process.execPath, [gate, join(d, 'affected.txt'), join(d, 'reports'), ...(config ? [config] : [])], { encoding: 'utf8' });
  } finally { rmSync(d, { recursive: true, force: true }); }
}

test('GAP1: a package with its own verification is not judged by the generic gate, every other package still is', () => {
  const d = mkdtempSync(join(tmpdir(), 'kaal-gate-cfg-'));
  try {
    const cfg = join(d, 'dedicated.json');
    writeFileSync(cfg, JSON.stringify({ packages: { 'pkg-own': 'KAAL own / verify pkg-own' } }));
    const own = run(['pkg-own'], { 'pkg-own': 'UNKNOWN' }, cfg);
    assert.equal(own.status, 0, own.stderr);
    assert.match(own.stdout, /pkg-own[^\n]*KAAL own \/ verify pkg-own/, 'the named job is shown');
    assert.equal(run(['pkg-own', 'other'], { 'pkg-own': 'UNKNOWN', other: 'GREEN' }, cfg).status, 0);
    assert.equal(run(['pkg-own', 'other'], { 'pkg-own': 'GREEN', other: 'UNKNOWN' }, cfg).status, 1, 'an unlisted package is judged as before: UNKNOWN is never a pass');
    assert.equal(run(['other'], { other: 'RED' }, cfg).status, 1);
    assert.equal(run(['other'], {}, cfg).status, 1, 'a missing report is still UNKNOWN');
  } finally { rmSync(d, { recursive: true, force: true }); }
});

test('GAP1: kaal-guides is listed and its dedicated workflow source exists and names the job', () => {
  assert.ok(existsSync(list), 'the list exists');
  const map = JSON.parse(readFileSync(list, 'utf8')).packages as Record<string, string>;
  assert.ok(map['kaal-guides'], 'kaal-guides is listed');
  for (const [pkg, ref] of Object.entries(map)) {
    const [workflow, job] = ref.split(' / ');
    const src = new URL('../../../../13-source/github/workflows/', import.meta.url);
    const file = readdirSyncNames(src).find((f) => new RegExp('^name:\\s*' + workflow + '\\s*$', 'm').test(readFileSync(new URL(f, src), 'utf8')));
    assert.ok(file, pkg + ': the workflow ' + workflow + ' exists as a source');
    assert.match(readFileSync(new URL(file!, src), 'utf8'), new RegExp('name:\\s*' + job + '\\s*$', 'm'), pkg + ': the job ' + job + ' is named in it');
  }
});

import { readdirSync } from 'node:fs';
function readdirSyncNames(u: URL) { return readdirSync(u).filter((f) => f.endsWith('.yml')); }

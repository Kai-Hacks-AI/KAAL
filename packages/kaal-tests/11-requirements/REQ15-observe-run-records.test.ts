/*---
id: TC51
guid: 7d9cda64-23e0-458c-a04d-736d272a7d62
verifies: [a02e8106-a1bb-4a52-907e-dd741c30a2f8]
---*/
// Pass criterion: observe --record <file> reports the observed facts and outcomes of a retained run record in the versioned report (runs section); a missing, unreadable or foreign record has status unknown with its reason; there is no verdict.
// Target Case: it lives in the enduring solution and outlives the Change. Written first and RED: no record reading exists yet. The report contract (`runs`) is fixed in REQ15.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');
const bin = () => join(pkg, '13-source', Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0].replace(/\.js$/, '.ts'));
const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-rec-'));
writeFileSync(join(dir, 'good.json'), JSON.stringify({ run: '261204-03', rehearsal: 'RH0', runtime: { node: '24.22.3', os: 'Linux' }, arms: { 'A-bare': { report: 'A-bare/REPORT.json', score: '1/2 rows match the key', suitePassing: false }, 'B-skill': { report: 'B-skill/REPORT.json', score: '2/2 rows match the key', suitePassing: false } } }));
mkdirSync(join(dir, 'A-bare'));
writeFileSync(join(dir, 'A-bare', 'REPORT.json'), JSON.stringify({ files: [{ file: 'tests/t1.test.mjs', outcome: 'GREEN', runComplete: true }, { file: 'tests/t2.test.mjs', outcome: 'UNKNOWN', runComplete: false }] }));
// The B-skill report is left absent on purpose.
writeFileSync(join(dir, 'broken.json'), '{ not json');
writeFileSync(join(dir, 'foreign.json'), JSON.stringify({ hello: 'world' }));

function observe(file: string): any {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'observe', '--record', file], { encoding: 'utf8', env });
  try { return JSON.parse(r.stdout); } catch { return undefined; }
}

test('a run record is reported with its observed facts and no verdict', () => {
  const out = observe(join(dir, 'good.json'));
  assert.ok(out, 'a report is printed');
  assert.equal(out.schema, 'kaal-tests/observer@1');
  assert.deepEqual(out.runs, {
    '261204-03': {
      record: join(dir, 'good.json'),
      status: 'read',
      facts: {
        rehearsal: 'RH0',
        runtime: { node: '24.22.3', os: 'Linux' },
        arms: {
          'A-bare': {
            score: '1/2 rows match the key',
            suitePassing: false,
            evidence: 'observed',
            outcomes: { 'tests/t1.test.mjs': { outcome: 'GREEN', complete: true }, 'tests/t2.test.mjs': { outcome: 'UNKNOWN', complete: false } },
          },
          'B-skill': { score: '2/2 rows match the key', suitePassing: false, evidence: 'absent' },
        },
      },
    },
  });
  assert.equal('verdict' in out || 'met' in out, false);
});

test('a missing, unreadable or foreign record has status unknown with its reason and is never GREEN', () => {
  const expected: Record<string, string> = { 'absent.json': 'missing', 'broken.json': 'unreadable', 'foreign.json': 'foreign' };
  for (const [f, reason] of Object.entries(expected)) {
    const file = join(dir, f);
    const out = observe(file);
    assert.ok(out, f + ': a report is printed');
    assert.deepEqual(out.runs, { [file]: { record: file, status: 'unknown', reason } }, f);
    assert.doesNotMatch(JSON.stringify(out), /GREEN/, f);
    assert.equal('verdict' in out || 'met' in out, false, f);
  }
});

test('a record is complete only when it has arms, every arm is observed and every file result is complete', () => {
  const arm = (report: string) => ({ report, score: 's', suitePassing: true });
  const rec = (name: string, arms: object) => { const f = join(dir, name); writeFileSync(f, JSON.stringify({ run: name, rehearsal: 'RH0', runtime: {}, arms })); return f; };
  mkdirSync(join(dir, 'ok'), { recursive: true });
  writeFileSync(join(dir, 'ok', 'REPORT.json'), JSON.stringify({ files: [{ file: 'a', outcome: 'GREEN', runComplete: true }] }));
  mkdirSync(join(dir, 'inc'), { recursive: true });
  writeFileSync(join(dir, 'inc', 'REPORT.json'), JSON.stringify({ files: [{ file: 'a', outcome: 'GREEN', runComplete: true }, { file: 'b', outcome: 'UNKNOWN', runComplete: false }] }));
  assert.equal(observe(rec('all-complete.json', { A: arm('ok/REPORT.json') })).complete, true, 'every arm observed and every file complete');
  assert.equal(observe(rec('incomplete-file.json', { A: arm('inc/REPORT.json') })).complete, false, 'an incomplete file result is not complete');
  mkdirSync(join(dir, 'none'), { recursive: true });
  writeFileSync(join(dir, 'none', 'REPORT.json'), JSON.stringify({ files: [] }));
  assert.equal(observe(rec('no-results.json', { A: arm('none/REPORT.json') })).complete, false, 'an arm with no file results is not complete');
  assert.equal(observe(rec('empty-arms.json', {})).complete, false, 'a record with no arms is not complete');
  assert.equal(observe(rec('absent-arm.json', { A: arm('ok/REPORT.json'), B: arm('nope/REPORT.json') })).complete, false, 'an absent arm is not complete');
});

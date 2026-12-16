/*---
id: TC55
guid: fdab75f4-8ef6-4c4a-b36e-83f893d049d0
verifies: [ed968060-cf19-46c2-a2da-b32d039791f1]
---*/
// Pass criterion: for a passing, a failing and an unknown guid, and for a run record (`--record`) and a package directory, `verify` prints the same report as `observe` and exits through the SHARES mapping (PASS 0, FAIL 1, UNKNOWN 2), and `observe` still works with its former exit status 0. `help` lists verify, run, check-test-cases and observe.
// Target Case: it lives in the enduring solution, outlives the Change. Written first and RED: `verify` does not exist yet.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');
const bin = () => join(pkg, '13-source', Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0].replace(/\.js$/, '.ts'));
const REQ = 'aaaaaaaa-0000-4000-8000-0000000000c1';
const PASS = 'eeeeeeee-0000-4000-8000-000000000001';
const FAIL = 'eeeeeeee-0000-4000-8000-000000000002';
const head = (id: string, guid: string) => `/*---\nid: ${id}\nguid: ${guid}\nverifies: [${REQ}]\n---*/\nimport {test} from 'node:test';import a from 'node:assert/strict';\n`;

const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-verify-'));
writeFileSync(join(dir, 'pass.test.mjs'), head('TC1', PASS) + "test('ok',()=>{});\n");
writeFileSync(join(dir, 'fail.test.mjs'), head('TC2', FAIL) + "test('bad',()=>{a.equal(1,2);});\n");

function run(command: string, guid: string) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), command, guid, dir], { encoding: 'utf8', env });
  return { out: r.stdout, code: r.status };
}

test('verify gives the same report as observe and exits through the SHARES mapping, and observe remains', () => {
  for (const guid of [PASS, FAIL, 'ffffffff-0000-4000-8000-0000000000ff']) {
    const v = run('verify', guid);
    const o = run('observe', guid);
    let report: any;
    try { report = JSON.parse(v.out); } catch { report = undefined; }
    assert.ok(report, `verify prints a report for ${guid}`);
    assert.equal(report.schema, 'kaal-tests/observer@1');
    assert.equal(v.out, o.out, 'the same output as observe');
    assert.equal(o.code, 0, 'observe keeps its former exit status');
    assert.equal(v.code, report.cases[guid] === 'RED' ? 1 : report.complete !== true || report.cases[guid] === 'UNKNOWN' ? 2 : 0, 'verify exits through the SHARES mapping');
  }
});

test('verify --record gives the same report as observe --record and exits through the SHARES mapping', () => {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  mkdirSync(join(dir, 'arm'), { recursive: true });
  writeFileSync(join(dir, 'arm', 'REPORT.json'), JSON.stringify({ files: [{ file: 'a', outcome: 'GREEN', runComplete: true }] }));
  const record = join(dir, 'rec.json');
  writeFileSync(record, JSON.stringify({ run: 'r1', rehearsal: 'RH0', runtime: {}, arms: { A: { report: 'arm/REPORT.json', score: 's', suitePassing: true } } }));
  const v = spawnSync(process.execPath, [bin(), 'verify', '--record', record], { encoding: 'utf8', env });
  const o = spawnSync(process.execPath, [bin(), 'observe', '--record', record], { encoding: 'utf8', env });
  let report: any;
  try { report = JSON.parse(v.stdout); } catch { report = undefined; }
  assert.ok(report, 'verify --record prints a report');
  assert.equal(report.schema, 'kaal-tests/observer@1');
  assert.equal(v.stdout, o.stdout, 'the same output as observe --record');
  assert.equal(o.status, 0, 'observe keeps its former exit status');
  assert.equal(v.status, 0, 'a complete record without RED exits PASS');
  // A record whose evidence contains RED is never PASS.
  writeFileSync(join(dir, 'arm', 'REPORT.json'), JSON.stringify({ files: [{ file: 'a', outcome: 'RED', runComplete: true }] }));
  assert.equal(spawnSync(process.execPath, [bin(), 'verify', '--record', record], { encoding: 'utf8', env }).status, 1, 'RED evidence in a record exits FAIL');
  writeFileSync(join(dir, 'arm', 'REPORT.json'), JSON.stringify({ files: [{ file: 'a', outcome: 'RED', runComplete: true }, { file: 'b', outcome: 'UNKNOWN', runComplete: false }] }));
  assert.equal(spawnSync(process.execPath, [bin(), 'verify', '--record', record], { encoding: 'utf8', env }).status, 1, 'RED beside incomplete evidence still exits FAIL');
});

test('help lists the commands', () => {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'help'], { encoding: 'utf8', env });
  assert.equal(r.status, 0);
  for (const word of ['verify', 'run', 'check-test-cases', 'observe']) assert.match(r.stdout, new RegExp(word), `help names ${word}`);
});

test('verify <package-dir> exits with the same semantics: PASS, FAIL (also beside UNKNOWN), UNKNOWN', () => {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const make = (cases: Array<[string, string, string]>) => {
    const d = mkdtempSync(join(tmpdir(), 'kaal-tests-pkgexit-'));
    for (const [id, guid, body] of cases) writeFileSync(join(d, `${id}.test.mjs`), head(id, guid) + body);
    return spawnSync(process.execPath, [bin(), 'verify', d], { encoding: 'utf8', env }).status;
  };
  const ok: [string, string, string] = ['TC1', PASS, "test('ok',()=>{});\n"];
  const bad: [string, string, string] = ['TC2', FAIL, "test('bad',()=>{a.equal(1,2);});\n"];
  const boom: [string, string, string] = ['TC3', 'eeeeeeee-0000-4000-8000-000000000003', "test('boom',()=>{throw new Error('x');});\n"];
  assert.equal(make([ok]), 0, 'every Case GREEN and complete: PASS');
  assert.equal(make([ok, bad]), 1, 'a Case that ran is RED and the report is complete: FAIL');
  assert.equal(make([ok, bad, boom]), 1, 'RED beside an UNKNOWN Case: FAIL, incomplete evidence does not erase an established failure');
  assert.equal(make([ok, boom]), 2, 'an UNKNOWN Case without RED: UNKNOWN');
  assert.equal(make([]), 2, 'no Case found: UNKNOWN');
});

// The Observer reports as frozen before the change: the evidence schema is unchanged, not merely equal to observe.
test('verify prints the frozen observer@1 reports', () => {
  const frozen: Record<string, unknown> = {
    [PASS]: { schema: 'kaal-tests/observer@1', cases: { [PASS]: 'GREEN' }, execution: { [PASS]: 'succeeded' }, complete: true },
    [FAIL]: { schema: 'kaal-tests/observer@1', cases: { [FAIL]: 'RED' }, execution: { [FAIL]: 'succeeded' }, complete: true },
    'ffffffff-0000-4000-8000-0000000000ff': { schema: 'kaal-tests/observer@1', cases: { 'ffffffff-0000-4000-8000-0000000000ff': 'UNKNOWN' }, execution: { 'ffffffff-0000-4000-8000-0000000000ff': 'not-run' }, complete: false },
  };
  for (const [guid, expected] of Object.entries(frozen)) {
    let report: unknown;
    try { report = JSON.parse(run('verify', guid).out); } catch { report = undefined; }
    assert.deepEqual(report, expected, guid);
  }
});

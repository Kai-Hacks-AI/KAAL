/*---
id: TC61
guid: d1c44974-b695-4206-82d5-ee07fb0904cc
verifies: [eb6331ac-50d9-438a-afc7-e00bb654d055]
---*/
// Pass criterion: with --revision and --artifact the report carries subject { revision, artifact } for a Case guid, a package directory and a run record; without the options there is no subject and the report equals the frozen one; malformed values, or --artifact alone, exit 3 and print no report.
// Target Case: it lives in the enduring solution, outlives the Change. Written first and RED: the options do not exist yet.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');
const bin = () => join(pkg, Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0]);
const REQ = 'aaaaaaaa-0000-4000-8000-0000000000f1';
const CASE = 'eeeeeeee-0000-4000-8000-0000000000f2';
const REV = 'a'.repeat(40);
const DIGEST = 'sha256:' + 'b'.repeat(64);

const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-subject-'));
writeFileSync(join(dir, 'ok.test.mjs'), `/*---\nid: TC1\nguid: ${CASE}\nverifies: [${REQ}]\n---*/\nimport {test} from 'node:test';test('ok',()=>{});\n`);
mkdirSync(join(dir, 'arm'), { recursive: true });
writeFileSync(join(dir, 'arm', 'REPORT.json'), JSON.stringify({ files: [{ file: 'a', outcome: 'GREEN', runComplete: true }] }));
const record = join(dir, 'rec.json');
writeFileSync(record, JSON.stringify({ run: 'r1', rehearsal: 'RH0', runtime: {}, arms: { A: { report: 'arm/REPORT.json', score: 's', suitePassing: true } } }));

function verify(...args: string[]) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'verify', ...args], { encoding: 'utf8', env });
  let report: any;
  try { report = JSON.parse(r.stdout); } catch { report = undefined; }
  return { report, status: r.status };
}

test('the declared subject is carried for a guid, a package directory and a record', () => {
  const options = ['--revision', REV, '--artifact', DIGEST];
  for (const args of [[CASE, dir], [dir], ['--record', record]]) {
    const { report } = verify(...args, ...options);
    assert.ok(report, `a report is printed for ${args[0]}`);
    assert.equal(report.schema, 'kaal-tests/observer@1');
    assert.deepEqual(report.subject, { revision: REV, artifact: DIGEST });
  }
  assert.deepEqual(verify(CASE, dir, '--revision', REV).report.subject, { revision: REV }, 'the artifact is optional');
});

test("without the options the report has no subject and is today's report", () => {
  const { report } = verify(CASE, dir);
  assert.equal('subject' in report, false);
  assert.deepEqual(report, { schema: 'kaal-tests/observer@1', cases: { [CASE]: 'GREEN' }, execution: { [CASE]: 'succeeded' }, complete: true });
});

test('a malformed subject is a command error and prints no report', () => {
  for (const args of [['--revision', 'main'], ['--revision', REV.toUpperCase()], ['--revision', 'a'.repeat(39)], ['--revision', REV, '--artifact', 'b'.repeat(64)], ['--artifact', DIGEST]]) {
    const { report, status } = verify(CASE, dir, ...args);
    assert.equal(status, 3, args.join(' '));
    assert.equal(report, undefined, 'no report is printed');
  }
});

/*---
id: TC49
guid: 19db086b-ba39-49c6-8d1a-70ea63141c5a
verifies: [eb1cb507-3f9d-4dcb-bde5-8279547a2e2b]
---*/
// Pass criterion: observe <guid> gives GREEN, RED or UNKNOWN per Case in a versioned report with no verdict.
// Target Case: it lives in the enduring solution, verifies targets only and outlives the Change. Written first and RED: no observe command exists yet.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');
const bin = () => join(pkg, '13-source', Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0].replace(/\.js$/, '.ts'));
const REQ = 'aaaaaaaa-0000-4000-8000-000000000001';
const g = (n: number) => `dddddddd-0000-4000-8000-00000000000${n}`;
const head = (n: number) => `/*---\nid: TC${n}\nguid: ${g(n)}\nverifies: [${REQ}]\n---*/\n`;
const t = "import {test} from 'node:test';import a from 'node:assert/strict';";

const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-obs-'));
writeFileSync(join(dir, 'pass.test.mjs'), head(1) + t + "test('ok',()=>{});\n");
writeFileSync(join(dir, 'fail.test.mjs'), head(2) + t + "test('bad',()=>{a.equal(1,2);});\n");
writeFileSync(join(dir, 'throw.test.mjs'), head(3) + t + "test('boom',()=>{throw new Error('x');});\n");
writeFileSync(join(dir, 'failcrash.test.mjs'), head(4) + t + "test('bad',()=>{a.equal(1,2);});test('wait',()=>new Promise((r)=>setTimeout(r,300)));setTimeout(()=>{throw new Error('late crash');},100);\n");
writeFileSync(join(dir, 'earlyexit.test.mjs'), head(5) + t + "test('a',()=>{process.exit(3);});\n");

writeFileSync(join(dir, 'mixed.test.mjs'), head(6) + t + "test('ok',()=>{});test.skip('later',()=>{});\n");

function observe(guid: string): any {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'observe', guid, dir], { encoding: 'utf8', env });
  try { return JSON.parse(r.stdout); } catch { return undefined; }
}

test('observe gives the verification outcome and the execution outcome apart, in a versioned report with no verdict', () => {
  // Verification and execution are two facts. An assertion failure alone is a successful execution (RED);
  // a crash is a failed execution: UNKNOWN when no reliable result was seen, RED when an assertion failure already was.
  // Completeness is kept apart from both.
  const expected: Record<string, [string, string, boolean]> = {
    [g(1)]: ['GREEN', 'succeeded', true],
    [g(2)]: ['RED', 'succeeded', true],
    [g(3)]: ['UNKNOWN', 'failed', true],
    [g(4)]: ['RED', 'failed', false],
    [g(5)]: ['UNKNOWN', 'failed', false],
    [g(6)]: ['UNKNOWN', 'succeeded', true], // a pass beside a skipped test is never GREEN
    [g(9)]: ['UNKNOWN', 'not-run', false],
  };
  for (const [guid, [outcome, execution, complete]] of Object.entries(expected)) {
    const out = observe(guid);
    assert.ok(out, `a report is printed for ${guid}`);
    assert.equal(out.schema, 'kaal-tests/observer@1');
    assert.deepEqual(out.cases, { [guid]: outcome });
    assert.deepEqual(out.execution, { [guid]: execution }, `execution is ${execution} for ${guid}`);
    assert.equal(out.complete, complete, `complete is ${complete} for ${guid}`);
    assert.equal('met' in out || 'verdict' in out || 'ready' in out, false, 'the report gives facts and no verdict');
  }
});

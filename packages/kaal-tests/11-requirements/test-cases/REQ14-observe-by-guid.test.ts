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

const pkg = join(import.meta.dirname, '..', '..');
const bin = () => join(pkg, Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0]);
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

function observe(guid: string): any {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'observe', guid, dir], { encoding: 'utf8', env });
  try { return JSON.parse(r.stdout); } catch { return undefined; }
}

test('observe gives GREEN, RED or UNKNOWN in a versioned report with no verdict', () => {
  // Outcome is kept apart from completeness: a failure seen before a crash is RED and not complete;
  // a crash before any reliable outcome is UNKNOWN and not complete.
  const expected: Record<string, [string, boolean]> = {
    [g(1)]: ['GREEN', true],
    [g(2)]: ['RED', true],
    [g(3)]: ['UNKNOWN', true],
    [g(4)]: ['RED', false],
    [g(5)]: ['UNKNOWN', false],
    [g(9)]: ['UNKNOWN', false],
  };
  for (const [guid, [outcome, complete]] of Object.entries(expected)) {
    const out = observe(guid);
    assert.ok(out, `a report is printed for ${guid}`);
    assert.equal(out.schema, 'kaal-tests/observer@1');
    assert.deepEqual(out.cases, { [guid]: outcome });
    assert.equal(out.complete, complete, `complete is ${complete} for ${guid}`);
    assert.equal('met' in out || 'verdict' in out || 'ready' in out, false, 'the report gives facts and no verdict');
  }
});

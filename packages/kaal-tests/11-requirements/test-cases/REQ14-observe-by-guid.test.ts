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

function observe(guid: string): any {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'observe', guid, dir], { encoding: 'utf8', env });
  try { return JSON.parse(r.stdout); } catch { return undefined; }
}

test('observe gives GREEN, RED or UNKNOWN in a versioned report with no verdict', () => {
  const expected: Record<string, string> = { [g(1)]: 'GREEN', [g(2)]: 'RED', [g(3)]: 'UNKNOWN', [g(9)]: 'UNKNOWN' };
  for (const [guid, outcome] of Object.entries(expected)) {
    const out = observe(guid);
    assert.ok(out, `a report is printed for ${guid}`);
    assert.equal(out.schema, 'kaal-tests/observer@1');
    assert.deepEqual(out.cases, { [guid]: outcome });
    assert.equal('met' in out || 'verdict' in out || 'ready' in out, false, 'the report gives facts and no verdict');
  }
});

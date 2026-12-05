/*---
id: TC55
guid: fdab75f4-8ef6-4c4a-b36e-83f893d049d0
verifies: [ed968060-cf19-46c2-a2da-b32d039791f1]
---*/
// Pass criterion: for a passing, a failing and an unknown guid, `verify` prints the same report and gives the same exit code as `observe`, and `observe` still works.
// Target Case: it lives in the enduring solution, outlives the Change. Written first and RED: `verify` does not exist yet.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');
const bin = () => join(pkg, Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0]);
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

test('verify gives the same report and exit code as observe, and observe remains', () => {
  for (const guid of [PASS, FAIL, 'ffffffff-0000-4000-8000-0000000000ff']) {
    const v = run('verify', guid);
    const o = run('observe', guid);
    let report: any;
    try { report = JSON.parse(v.out); } catch { report = undefined; }
    assert.ok(report, `verify prints a report for ${guid}`);
    assert.equal(report.schema, 'kaal-tests/observer@1');
    assert.equal(v.out, o.out, 'the same output as observe');
    assert.equal(v.code, o.code, 'the same exit code as observe');
  }
});

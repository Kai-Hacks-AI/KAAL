/*---
id: TC62
guid: 780691a6-d20b-449b-a865-bf2d0d3332b8
verifies: [df4bb62c-0784-4721-b07c-44a802883c6e]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG9. It tests the delta itself and neither runs nor reads another Case.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const bin = () => join(pkg, Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0]);

test('GAP1: verify prints the declared subject next to the outcome', () => {
  const CASE = 'eeeeeeee-0000-4000-8000-0000000000f3';
  const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-gap1s-'));
  writeFileSync(join(dir, 'ok.test.mjs'), `/*---\nid: TC1\nguid: ${CASE}\nverifies: [aaaaaaaa-0000-4000-8000-0000000000f4]\n---*/\nimport {test} from 'node:test';test('ok',()=>{});\n`);
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'verify', CASE, dir, '--revision', 'c'.repeat(40), '--artifact', 'sha256:' + 'd'.repeat(64)], { encoding: 'utf8', env });
  let report: any;
  try { report = JSON.parse(r.stdout); } catch { report = undefined; }
  assert.ok(report, 'verify prints a report');
  assert.equal(report.cases[CASE], 'GREEN');
  assert.deepEqual(report.subject, { revision: 'c'.repeat(40), artifact: 'sha256:' + 'd'.repeat(64) });
});

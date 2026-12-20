/*---
id: TC56
guid: bcd649be-83e3-42f0-a0f5-f57c5fecafdc
verifies: [c4504430-aa4e-431b-ad42-ff078fe496ab]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG7. It tests the delta itself and neither runs nor reads another Case.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const bin = () => join(pkg, '13-source', Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0].replace(/\.js$/, '.ts'));

test('GAP1: verify observes a Case and reports it GREEN', () => {
  const REQ = 'aaaaaaaa-0000-4000-8000-0000000000d1';
  const CASE = 'eeeeeeee-0000-4000-8000-0000000000d2';
  const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-gap1v-'));
  writeFileSync(join(dir, 'ok.test.mjs'), `/*---\nid: TC1\nguid: ${CASE}\nverifies: [${REQ}]\n---*/\nimport {test} from 'node:test';test('ok',()=>{});\n`);
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'verify', CASE, dir], { encoding: 'utf8', env });
  let report: any;
  try { report = JSON.parse(r.stdout); } catch { report = undefined; }
  assert.ok(report, 'verify prints a report');
  assert.equal(report.cases[CASE], 'GREEN');
});

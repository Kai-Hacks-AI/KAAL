/*---
id: TC60
guid: 6f5a0219-62d8-4a1b-96b7-f8923ed21baa
verifies: [96be2725-ad60-4cf6-9708-9a986bfb7a43]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG8. It tests the delta itself and neither runs nor reads another Case.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';

const pkg = join(import.meta.dirname, '..', '..', '..');
const bin = () => join(pkg, '13-source', Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0].replace(/\.js$/, '.ts'));

test('GAP1: verify <package-dir> reports a passing Case GREEN and an empty package incomplete', () => {
  const CASE = 'dddddddd-0000-4000-8000-0000000000f1';
  const REQ = 'aaaaaaaa-0000-4000-8000-0000000000f0';
  const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-gap1pkg-'));
  writeFileSync(join(dir, 'ok.test.mjs'), `/*---\nid: TC1\nguid: ${CASE}\nverifies: [${REQ}]\n---*/\nimport {test} from 'node:test';test('ok',()=>{});\n`);
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const one = JSON.parse(spawnSync(process.execPath, [bin(), 'verify', dir], { encoding: 'utf8', env }).stdout || 'null');
  assert.ok(one, 'verify prints a report');
  assert.equal(one.cases[CASE], 'GREEN');
  assert.equal(one.complete, true);
  const none = JSON.parse(spawnSync(process.execPath, [bin(), 'verify', mkdtempSync(join(tmpdir(), 'kaal-tests-gap1none-'))], { encoding: 'utf8', env }).stdout || 'null');
  assert.ok(none, 'verify prints a report for an empty package');
  assert.equal(none.complete, false);
});

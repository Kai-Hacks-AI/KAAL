/*---
id: TC710
guid: 6ab7cefa-05a5-44b8-ba70-a39872ff16b0
verifies: [e4d8a5d8-5958-4481-83a7-3e124ad605cf]
---*/
// Target Case: lives in the enduring solution. Written first and RED.
// Pass criterion: `verify standard <dir>` exits 0 for conforming Cases, 1 naming file and rule for a Case that violates the standard, and 2 (never 0) when there is no Case to judge.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');
const bin = () => join(pkg, '13-source', Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0].replace(/\.js$/, '.ts'));
const cli = (args: string[], cwd?: string) => {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), ...args], { encoding: 'utf8', env, cwd });
  let out: any;
  try { out = JSON.parse(r.stdout); } catch { out = undefined; }
  return { status: r.status, out };
};
const put = (root: string, path: string, text: string) => { mkdirSync(join(root, path, '..'), { recursive: true }); writeFileSync(join(root, path), text); };
const body = "import {test} from 'node:test';test('x',()=>{});\n";

test('REQ23: verify standard judges Cases against the Case standard as PASS, FAIL or UNKNOWN', () => {
  const front = (id: string, guid: string, v: string) => `/*---\nid: ${id}\nguid: ${guid}\nverifies: [${v}]\n---*/\n`;
  const REQ = 'aaaaaaaa-0000-4000-8000-000000000a01';
  const good = mkdtempSync(join(tmpdir(), 'kaal-tests-std-good-'));
  put(good, '11-requirements/REQ1.md', `---\nid: REQ1\nguid: ${REQ}\n---\n`);
  put(good, '11-requirements/ok.test.mjs', front('TC1', 'cccccccc-0000-4000-8000-000000000a01', REQ) + body);
  const goodRun = cli(['verify', 'standard', good]);
  assert.equal(goodRun.out?.schema, 'kaal-shares/result@1');
  assert.equal(goodRun.status, 0, 'conforming Cases pass');

  const bad = mkdtempSync(join(tmpdir(), 'kaal-tests-std-bad-'));
  put(bad, '11-requirements/REQ1.md', `---\nid: REQ1\nguid: ${REQ}\n---\n`);
  put(bad, '11-requirements/no-verifies.test.mjs', `/*---\nid: TC2\nguid: cccccccc-0000-4000-8000-000000000a02\n---*/\n` + body);
  const badRun = cli(['verify', 'standard', bad]);
  assert.equal(badRun.status, 1, 'a Case that violates the standard fails');
  assert.match(JSON.stringify(badRun.out), /no-verifies\.test\.mjs/);
  assert.match(JSON.stringify(badRun.out), /case-without-verifies/);

  const none = mkdtempSync(join(tmpdir(), 'kaal-tests-std-none-'));
  put(none, '11-requirements/REQ1.md', `---\nid: REQ1\nguid: ${REQ}\n---\n`);
  assert.equal(cli(['verify', 'standard', none]).status, 2, 'no Case to judge is UNKNOWN, never PASS');
});

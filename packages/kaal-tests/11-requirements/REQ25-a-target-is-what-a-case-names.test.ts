/*---
id: TC712
guid: 00ab8889-dae8-4b8c-80fb-05127df2b658
verifies: [7ebd3aca-3b9c-459c-8f73-6c20de22b5a9]
---*/
// Target Case: lives in the enduring solution. Written first and RED.
// Pass criterion: a plan that carries id and guid and names a Test Case is not flagged by check-test-cases.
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

test('REQ25: an object that carries an identity is not a target until a Case names it', () => {
  const REQ = 'aaaaaaaa-0000-4000-8000-000000000b01';
  const root = mkdtempSync(join(tmpdir(), 'kaal-tests-target-'));
  put(root, '11-requirements/REQ1.md', `---\nid: REQ1\nguid: ${REQ}\n---\n`);
  put(root, '11-requirements/ok.test.mjs', `/*---\nid: TC1\nguid: cccccccc-0000-4000-8000-000000000b01\nverifies: [${REQ}]\n---*/\n` + body);
  put(root, '02-changes/CHG1/plan.md', `---\nid: CHG1\nguid: aaaaaaaa-0000-4000-8000-000000000b02\n---\n\nTC1 is the target Case of REQ1.\n`);
  const { out } = cli(['check-test-cases', root]);
  assert.ok(out, 'a scan is printed');
  assert.deepEqual(out.violations, [], 'the plan is not flagged');
});

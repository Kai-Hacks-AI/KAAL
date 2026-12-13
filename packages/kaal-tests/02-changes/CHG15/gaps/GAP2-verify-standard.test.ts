/*---
id: TC714
guid: b3a44855-90d2-4c09-a122-2e3cd824aeb7
verifies: [b579fb05-887b-485d-91a6-11634b806928]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG15. It tests the delta and neither runs nor reads another Case.
// Pass criterion: `verify standard` on a directory without Cases is UNKNOWN (exit 2), never PASS.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '../../..');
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

test('GAP2: verify standard is reserved and gives UNKNOWN for a directory without Cases', () => {
  const empty = mkdtempSync(join(tmpdir(), 'kaal-tests-std-empty-'));
  const { status, out } = cli(['verify', 'standard', empty]);
  assert.ok(out, 'a result is printed');
  assert.equal(status, 2);
  assert.equal(out.schema, 'kaal-shares/result@1', 'a standard verdict, not an observer report on a guid');
});

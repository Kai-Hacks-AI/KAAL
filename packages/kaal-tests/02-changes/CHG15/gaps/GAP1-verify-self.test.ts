/*---
id: TC713
guid: 6eb4f56a-d315-4f0f-8b10-96bf5a1571fa
verifies: [1eb8307c-503d-44bb-b84d-4c8697d1cfd1]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG15. It tests the delta and neither runs nor reads another Case.
// Pass criterion: `verify self` finds the Case the Skill ships next to the script, not in the working directory, so it is not read as a guid.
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

test('GAP1: verify self is reserved and runs the shipped Case from any directory', () => {
  const elsewhere = mkdtempSync(join(tmpdir(), 'kaal-tests-self-elsewhere-'));
  const { status, out } = cli(['verify', 'self'], elsewhere);
  assert.ok(out, 'a result is printed');
  assert.notEqual(status, 3, 'not a wrong invocation');
  assert.equal(status, 0);
});

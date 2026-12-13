/*---
id: TC709
guid: 9812ca0d-02b2-4740-9d17-b528ef19290b
verifies: [97943f2a-3a6a-4817-b89b-c3c095ebf2e3]
---*/
// Target Case: lives in the enduring solution. Written first and RED.
// Pass criterion: `verify self` run from the package prints one kaal-shares/result@1 result and exits 0 because the Case the Skill ships passes, whatever the working directory.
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

test('REQ22: verify self runs the shipped Case and reports through the SHARES contract', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'kaal-tests-self-'));
  const { status, out } = cli(['verify', 'self'], cwd);
  assert.ok(out, 'a result is printed');
  assert.equal(out.schema, 'kaal-shares/result@1');
  assert.equal(status, 0, 'the shipped Case passed');
});

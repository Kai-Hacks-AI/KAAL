/*---
id: TC709
guid: 9812ca0d-02b2-4740-9d17-b528ef19290b
verifies: [97943f2a-3a6a-4817-b89b-c3c095ebf2e3]
---*/
// Target Case: lives in the enduring solution. Written first and RED.
// Pass criterion: `the Skill deployed by `init` into a consumer folder outside the package source runs `verify self` from its own copy, prints one kaal-shares/result@1 result and exits 0 because the Case it ships passes.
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

test('REQ22: the deployed Skill alone runs verify self and reports through the SHARES contract', () => {
  // A consumer's .kaal copy, run from a folder that holds nothing of the package source.
  const consumer = mkdtempSync(join(tmpdir(), 'kaal-tests-self-'));
  assert.equal(cli(['init'], consumer).status, 0, 'init deploys the Skill');
  const deployed = join(consumer, '.kaal', 'kaal-tests', 'scripts', 'kaal-tests.mjs');
  assert.ok(existsSync(deployed), 'the deployed script exists');
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [deployed, 'verify', 'self'], { encoding: 'utf8', env, cwd: consumer });
  let out: any;
  try { out = JSON.parse(r.stdout); } catch { out = undefined; }
  assert.ok(out, 'a result is printed');
  assert.equal(out.schema, 'kaal-shares/result@1');
  assert.equal(r.status, 0, 'the Case shipped inside the deployed Skill passed');
  assert.ok(!consumer.startsWith(pkg), 'the consumer is outside the package source tree');
});

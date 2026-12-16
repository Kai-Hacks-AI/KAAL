/*---
id: TC715
guid: e59b22cd-5be6-4f44-a84b-51b0bd868bcb
verifies: [ad8fa044-36c7-47f2-a1ba-04b1d68e467e]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG15. It tests the delta and neither runs nor reads another Case.
// Pass criterion: `init` deploys scripts/AGENTS.md with the Skill.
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

test('GAP3: init carries scripts/AGENTS.md into the deployed Skill', () => {
  const consumer = mkdtempSync(join(tmpdir(), 'kaal-tests-init-'));
  const r = cli(['init'], consumer);
  assert.notEqual(r.status, 3);
  assert.ok(existsSync(join(consumer, '.kaal', 'kaal-tests', 'scripts', 'AGENTS.md')), 'scripts/AGENTS.md is deployed');
});

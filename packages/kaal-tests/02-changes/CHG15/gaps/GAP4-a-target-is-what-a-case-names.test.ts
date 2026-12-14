/*---
id: TC716
guid: 0d5c34eb-0b9e-45de-b0c1-c12446154f14
verifies: [974f75cb-a35c-4ae1-bd2b-b63fd97d024c]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG15. It tests the delta and neither runs nor reads another Case.
// Pass criterion: a plan that carries id and guid and names a Test Case raises no finding of the target-side rules unverified-target or stored-reverse-link.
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

test('GAP4: the target-side rules no longer flag a plan', () => {
  const root = mkdtempSync(join(tmpdir(), 'kaal-tests-plan-'));
  put(root, '02-changes/CHG1/plan.md', `---\nid: CHG1\nguid: aaaaaaaa-0000-4000-8000-000000000c01\n---\n\nTC1 verifies the change.\n`);
  const { out } = cli(['check-test-cases', root]);
  assert.ok(out, 'a scan is printed');
  const rules = out.violations.map((v: any) => v.rule);
  assert.ok(!rules.includes('unverified-target') && !rules.includes('stored-reverse-link'), `unexpected: ${rules}`);
});

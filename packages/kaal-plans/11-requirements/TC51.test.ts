/*---
id: TC51
guid: bd58a1df-794a-4bd0-ab65-d2e11ea3a473
verifies: [836a3edb-015c-4afe-96a3-eed1db48f69f]
---*/
// verify self is UNKNOWN when the shipped self-check Case is missing and FAIL when it fails, on a copy of the Skill folder (REQ21).
// RED at PLAN: the command has no verify self (CHG14).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from './conformance.ts';

// A copy of the Skill folder with the package's dependencies reachable from its parent folders, as in an installed package.
function copyOfSkill(): { dir: string; script: string; cases: string } {
  const dir = mkdtempSync(join(tmpdir(), 'plans-self-'));
  const skill = join(dir, 'skills', 'kaal-plans');
  cpSync(join(own, '13-source', 'skills', 'kaal-plans'), skill, { recursive: true });
  symlinkSync(join(own, 'node_modules'), join(dir, 'node_modules'), 'dir');
  return { dir, script: join(skill, 'scripts', 'kaal-plans.ts'), cases: join(skill, 'cases') };
}
const verifySelf = (script: string) => {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const run = spawnSync(process.execPath, [script, 'verify', 'self'], { encoding: 'utf8', env });
  return { result: JSON.parse(run.stdout.trim().split('\n').at(-1)!), status: run.status };
};

test('TC51: a missing self-check Case is UNKNOWN and exits 2, never PASS', () => {
  const { dir, script, cases } = copyOfSkill();
  try {
    rmSync(cases, { recursive: true, force: true });
    const { result, status } = verifySelf(script);
    assert.equal(result.outcome, 'UNKNOWN');
    assert.equal(status, 2);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('TC51: a failing self-check Case is FAIL and exits 1', () => {
  const { dir, script, cases } = copyOfSkill();
  try {
    mkdirSync(cases, { recursive: true });
    writeFileSync(join(cases, 'self.test.ts'), "import { test } from 'node:test';\ntest('broken', () => { throw new Error('broken'); });\n");
    const { result, status } = verifySelf(script);
    assert.equal(result.outcome, 'FAIL');
    assert.equal(status, 1);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

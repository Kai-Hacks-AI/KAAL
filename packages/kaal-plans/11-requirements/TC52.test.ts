/*---
id: TC52
guid: 0cc05fd0-6b08-447b-9d7b-7c39a39f8e2f
verifies: [36720124-54f3-4622-8603-2cecfc25fe57]
---*/
// verify standard has no verifier yet: a named template is UNKNOWN with NO_VERIFIER, wrong use is ERROR (REQ22).
// RED at PLAN: the command has no verify standard (CHG14).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from './conformance.ts';

const script = join(own, '13-source', 'skills', 'kaal-plans', 'scripts', 'kaal-plans.ts');
const run = (...args: string[]) => {
  const done = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
  return { result: JSON.parse(done.stdout.trim().split('\n').at(-1)!), status: done.status };
};

test('TC52: a named template is UNKNOWN with NO_VERIFIER and exits 2', () => {
  const { result, status } = run('verify', 'standard', 'amend');
  assert.equal(result.outcome, 'UNKNOWN');
  assert.equal(status, 2);
  assert.ok(result.diagnostics.some((d: { code: string; message: string }) => d.code === 'NO_VERIFIER' && d.message.includes('amend')), 'NO_VERIFIER names the template');
});

for (const [name, args] of [['no template', ['verify', 'standard']], ['two templates', ['verify', 'standard', 'amend', 'other']]] as const) {
  test(`TC52: ${name} is ERROR with USAGE and exits 3`, () => {
    const { result, status } = run(...args);
    assert.equal(result.execution, 'ERROR');
    assert.ok(!('outcome' in result));
    assert.equal(result.diagnostics[0].code, 'USAGE');
    assert.equal(status, 3);
  });
}

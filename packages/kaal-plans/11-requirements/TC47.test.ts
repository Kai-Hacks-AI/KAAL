/*---
id: TC47
guid: 1ea33f62-dfea-49c9-be1f-cea98525277b
verifies: [d3cb2324-0c04-408f-bede-e6f2edb3bcb1]
---*/
// verify judges the structure of one plan file and maps it to the SHARES outcome and exit (REQ20).
// RED at PLAN: the command has no verify (CHG13).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { own } from './conformance.ts';

const script = join(own, '13-source', 'skills', 'kaal-plans', 'scripts', 'kaal-plans.ts');
const dir = join(import.meta.dirname, 'fixtures', 'verify');
const run = (name: string) => {
  const done = spawnSync(process.execPath, [script, 'verify', join(dir, name, 'plan.md')], { encoding: 'utf8' });
  return { result: JSON.parse(done.stdout.trim().split('\n').at(-1)!), status: done.status };
};

test('TC47: a well-formed plan is PASS and exits 0, naming its identity', () => {
  const { result, status } = run('ok');
  assert.equal(result.schema, 'kaal-shares/result@1');
  assert.equal(result.outcome, 'PASS');
  assert.equal(status, 0);
  assert.equal(result.detail.kind, 'plan');
  assert.equal(result.detail.id, 'PLN1');
});

for (const [name, field] of [['nokind', 'kind'], ['withstatus', 'status'], ['changeid', 'id'], ['nofront', 'frontmatter'], ['noids', 'guid']] as const) {
  test(`TC47: ${name} is FAIL and exits 1, naming ${field}`, () => {
    const { result, status } = run(name);
    assert.equal(result.outcome, 'FAIL');
    assert.equal(status, 1);
    assert.ok(result.diagnostics.some((d: { code: string; message: string }) => d.code === 'STRUCTURE' && d.message.includes(field)), `a STRUCTURE finding names ${field}`);
  });
}
